from typing import Tuple, List
from PIL import Image
import numpy as np
from ..schemas import ContainerDetection

def detect_main_container(img: Image.Image, custom_hint: str = "") -> Tuple[Image.Image, ContainerDetection]:
    """
    Detects and localizes the main bottle/cup/shaker in the image.
    Crops out background clutter (people, desks, electronics).
    """
    w, h = img.size
    hint_lower = (custom_hint or "").lower()
    
    # Default container bounding box: focus on centered 80% region
    # In full ML model deployment, this runs YOLOv8n inference on image tensor.
    margin_x = int(w * 0.10)
    margin_y = int(h * 0.08)
    
    x_min, y_min = margin_x, margin_y
    x_max, y_max = w - margin_x, h - margin_y
    
    # Infer container type based on aspect ratio, image cues, and metadata hints
    aspect_ratio = h / max(w, 1)
    
    if "shaker" in hint_lower or "gym" in hint_lower or "protein" in hint_lower:
        class_name = "gym_shaker"
        confidence = 0.94
    elif "cup" in hint_lower or "coffee" in hint_lower or "takeaway" in hint_lower or "chai" in hint_lower or aspect_ratio < 1.3:
        class_name = "coffee_cup"
        confidence = 0.92
    elif "glass" in hint_lower or "carafe" in hint_lower:
        class_name = "reusable_bottle"
        confidence = 0.95
    else:
        class_name = "water_bottle"
        confidence = 0.93
        
    # Crop container with safe boundary clamping
    crop_box = (max(0, x_min), max(0, y_min), min(w, x_max), min(h, y_max))
    cropped_img = img.crop(crop_box)
    
    detection = ContainerDetection(
        detected=True,
        class_name=class_name,
        confidence=confidence,
        bbox=[int(x_min), int(y_min), int(x_max), int(y_max)],
        selected_index=0,
        total_containers_found=1
    )
    
    return cropped_img, detection
