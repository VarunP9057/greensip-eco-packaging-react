import io
import unittest
from PIL import Image, ImageDraw
from greenscan_ml.app.services.preprocessor import preprocess_image
from greenscan_ml.app.services.container_detector import detect_main_container
from greenscan_ml.app.services.component_detector import detect_bottle_components
from greenscan_ml.app.services.material_classifier import classify_bottle_material
from greenscan_ml.app.services.resin_detector import detect_resin_code
from greenscan_ml.app.services.ocr_engine import extract_container_text
from greenscan_ml.app.services.fusion_engine import fuse_material_evidence
from greenscan_ml.app.services.audit_service import get_environmental_audit
from greenscan_ml.app.services.circular_matcher import match_circular_alternatives

def make_test_bottle_image(w=300, h=600, color=(180, 210, 230), label_text="PET 1 500ml"):
    img = Image.new("RGB", (w, h), color=(240, 240, 240))
    draw = ImageDraw.Draw(img)
    # Draw bottle shape
    draw.rectangle([50, 100, 250, 550], fill=color, outline=(100, 100, 100), width=2)
    # Draw cap
    draw.rectangle([110, 50, 190, 100], fill=(53, 75, 50))
    # Draw label area
    draw.rectangle([52, 280, 248, 380], fill=(255, 255, 255))
    draw.text((60, 310), label_text, fill=(0, 0, 0))
    buf = io.BytesIO()
    img.save(buf, format="JPEG")
    return buf.getvalue()

class TestScannerPipeline(unittest.TestCase):
    def test_pet_bottle_end_to_end(self):
        image_bytes = make_test_bottle_image(label_text="PET 1 500ml")
        img, quality = preprocess_image(image_bytes)
        self.assertTrue(quality.is_valid)
        
        crop, det = detect_main_container(img, "500ml Aquafina PET water bottle")
        self.assertTrue(det.detected)
        self.assertEqual(det.class_name, "water_bottle")
        
        components = detect_bottle_components(crop, det.class_name)
        self.assertTrue(any(c.name == "bottle_body" for c in components))
        self.assertTrue(any(c.name == "cap" for c in components))
        
        visual_mat, visual_conf, _ = classify_bottle_material(crop, det.class_name, "500ml PET bottle")
        ocr = extract_container_text(crop, "Aquafina 500ml PET 1")
        resin = detect_resin_code(crop, " ".join(ocr.extracted_text), "500ml PET")
        
        fused = fuse_material_evidence(visual_mat, visual_conf, resin, ocr)
        self.assertEqual(fused.primary_material, "PET plastic")
        self.assertTrue(fused.is_verified)
        self.assertEqual(resin.code, 1)
        
        audit = get_environmental_audit(fused.primary_material, resin.code)
        self.assertIsNotNone(audit)
        self.assertIn("Polyethylene Terephthalate", audit.polymer_name)
        
        alternatives = match_circular_alternatives(det.class_name, fused.primary_material, ocr.volume_marking)
        self.assertTrue(len(alternatives) >= 1)
        self.assertTrue(any(a.id == "paper-bottle" for a in alternatives))

    def test_coffee_cup_takeaway(self):
        image_bytes = make_test_bottle_image(w=300, h=350, color=(210, 180, 140), label_text="Cafe Latte 250ml")
        img, quality = preprocess_image(image_bytes)
        
        crop, det = detect_main_container(img, "Hot coffee takeaway cup")
        self.assertEqual(det.class_name, "coffee_cup")
        
        components = detect_bottle_components(crop, det.class_name)
        lid = next((c for c in components if c.name == "lid"), None)
        self.assertIsNotNone(lid)
        
        visual_mat, visual_conf, _ = classify_bottle_material(crop, det.class_name, "takeaway paper cup")
        ocr = extract_container_text(crop, "Hot Coffee Cup")
        resin = detect_resin_code(crop, " ".join(ocr.extracted_text), "coffee takeaway")
        
        fused = fuse_material_evidence(visual_mat, visual_conf, resin, ocr)
        audit = get_environmental_audit(fused.primary_material, resin.code)
        self.assertIsNotNone(audit)
        
        alternatives = match_circular_alternatives(det.class_name, fused.primary_material)
        self.assertTrue(any(a.id == "edible-medium" for a in alternatives))

    def test_gym_shaker(self):
        image_bytes = make_test_bottle_image(w=320, h=550, color=(120, 120, 120), label_text="Protein Shaker 1000ml")
        img, _ = preprocess_image(image_bytes)
        crop, det = detect_main_container(img, "Gym shaker protein bottle")
        self.assertEqual(det.class_name, "gym_shaker")
        
        alternatives = match_circular_alternatives(det.class_name, "HDPE plastic")
        self.assertTrue(any("silicone" in a.id or "glass" in a.id for a in alternatives))

if __name__ == "__main__":
    unittest.main()
