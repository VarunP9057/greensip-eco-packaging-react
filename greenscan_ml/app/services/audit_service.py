import json
from pathlib import Path
from typing import Optional
from ..config import DATA_DIR
from ..schemas import EnvironmentalAudit

MATERIALS_FILE = DATA_DIR / "materials.json"

def load_materials_db() -> dict:
    if not MATERIALS_FILE.exists():
        return {}
    with open(MATERIALS_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def get_environmental_audit(material_name: str, resin_code: Optional[int] = None) -> Optional[EnvironmentalAudit]:
    """
    Retrieves verified environmental factsheet for the identified material.
    """
    db = load_materials_db()
    
    # Key mapping
    key = "PET"
    mat_lower = material_name.lower()
    
    if resin_code == 1 or "pet" in mat_lower:
        key = "PET"
    elif resin_code == 2 or "hdpe" in mat_lower or "shaker" in mat_lower:
        key = "HDPE"
    elif resin_code == 3 or "pvc" in mat_lower:
        key = "PVC"
    elif resin_code == 4 or "ldpe" in mat_lower or "pouch" in mat_lower:
        key = "LDPE"
    elif resin_code == 5 or "pp" in mat_lower:
        key = "PP"
    elif resin_code == 6 or "ps" in mat_lower or "styrofoam" in mat_lower:
        key = "PS"
    elif resin_code == 7 or "composite" in mat_lower or "coffee" in mat_lower:
        key = "OTHER"
    elif "glass" in mat_lower:
        key = "GLASS"
    elif "paper" in mat_lower:
        key = "PAPER"
        
    data = db.get(key, db.get("PET"))
    if not data:
        return None
        
    return EnvironmentalAudit(
        polymer_name=data.get("polymer_name", material_name),
        resin_code=data.get("resin_code", 0),
        recyclability=data.get("recyclability", "Recyclability not verified"),
        landfill_persistence=data.get("landfill_persistence", "Unknown"),
        microplastic_risk=data.get("microplastic_risk", "Not established"),
        thermal_limits=data.get("thermal_limits", "Standard ambient use"),
        food_contact_safety=data.get("food_contact_safety", "Food grade"),
        lifecycle_carbon_unit=data.get("lifecycle_carbon_unit", "N/A"),
        disposal_guidance=data.get("disposal_guidance", "Dispose per local regulations")
    )
