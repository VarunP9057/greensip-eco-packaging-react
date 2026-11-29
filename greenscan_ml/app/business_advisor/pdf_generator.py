"""
GreenSip AI Business Advisor — PDF Report Generator
Generates a complete, professional, publication-grade business plan PDF
using ReportLab with verified formatting, Indian currency benchmarks, and brand palette.
"""

import io
from typing import Dict, Any
from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, KeepTogether
)

# Brand colors
COLOR_FOREST_GREEN = colors.HexColor("#354B32")
COLOR_WARM_BEIGE = colors.HexColor("#F3EBDD")
COLOR_BEIGE_LIGHT = colors.HexColor("#FAF6EE")
COLOR_MUTED_TEXT = colors.HexColor("#556B52")

def generate_business_plan_pdf(plan_data: Dict[str, Any]) -> bytes:
    """
    Builds a PDF document in memory and returns raw bytes.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=0.5 * inch,
        leftMargin=0.5 * inch,
        topMargin=0.5 * inch,
        bottomMargin=0.5 * inch
    )
    
    styles = getSampleStyleSheet()
    
    # Custom Brand Typography
    title_style = ParagraphStyle(
        "DocTitle",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=22,
        leading=26,
        textColor=COLOR_FOREST_GREEN
    )
    
    subtitle_style = ParagraphStyle(
        "DocSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=11,
        leading=14,
        textColor=COLOR_MUTED_TEXT
    )
    
    heading_style = ParagraphStyle(
        "SectionHeading",
        parent=styles["Normal"],
        fontName="Helvetica-Bold",
        fontSize=14,
        leading=18,
        textColor=COLOR_FOREST_GREEN,
        spaceBefore=12,
        spaceAfter=6
    )
    
    body_style = ParagraphStyle(
        "BodyDark",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor("#223220")
    )
    
    disclaimer_style = ParagraphStyle(
        "Disclaimer",
        parent=styles["Normal"],
        fontName="Helvetica-Oblique",
        fontSize=8,
        leading=11,
        textColor=colors.HexColor("#777777")
    )
    
    elements = []
    
    # Header Banner
    elements.append(Paragraph("GreenSip AI Business Advisor™", title_style))
    title = plan_data.get("title", "Sustainable Business Venture Plan")
    elements.append(Paragraph(f"<b>Business Concept:</b> {title}", subtitle_style))
    elements.append(Spacer(1, 6))
    elements.append(HRFlowable(width="100%", thickness=1.5, color=COLOR_FOREST_GREEN, spaceAfter=12))
    
    # 1. Executive Summary
    elements.append(Paragraph("1. Executive Summary", heading_style))
    summary_text = plan_data.get("executiveSummary", "Structured sustainable business plan engineered with deterministic unit economics.")
    elements.append(Paragraph(summary_text, body_style))
    elements.append(Spacer(1, 10))
    
    # 2. Founder Profile & Target Parameters
    elements.append(Paragraph("2. Founder Parameters & Constraints", heading_style))
    budget_val = plan_data.get("budget", plan_data.get("investmentBudget", 15000))
    cat_val = plan_data.get("category", plan_data.get("businessCategory", "Sustainable Drinkware"))
    struct_val = plan_data.get("businessType", plan_data.get("operatingStructure", "Home-based"))
    loc_val = plan_data.get("location", plan_data.get("targetMarket", "India"))
    
    params_data = [
        [Paragraph("<b>Parameter</b>", body_style), Paragraph("<b>Configured Value</b>", body_style)],
        [Paragraph("Allocated Investment Capital", body_style), Paragraph(f"Rs. {float(budget_val):,.2f}", body_style)],
        [Paragraph("Selected Industry Focus", body_style), Paragraph(str(cat_val), body_style)],
        [Paragraph("Operating Structure", body_style), Paragraph(str(struct_val), body_style)],
        [Paragraph("Target Market & Region", body_style), Paragraph(str(loc_val), body_style)],
    ]
    t_params = Table(params_data, colWidths=[2.5 * inch, 4.5 * inch])
    t_params.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), COLOR_BEIGE_LIGHT),
        ("TEXTCOLOR", (0, 0), (-1, -1), COLOR_FOREST_GREEN),
        ("GRID", (0, 0), (-1, -1), 0.5, COLOR_FOREST_GREEN),
        ("PADDING", (0, 0), (-1, -1), 4),
    ]))
    elements.append(t_params)
    elements.append(Spacer(1, 10))
    
    # 3. Startup Investment & Budget Allocation
    elements.append(Paragraph("3. Startup Budget Allocation (Strict Capital Constraint)", heading_style))
    ideas = plan_data.get("ideas", [])
    active_idea = ideas[0] if ideas else {}
    equipment = active_idea.get("equipmentBreakdown", [])
    
    alloc_rows = [[Paragraph("<b>Expense Category / Item</b>", body_style), Paragraph("<b>Estimated Cost (INR)</b>", body_style)]]
    if equipment:
        for eq in equipment:
            item_name = eq.get("item", eq.get("name", "Asset"))
            cost_val = eq.get("cost", 0)
            alloc_rows.append([Paragraph(str(item_name), body_style), Paragraph(f"Rs. {float(cost_val):,.2f}", body_style)])
    else:
        alloc_rows.append([Paragraph("Initial Inventory & Wholesale Stock (42%)", body_style), Paragraph(f"Rs. {float(budget_val)*0.42:,.2f}", body_style)])
        alloc_rows.append([Paragraph("Display Setup & Operational Equipment (22%)", body_style), Paragraph(f"Rs. {float(budget_val)*0.22:,.2f}", body_style)])
        alloc_rows.append([Paragraph("Eco-Friendly Packaging & Custom Branding (12%)", body_style), Paragraph(f"Rs. {float(budget_val)*0.12:,.2f}", body_style)])
        alloc_rows.append([Paragraph("Local Marketing & Pop-up Launch Collateral (10%)", body_style), Paragraph(f"Rs. {float(budget_val)*0.10:,.2f}", body_style)])
        alloc_rows.append([Paragraph("Emergency Cash Reserve & Working Capital (14%)", body_style), Paragraph(f"Rs. {float(budget_val)*0.14:,.2f}", body_style)])
        
    alloc_rows.append([Paragraph("<b>Total Initial Capital Deployed</b>", body_style), Paragraph(f"<b>Rs. {float(budget_val):,.2f}</b>", body_style)])
    
    t_alloc = Table(alloc_rows, colWidths=[4.5 * inch, 2.5 * inch])
    t_alloc.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), COLOR_BEIGE_LIGHT),
        ("BACKGROUND", (0, -1), (-1, -1), COLOR_BEIGE_LIGHT),
        ("GRID", (0, 0), (-1, -1), 0.5, COLOR_FOREST_GREEN),
        ("PADDING", (0, 0), (-1, -1), 4),
    ]))
    elements.append(t_alloc)
    elements.append(Spacer(1, 10))
    
    # 4. Unit Economics & Monthly Projections
    elements.append(Paragraph("4. Unit Economics & Break-Even Analysis", heading_style))
    ue = active_idea.get("unitEconomics", {})
    wh_cost = ue.get("wholesaleUnitCost", "Rs. 18")
    retail_sp = ue.get("suggestedRetailPrice", "Rs. 40")
    gm = ue.get("grossMarginPercentage", "55%")
    be_units = ue.get("breakEvenUnitSales", "45 units")
    est_profit = ue.get("estimatedMonthlyNetProfit", "Rs. 4,500")
    
    econ_data = [
        [Paragraph("<b>Metric</b>", body_style), Paragraph("<b>Value</b>", body_style), Paragraph("<b>Strategic Insight</b>", body_style)],
        [Paragraph("Wholesale Cost / Unit", body_style), Paragraph(str(wh_cost), body_style), Paragraph("Direct certified GreenSip production cost", body_style)],
        [Paragraph("Suggested Selling Price", body_style), Paragraph(str(retail_sp), body_style), Paragraph("Competitive benchmark against single-use plastic premium", body_style)],
        [Paragraph("Gross Margin", body_style), Paragraph(str(gm), body_style), Paragraph("Provides healthy buffer for delivery & event commissions", body_style)],
        [Paragraph("Break-Even Volume", body_style), Paragraph(str(be_units), body_style), Paragraph("Units required per month to clear all fixed costs", body_style)],
        [Paragraph("Base Monthly Net Profit", body_style), Paragraph(str(est_profit), body_style), Paragraph("Projected base scenario operating return", body_style)],
    ]
    t_econ = Table(econ_data, colWidths=[2.2 * inch, 1.8 * inch, 3.0 * inch])
    t_econ.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), COLOR_BEIGE_LIGHT),
        ("GRID", (0, 0), (-1, -1), 0.5, COLOR_FOREST_GREEN),
        ("PADDING", (0, 0), (-1, -1), 4),
    ]))
    elements.append(t_econ)
    elements.append(Spacer(1, 10))
    
    # 5. 30-Day Launch Roadmap
    elements.append(Paragraph("5. 30-Day Actionable Launch Roadmap", heading_style))
    roadmap = active_idea.get("thirtyDayRoadmap", [
        {"phase": "Days 1–7", "focus": "Sourcing & Sampling", "task": "Procure certified wholesale samples and test product integrity."},
        {"phase": "Days 8–15", "focus": "Branding & Permissions", "task": "Design signage, finalize digital payment gateway, and secure event permissions."},
        {"phase": "Days 16–22", "focus": "Pre-Orders & Demos", "task": "Pitch to 15 local cafes or student bodies with live drop-tests."},
        {"phase": "Days 23–30", "focus": "Official Launch", "task": "Deploy first station, track unit sales, and re-invest 50% into bulk inventory."}
    ])
    
    roadmap_rows = [[Paragraph("<b>Timeline</b>", body_style), Paragraph("<b>Focus Area</b>", body_style), Paragraph("<b>Core Deliverables</b>", body_style)]]
    for r in roadmap:
        phase = r.get("phase", r.get("week", "Phase"))
        focus = r.get("focus", "Milestone")
        task = r.get("task", ", ".join(r.get("tasks", [])) if isinstance(r.get("tasks"), list) else "Execution")
        roadmap_rows.append([Paragraph(str(phase), body_style), Paragraph(str(focus), body_style), Paragraph(str(task), body_style)])
        
    t_road = Table(roadmap_rows, colWidths=[1.5 * inch, 2.0 * inch, 3.5 * inch])
    t_road.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), COLOR_BEIGE_LIGHT),
        ("GRID", (0, 0), (-1, -1), 0.5, COLOR_FOREST_GREEN),
        ("PADDING", (0, 0), (-1, -1), 4),
    ]))
    elements.append(t_road)
    elements.append(Spacer(1, 14))
    
    # Disclaimer
    disclaimer = (
        "<b>Notice & Ethical Grounding:</b> This report has been synthesized by the GreenSip AI Business Advisor platform. "
        "Financial forecasts, unit contribution figures, and break-even projections represent deterministic models based on "
        "configured user capital and current wholesale supply pricing. These projections do not constitute an underwriting guarantee "
        "or commercial warranty of profitability."
    )
    elements.append(Paragraph(disclaimer, disclaimer_style))
    
    doc.build(elements)
    buffer.seek(0)
    return buffer.getvalue()
