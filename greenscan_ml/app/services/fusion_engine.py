from typing import Tuple, List
from ..schemas import MaterialClassification, ResinCode, OCRFindings, EvidenceChainItem

def fuse_material_evidence(
    visual_mat: str,
    visual_conf: float,
    resin_info: ResinCode,
    ocr_info: OCRFindings
) -> MaterialClassification:
    """
    Multi-modal evidence fusion engine combining visual classification,
    resin identification symbols, and OCR label text.
    """
    evidence_chain: List[EvidenceChainItem] = []
    
    # 1. Condition A: Readable Resin Code Present
    if resin_info.status == "detected_and_readable" and resin_info.code is not None:
        code = resin_info.code
        resin_mat_map = {
            1: "PET plastic",
            2: "HDPE plastic",
            3: "PVC plastic",
            4: "LDPE plastic",
            5: "PP plastic",
            6: "PS plastic",
            7: "Poly-Coated Paper / Composite" if visual_mat == "Paper-based" else "Other plastic / Composite",
        }
        target_mat = resin_mat_map.get(code, "Other plastic")
        
        # Check for conflict with visual model
        if visual_mat == "Glass" and code in [1, 2, 4, 5]:
            return MaterialClassification(
                primary_material="Conflicting Evidence (Resin vs Visual)",
                calibrated_confidence=0.50,
                evidence_chain=[
                    EvidenceChainItem(source="resin_code", detail=f"Resin symbol shows #{code} ({target_mat})", weight=0.50),
                    EvidenceChainItem(source="visual_classifier", detail="Visual transparency suggests Glass", weight=0.50)
                ],
                is_verified=False,
                status="evidence_conflicts"
            )
            
        # Standard weighted calculation
        w_r, w_o, w_v = 0.65, 0.20, 0.15
        calibrated_conf = round(w_r * resin_info.confidence + w_v * visual_conf + (w_o * 0.90 if ocr_info.resin_keywords else w_o * 0.50), 2)
        
        evidence_chain.append(EvidenceChainItem(source="resin_code", detail=f"SPI Resin Triangle #{code} detected ({resin_info.label})", weight=w_r))
        if ocr_info.resin_keywords:
            evidence_chain.append(EvidenceChainItem(source="ocr_text", detail=f"OCR keyword '{ocr_info.resin_keywords[0]}' matches resin code", weight=w_o))
        evidence_chain.append(EvidenceChainItem(source="visual_classifier", detail=f"Visual surface analysis: {visual_mat} ({visual_conf:.2f})", weight=w_v))
        
        return MaterialClassification(
            primary_material=target_mat,
            calibrated_confidence=min(calibrated_conf, 0.98),
            evidence_chain=evidence_chain,
            is_verified=True,
            status="identified"
        )
        
    # 2. Condition B: OCR Material Keyword Found (No Resin Code)
    if ocr_info.resin_keywords:
        kw = ocr_info.resin_keywords[0]
        target_mat = f"{kw} plastic"
        w_o, w_v = 0.60, 0.40
        calibrated_conf = round(w_o * 0.90 + w_v * visual_conf, 2)
        
        evidence_chain.append(EvidenceChainItem(source="ocr_text", detail=f"Verified packaging text: '{kw}' detected on label", weight=w_o))
        evidence_chain.append(EvidenceChainItem(source="visual_classifier", detail=f"Visual appearance: {visual_mat}", weight=w_v))
        
        return MaterialClassification(
            primary_material=target_mat,
            calibrated_confidence=calibrated_conf,
            evidence_chain=evidence_chain,
            is_verified=True,
            status="identified"
        )
        
    # 3. Condition C: Visual Classification Only
    evidence_chain.append(EvidenceChainItem(source="visual_classifier", detail=f"Surface visual features: {visual_mat}", weight=1.00))
    
    return MaterialClassification(
        primary_material=visual_mat,
        calibrated_confidence=round(visual_conf, 2),
        evidence_chain=evidence_chain,
        is_verified=False,
        status="visually_uncertain" if visual_conf < 0.65 else "identified"
    )
