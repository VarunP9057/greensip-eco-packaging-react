import io
from PIL import Image, ImageOps
import numpy as np
from ..config import settings
from ..schemas import QualityAssessment

def preprocess_image(image_bytes: bytes) -> tuple[Image.Image, QualityAssessment]:
    """
    Validates image, decodes with PIL, assesses quality (blur, lighting, resolution).
    """
    if len(image_bytes) > settings.MAX_IMAGE_SIZE_BYTES:
        raise ValueError(f"File exceeds maximum allowed size of {settings.MAX_IMAGE_SIZE_BYTES // (1024*1024)} MB")
    
    try:
        img = Image.open(io.BytesIO(image_bytes))
        # Handle EXIF rotation safely
        img = ImageOps.exif_transpose(img)
        img = img.convert("RGB")
    except Exception as e:
        raise ValueError(f"Failed to safely decode image: {str(e)}")
    
    w, h = img.size
    warnings = []
    
    if w < settings.MIN_RESOLUTION[0] or h < settings.MIN_RESOLUTION[1]:
        warnings.append("Resolution is lower than recommended (minimum 128x128).")
    
    # Convert to grayscale array for blur and illumination checks
    gray = np.array(img.convert("L"), dtype=np.float32)
    
    # 1. Laplacian variance for sharpness/blur detection
    # Approximate 3x3 Laplacian kernel convolution
    if gray.shape[0] >= 3 and gray.shape[1] >= 3:
        lap = (
            -4 * gray[1:-1, 1:-1]
            + gray[:-2, 1:-1]
            + gray[2:, 1:-1]
            + gray[1:-1, :-2]
            + gray[1:-1, 2:]
        )
        blur_score = float(np.var(lap))
    else:
        blur_score = 100.0
        
    if blur_score < settings.BLUR_THRESHOLD:
        warnings.append("Image appears blurry or out of focus. Fine markings may be unreadable.")
        
    # 2. Lighting & Exposure Check
    mean_luminance = float(np.mean(gray))
    if mean_luminance < 35.0:
        lighting = "dark"
        warnings.append("Image is dimly lit. Consider taking photo in brighter ambient light.")
    elif mean_luminance > 235.0:
        lighting = "overexposed"
        warnings.append("Excessive reflection or glare detected on container surface.")
    else:
        lighting = "optimal"
        
    is_valid = (w >= 64 and h >= 64 and blur_score >= 20.0)
    
    quality = QualityAssessment(
        is_valid=is_valid,
        blur_score=round(blur_score, 1),
        lighting_condition=lighting,
        warnings=warnings
    )
    
    return img, quality
