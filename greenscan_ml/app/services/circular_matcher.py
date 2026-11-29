import json
from pathlib import Path
from typing import List
from ..config import DATA_DIR
from ..schemas import CircularAlternative

CATALOG_FILE = DATA_DIR / "catalog_cache.json"

def load_catalog() -> list:
    if not CATALOG_FILE.exists():
        return []
    with open(CATALOG_FILE, "r", encoding="utf-8") as f:
        return json.load(f)

def match_circular_alternatives(
    container_class: str,
    material_label: str,
    volume_hint: str = None
) -> List[CircularAlternative]:
    """
    Ranks GreenSip circular alternatives matching the detected container type,
    material, and usage profile.
    """
    catalog = load_catalog()
    if not catalog:
        return []
        
    matches: List[CircularAlternative] = []
    
    # 1. Takeaway Coffee Cup -> Edible Cups & Glass Travel Tumbler
    if container_class == "coffee_cup" or "cup" in material_label.lower():
        edible = next((p for p in catalog if p["id"] == "edible-medium"), None)
        glass_travel = next((p for p in catalog if p["id"] == "glass-travel"), None)
        
        if edible:
            matches.append(CircularAlternative(
                id=edible["id"],
                name=edible["name"],
                material=edible["material"],
                price=edible["price"],
                price_display=f"₹{edible['price']}",
                carbon_saved_pct=edible.get("carbon_saved_pct", "94%"),
                plastic_saved_grams=edible.get("plastic_saved_grams", "100% microplastic-free"),
                compost_timeline=edible.get("compost_timeline", "7 days in soil"),
                match_reason="Zero-waste edible grain cup replaces poly-lined disposable takeaway cups.",
                img=edible.get("img")
            ))
        if glass_travel:
            matches.append(CircularAlternative(
                id=glass_travel["id"],
                name=glass_travel["name"],
                material=glass_travel["material"],
                price=glass_travel["price"],
                price_display=f"₹{glass_travel['price']}",
                carbon_saved_pct=glass_travel.get("carbon_saved_pct", "91%"),
                plastic_saved_grams="Saves 400+ cups/yr",
                compost_timeline="Infinitely reusable",
                match_reason="Insulated double-wall borosilicate glass keeps drinks hot with zero plastic leaching.",
                img=glass_travel.get("img")
            ))
            
    # 2. Gym Shaker -> Shock-Absorbing Silicone Glass Bottle
    elif container_class == "gym_shaker" or "shaker" in material_label.lower():
        silicone_glass = next((p for p in catalog if p["id"] == "glass-silicone"), None)
        classic_glass = next((p for p in catalog if p["id"] == "glass-classic"), None)
        
        if silicone_glass:
            matches.append(CircularAlternative(
                id=silicone_glass["id"],
                name=silicone_glass["name"],
                material=silicone_glass["material"],
                price=silicone_glass["price"],
                price_display=f"₹{silicone_glass['price']}",
                carbon_saved_pct=silicone_glass.get("carbon_saved_pct", "87%"),
                plastic_saved_grams="Replaces plastic shaker",
                compost_timeline="Infinitely reusable",
                match_reason="Shock-absorbing silicone sleeve provides grip and impact resistance for active workouts.",
                img=silicone_glass.get("img")
            ))
        if classic_glass:
            matches.append(CircularAlternative(
                id=classic_glass["id"],
                name=classic_glass["name"],
                material=classic_glass["material"],
                price=classic_glass["price"],
                price_display=f"₹{classic_glass['price']}",
                carbon_saved_pct=classic_glass.get("carbon_saved_pct", "89%"),
                plastic_saved_grams="Eliminates fossil plastic",
                compost_timeline="Infinitely reusable",
                match_reason="Durable pure borosilicate glass that resists odor absorption and bacterial scratches.",
                img=classic_glass.get("img")
            ))
            
    # 3. Glass Bottle or Reusable Bottle
    elif "glass" in material_label.lower():
        classic_glass = next((p for p in catalog if p["id"] == "glass-classic"), None)
        paper_bottle = next((p for p in catalog if p["id"] == "paper-bottle"), None)
        if classic_glass:
            matches.append(CircularAlternative(
                id=classic_glass["id"],
                name=classic_glass["name"],
                material=classic_glass["material"],
                price=classic_glass["price"],
                price_display=f"₹{classic_glass['price']}",
                carbon_saved_pct=classic_glass.get("carbon_saved_pct", "89%"),
                plastic_saved_grams="Eliminates 365+ plastic bottles/yr",
                compost_timeline="Infinitely reusable",
                match_reason="Pure borosilicate glass matches your reusable glass preference with zero chemical leaching.",
                img=classic_glass.get("img")
            ))
        if paper_bottle:
            matches.append(CircularAlternative(
                id=paper_bottle["id"],
                name=paper_bottle["name"],
                material=paper_bottle["material"],
                price=paper_bottle["price"],
                price_display=f"₹{paper_bottle['price']}",
                carbon_saved_pct=paper_bottle.get("carbon_saved_pct", "82%"),
                plastic_saved_grams="19.4g virgin plastic",
                compost_timeline="90–180 days in soil",
                match_reason="Lightweight circular paper alternative for travel and sport portability.",
                img=paper_bottle.get("img")
            ))

    # 4. Default Water Bottle -> Scandinavian Paper Bottle & Classic Glass
    else:
        paper_bottle = next((p for p in catalog if p["id"] == "paper-bottle"), None)
        classic_glass = next((p for p in catalog if p["id"] == "glass-classic"), None)
        
        if paper_bottle:
            matches.append(CircularAlternative(
                id=paper_bottle["id"],
                name=paper_bottle["name"],
                material=paper_bottle["material"],
                price=paper_bottle["price"],
                price_display=f"₹{paper_bottle['price']}",
                carbon_saved_pct=paper_bottle.get("carbon_saved_pct", "82%"),
                plastic_saved_grams=paper_bottle.get("plastic_saved_grams", "19.4g virgin plastic"),
                compost_timeline=paper_bottle.get("compost_timeline", "90–180 days in soil"),
                match_reason="Matches single-use water bottle capacity while substituting virgin fossil polymer with plant-wax paper.",
                img=paper_bottle.get("img")
            ))
        if classic_glass:
            matches.append(CircularAlternative(
                id=classic_glass["id"],
                name=classic_glass["name"],
                material=classic_glass["material"],
                price=classic_glass["price"],
                price_display=f"₹{classic_glass['price']}",
                carbon_saved_pct=classic_glass.get("carbon_saved_pct", "89%"),
                plastic_saved_grams="Eliminates 365+ plastic bottles/yr",
                compost_timeline="Infinitely reusable",
                match_reason="Multi-year pure borosilicate glass bottle that completely eliminates recurring single-use waste.",
                img=classic_glass.get("img")
            ))
            
    return matches
