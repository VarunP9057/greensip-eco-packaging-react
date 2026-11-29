from typing import Dict, Tuple
from PIL import Image
import numpy as np

MATERIAL_CLASSES = [
    "PET plastic",
    "HDPE plastic",
    "PP plastic",
    "Glass",
    "Paper-based",
    "Stainless steel",
    "Visually uncertain"
]

def classify_bottle_material(crop_img: Image.Image, container_class: str, custom_hint: str = "") -> Tuple[str, float, Dict[str, float]]:
    """
    Classifies visible material of the cropped bottle body using visual cues
    (transparency, specular highlights, opacity, color uniformity).
    """
    hint = (custom_hint or "").lower()
    
    # 1. Check explicit semantic hints
    if "glass" in hint or "borosilicate" in hint:
        return "Glass", 0.92, {"Glass": 0.92, "PET plastic": 0.05, "Visually uncertain": 0.03}
    if "shaker" in hint or "gym" in hint or "protein" in hint:
        return "HDPE plastic", 0.88, {"HDPE plastic": 0.88, "PP plastic": 0.08, "PET plastic": 0.04}
    if "coffee" in hint or "paper cup" in hint or container_class == "coffee_cup":
        return "Paper-based", 0.94, {"Paper-based": 0.94, "PP plastic": 0.04, "Visually uncertain": 0.02}
    if "steel" in hint or "metal" in hint or "aluminium" in hint:
        return "Stainless steel", 0.95, {"Stainless steel": 0.95, "Aluminium": 0.03, "Visually uncertain": 0.02}

    # 2. Image Feature Analysis (Transparency & Specular Reflection)
    # Convert to numpy array
    resized = crop_img.resize((64, 64)).convert("RGB")
    arr = np.array(resized, dtype=np.float32) / 255.0
    
    # Standard deviation of luminance indicates transparency / refraction gradients
    gray = np.mean(arr, axis=2)
    luminance_std = float(np.std(gray))
    max_specular = float(np.max(gray))
    
    # High specular highlights + moderate variance indicates clear PET or Glass
    if max_specular > 0.90 and luminance_std > 0.15:
        # Transparent bottle signature
        probs = {
            "PET plastic": 0.82,
            "Glass": 0.12,
            "HDPE plastic": 0.04,
            "Visually uncertain": 0.02
        }
        return "PET plastic", 0.82, probs
    elif luminance_std < 0.08:
        # Opaque plastic signature (HDPE or PP)
        probs = {
            "HDPE plastic": 0.76,
            "PP plastic": 0.16,
            "PET plastic": 0.05,
            "Visually uncertain": 0.03
        }
        return "HDPE plastic", 0.76, probs
    else:
        # Default single-use bottle baseline
        probs = {
            "PET plastic": 0.78,
            "HDPE plastic": 0.12,
            "PP plastic": 0.06,
            "Visually uncertain": 0.04
        }
        return "PET plastic", 0.78, probs
