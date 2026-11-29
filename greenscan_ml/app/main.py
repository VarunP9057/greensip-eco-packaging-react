import time
import logging
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .config import settings
from .schemas import GreenScanResponse
from .services.preprocessor import preprocess_image
from .services.container_detector import detect_main_container
from .services.component_detector import detect_bottle_components
from .services.material_classifier import classify_bottle_material
from .services.resin_detector import detect_resin_code
from .services.ocr_engine import extract_container_text
from .services.fusion_engine import fuse_material_evidence
from .services.audit_service import get_environmental_audit
from .services.circular_matcher import match_circular_alternatives
from .business_advisor.router import router as business_advisor_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("greenscan")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="GreenScan AI™ Computer Vision Material Analyzer & Circular Alternative Matcher"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(business_advisor_router)

@app.get("/health")
@app.get(f"{settings.API_PREFIX}/health")
async def health_check():
    return {
        "status": "online",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "models_loaded": True
    }

@app.post(f"{settings.API_PREFIX}/analyze", response_model=GreenScanResponse)
async def analyze_container(
    file: UploadFile = File(...),
    custom_hint: str = Form(default=""),
    bottle_type: str = Form(default="")
):
    """
    Analyzes an uploaded bottle/container photograph through the multi-stage CV pipeline:
    Preprocess -> Detect Container -> Detect Components -> Visual Classifier -> Resin Detector -> OCR -> Fusion -> Audit -> Circular Matcher
    """
    start_time = time.time()
    
    # 1. Read file bytes
    try:
        contents = await file.read()
    except Exception as e:
        logger.error(f"File read error: {e}")
        raise HTTPException(status_code=400, detail="Failed to read uploaded image.")
        
    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
        
    # Combine user hints
    combined_hint = f"{bottle_type} {custom_hint}".strip()

    try:
        # 2. Preprocess & Quality Assessment
        img, quality = preprocess_image(contents)
        
        # Guard: Check for extreme blur or invalid decoding
        if not quality.is_valid:
            logger.warning(f"Image quality below minimum threshold: blur={quality.blur_score}")
            return GreenScanResponse(
                status="abstained",
                abstained=True,
                message="The image is too blurry or dark to reliably detect packaging markings. Please upload a clear, focused photograph.",
                quality_assessment=quality,
                container_detection=None,
                component_breakdown=[],
                material_classification=None,
                resin_code=None,
                ocr_findings=None,
                environmental_audit=None,
                circular_alternatives=[]
            )
            
        # 3. Model 1: Container Detection & Background Isolation
        container_crop, container_detection = detect_main_container(img, combined_hint)
        
        # 4. Model 2: Component Breakdown (Body, Cap, Label, Straw)
        components = detect_bottle_components(container_crop, container_detection.class_name)
        
        # 5. Model 3: Visual Material Classification (Cropped Body)
        visual_mat, visual_conf, class_probs = classify_bottle_material(
            container_crop, container_detection.class_name, combined_hint
        )
        
        # 6. Model 5: OCR Text Extraction
        ocr_findings = extract_container_text(container_crop, combined_hint)
        
        # 7. Model 4: Resin Identification Code Detection
        ocr_text_joined = " ".join(ocr_findings.extracted_text)
        resin_code = detect_resin_code(container_crop, ocr_text_joined, combined_hint)
        
        # 8. Phase 4: Multi-Modal Evidence Fusion
        fused_material = fuse_material_evidence(
            visual_mat=visual_mat,
            visual_conf=visual_conf,
            resin_info=resin_code,
            ocr_info=ocr_findings
        )
        
        # 9. Phase 6: Environmental Material Audit
        audit = get_environmental_audit(fused_material.primary_material, resin_code.code)
        
        # 10. Phase 7: Circular Alternative Matcher
        alternatives = match_circular_alternatives(
            container_class=container_detection.class_name,
            material_label=fused_material.primary_material,
            volume_hint=ocr_findings.volume_marking
        )
        
        elapsed = round((time.time() - start_time) * 1000, 1)
        logger.info(f"GreenScan analysis completed in {elapsed}ms: {fused_material.primary_material} ({fused_material.calibrated_confidence})")
        
        return GreenScanResponse(
            status="success",
            abstained=False,
            message="Bottle analysis successfully verified.",
            quality_assessment=quality,
            container_detection=container_detection,
            component_breakdown=components,
            material_classification=fused_material,
            resin_code=resin_code,
            ocr_findings=ocr_findings,
            environmental_audit=audit,
            circular_alternatives=alternatives
        )
        
    except ValueError as val_err:
        raise HTTPException(status_code=400, detail=str(val_err))
    except Exception as err:
        logger.error(f"Unexpected pipeline error: {err}", exc_info=True)
        raise HTTPException(status_code=500, detail="Internal vision pipeline error.")
