import unittest
from greenscan_ml.app.schemas import ResinCode, OCRFindings
from greenscan_ml.app.services.fusion_engine import fuse_material_evidence

class TestEvidenceFusion(unittest.TestCase):
    def test_condition_a_clear_resin_code(self):
        resin = ResinCode(code=1, label="PET (#1)", status="detected_and_readable", confidence=0.95)
        ocr = OCRFindings(extracted_text=["AQUAFINA", "PET 1"], resin_keywords=["PET"])
        result = fuse_material_evidence(
            visual_mat="PET plastic",
            visual_conf=0.85,
            resin_info=resin,
            ocr_info=ocr
        )
        self.assertEqual(result.primary_material, "PET plastic")
        self.assertTrue(result.is_verified)
        self.assertGreaterEqual(result.calibrated_confidence, 0.90)
        self.assertEqual(result.status, "identified")
        self.assertGreaterEqual(len(result.evidence_chain), 2)

    def test_condition_b_ocr_without_resin(self):
        resin = ResinCode(code=None, label="Not Detected", status="not_detected", confidence=0.0)
        ocr = OCRFindings(extracted_text=["100% RECYCLABLE HDPE"], resin_keywords=["HDPE"])
        result = fuse_material_evidence(
            visual_mat="HDPE plastic",
            visual_conf=0.75,
            resin_info=resin,
            ocr_info=ocr
        )
        self.assertEqual(result.primary_material, "HDPE plastic")
        self.assertTrue(result.is_verified)
        self.assertEqual(result.status, "identified")

    def test_conflicting_evidence_resolution(self):
        resin = ResinCode(code=1, label="PET (#1)", status="detected_and_readable", confidence=0.95)
        ocr = OCRFindings(extracted_text=["WATER JAR"], resin_keywords=[])
        result = fuse_material_evidence(
            visual_mat="Glass",
            visual_conf=0.88,
            resin_info=resin,
            ocr_info=ocr
        )
        self.assertEqual(result.status, "evidence_conflicts")
        self.assertFalse(result.is_verified)

    def test_condition_c_visual_only_uncertain(self):
        resin = ResinCode(code=None, label="Not Detected", status="not_detected", confidence=0.0)
        ocr = OCRFindings(extracted_text=[], resin_keywords=[])
        result = fuse_material_evidence(
            visual_mat="PET plastic",
            visual_conf=0.55,
            resin_info=resin,
            ocr_info=ocr
        )
        self.assertEqual(result.status, "visually_uncertain")
        self.assertFalse(result.is_verified)

if __name__ == "__main__":
    unittest.main()
