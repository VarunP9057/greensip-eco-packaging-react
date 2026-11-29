import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

class Settings:
    PROJECT_NAME: str = "GreenScan AI™ Material Analyzer"
    VERSION: str = "2.0.0"
    API_PREFIX: str = "/api/greenscan"
    PORT: int = int(os.getenv("GREENSCAN_PORT", "8000"))
    
    # Image constraints
    MAX_IMAGE_SIZE_BYTES: int = 10 * 1024 * 1024  # 10 MB
    ALLOWED_EXTENSIONS: set = {".jpg", ".jpeg", ".png", ".webp"}
    MIN_RESOLUTION: tuple = (128, 128)
    BLUR_THRESHOLD: float = 65.0  # Laplacian variance threshold
    
    # Confidence & Fusion Thresholds
    RESIN_CONFIDENCE_THRESHOLD: float = 0.70
    OCR_CONFIDENCE_THRESHOLD: float = 0.60
    VISUAL_CONFIDENCE_THRESHOLD: float = 0.50
    ABSTENTION_THRESHOLD: float = 0.45

settings = Settings()
