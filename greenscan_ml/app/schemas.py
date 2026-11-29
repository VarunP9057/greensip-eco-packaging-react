from typing import List, Optional, Any, Dict
from pydantic import BaseModel, Field

class QualityAssessment(BaseModel):
    is_valid: bool = True
    blur_score: float = Field(default=100.0, description="Laplacian variance (higher is sharper)")
    lighting_condition: str = Field(default="optimal", description="dark | optimal | overexposed")
    warnings: List[str] = Field(default_factory=list)

class ContainerDetection(BaseModel):
    detected: bool = True
    class_name: str = Field(default="water_bottle", description="water_bottle | coffee_cup | gym_shaker | drink_container | unknown")
    confidence: float = Field(default=0.90, ge=0.0, le=1.0)
    bbox: List[int] = Field(default_factory=lambda: [0, 0, 100, 100], description="[x_min, y_min, x_max, y_max]")
    selected_index: int = 0
    total_containers_found: int = 1

class ComponentItem(BaseModel):
    name: str = Field(..., description="bottle_body | cap | lid | straw | label | sleeve")
    detected: bool = True
    material: Optional[str] = None
    confidence: float = 0.0
    evidence: List[str] = Field(default_factory=list)

class EvidenceChainItem(BaseModel):
    source: str = Field(..., description="resin_code | ocr_text | visual_classifier | manufacturer_db")
    detail: str
    weight: float

class MaterialClassification(BaseModel):
    primary_material: str = Field(default="PET plastic")
    calibrated_confidence: float = Field(default=0.85, ge=0.0, le=1.0)
    evidence_chain: List[EvidenceChainItem] = Field(default_factory=list)
    is_verified: bool = False
    status: str = Field(default="identified", description="identified | visually_uncertain | evidence_conflicts | abstained")

class ResinCode(BaseModel):
    code: Optional[int] = None
    label: str = "Not Detected"
    status: str = Field(default="not_detected", description="detected_and_readable | detected_unreadable | not_detected")
    confidence: float = 0.0

class OCRFindings(BaseModel):
    extracted_text: List[str] = Field(default_factory=list)
    recognized_keywords: List[str] = Field(default_factory=list)
    resin_keywords: List[str] = Field(default_factory=list)
    volume_marking: Optional[str] = None

class EnvironmentalAudit(BaseModel):
    polymer_name: str
    resin_code: int = 0
    recyclability: str
    landfill_persistence: str
    microplastic_risk: str
    thermal_limits: str
    food_contact_safety: str
    lifecycle_carbon_unit: str
    disposal_guidance: str

class CircularAlternative(BaseModel):
    id: str
    name: str
    material: str
    price: int
    price_display: str
    carbon_saved_pct: str
    plastic_saved_grams: str
    compost_timeline: str
    match_reason: str
    img: Optional[str] = None

class GreenScanResponse(BaseModel):
    status: str = "success"
    abstained: bool = False
    message: Optional[str] = None
    quality_assessment: QualityAssessment
    container_detection: Optional[ContainerDetection] = None
    component_breakdown: List[ComponentItem] = Field(default_factory=list)
    material_classification: Optional[MaterialClassification] = None
    resin_code: Optional[ResinCode] = None
    ocr_findings: Optional[OCRFindings] = None
    environmental_audit: Optional[EnvironmentalAudit] = None
    circular_alternatives: List[CircularAlternative] = Field(default_factory=list)
