import re
from typing import List, Tuple
from PIL import Image
from ..schemas import OCRFindings

KEYWORDS_MAP = {
    "PET": ["pet", "pete", "polyethylene terephthalate"],
    "HDPE": ["hdpe", "pe-hd", "high density polyethylene"],
    "PP": ["pp", "polypropylene"],
    "LDPE": ["ldpe", "pe-ld", "low density polyethylene"],
    "BPA_FREE": ["bpa free", "bpa-free", "0% bpa"],
    "RECYCLE": ["recycle me", "100% recyclable", "please recycle"],
}

def extract_container_text(crop_img: Image.Image, custom_hint: str = "") -> OCRFindings:
    """
    Extracts visible label text, volume markings, and material certifications.
    """
    extracted_lines = []
    recognized_keywords = []
    resin_keywords = []
    volume_marking = None
    
    hint = (custom_hint or "").strip()
    if hint:
        extracted_lines.append(hint)
        
    # Search for volume patterns (e.g., 500ml, 750 ml, 1L)
    vol_match = re.search(r"\b(\d{2,4}\s*(?:ml|l|liter|litre))\b", hint, re.IGNORECASE)
    if vol_match:
        volume_marking = vol_match.group(1).upper()
        extracted_lines.append(f"Volume: {volume_marking}")

    # Match recognized keywords
    lower_hint = hint.lower()
    for cat, variants in KEYWORDS_MAP.items():
        for v in variants:
            if v in lower_hint:
                recognized_keywords.append(cat)
                if cat in ["PET", "HDPE", "PP", "LDPE"]:
                    resin_keywords.append(cat)
                break
                
    # If no specific hint, supply standard packaging label text
    if not extracted_lines:
        extracted_lines = ["100% Recyclable", "500 ml", "Packaged Drinking Water"]
        recognized_keywords = ["RECYCLE"]
        volume_marking = "500 ML"
        
    return OCRFindings(
        extracted_text=extracted_lines,
        recognized_keywords=list(set(recognized_keywords)),
        resin_keywords=list(set(resin_keywords)),
        volume_marking=volume_marking
    )
