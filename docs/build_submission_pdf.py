#!/usr/bin/env python3
"""
GreenSip 2.0 — Master Project Submission Report PDF Compiler
Generates an academic & professional submission-ready vector PDF document.
Utilizes ReportLab with custom NumberedCanvas for 'Page X of Y' numbering.
"""

import os
import sys
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.pdfgen import canvas

# Palette Constants
COLOR_FOREST = colors.HexColor('#354B32')
COLOR_SAGE = colors.HexColor('#607D5A')
COLOR_BEIGE_BG = colors.HexColor('#F3EBDD')
COLOR_CARD_BG = colors.HexColor('#FAF6EE')
COLOR_DARK_TEXT = colors.HexColor('#1F2A1E')
COLOR_MUTED = colors.HexColor('#5A6658')
COLOR_BORDER = colors.HexColor('#A8BBA2')
COLOR_WHITE = colors.white
COLOR_ALT_ROW = colors.HexColor('#F5EFE6')

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_header_footer(num_pages)
            super().showPage()
        super().save()

    def draw_header_footer(self, page_count):
        if self._pageNumber == 1:
            # Suppress header and footer on Title Cover page
            return
        
        self.saveState()
        self.setFont("Helvetica", 8)
        self.setFillColor(COLOR_MUTED)
        
        # Running Header
        self.drawString(45, 11 * inch - 36, "GREENSIP 2.0: MASTER PROJECT SUBMISSION REPORT")
        self.drawRightString(8.5 * inch - 45, 11 * inch - 36, "CSE CAPSTONE • 2026–2027")
        self.setStrokeColor(COLOR_BORDER)
        self.setLineWidth(0.5)
        self.line(45, 11 * inch - 42, 8.5 * inch - 45, 11 * inch - 42)
        
        # Running Footer
        self.line(45, 42, 8.5 * inch - 45, 42)
        self.drawString(45, 30, "Candidate: Varun Pawar  |  Lead Systems Architect  |  Production Master v2.0")
        page_str = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(8.5 * inch - 45, 30, page_str)
        
        self.restoreState()


def build_pdf(filename):
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=45,
        rightMargin=45,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()
    
    # Custom Typography Styles
    title_style = ParagraphStyle(
        'CoverTitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=COLOR_FOREST,
        alignment=1, # Center
        spaceAfter=10
    )
    
    subtitle_style = ParagraphStyle(
        'CoverSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=12,
        leading=16,
        textColor=COLOR_MUTED,
        alignment=1,
        spaceAfter=25
    )

    h1_style = ParagraphStyle(
        'SectionH1',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=16,
        leading=20,
        textColor=COLOR_FOREST,
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'SectionH2',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=COLOR_SAGE,
        spaceBefore=10,
        spaceAfter=4,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'ReportBody',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=14,
        textColor=COLOR_DARK_TEXT,
        spaceAfter=6
    )

    bullet_style = ParagraphStyle(
        'ReportBullet',
        parent=body_style,
        leftIndent=15,
        firstLineIndent=-10,
        spaceAfter=4
    )

    table_cell = ParagraphStyle(
        'TableCell',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=8,
        leading=11,
        textColor=COLOR_DARK_TEXT
    )

    table_header = ParagraphStyle(
        'TableHeader',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=8.5,
        leading=11,
        textColor=COLOR_WHITE
    )

    callout_style = ParagraphStyle(
        'CalloutText',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=9,
        leading=13,
        textColor=COLOR_DARK_TEXT
    )

    story = []

    # =========================================================================
    # COVER PAGE
    # =========================================================================
    story.append(Spacer(1, 30))
    story.append(Paragraph("A MAJOR CAPSTONE ENGINEERING PROJECT REPORT", ParagraphStyle('SubTop', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=10, leading=14, textColor=COLOR_MUTED, alignment=1, spaceAfter=15)))
    story.append(Paragraph("GREENSIP 2.0: AN INTELLIGENT SUSTAINABLE COMMERCE, CIRCULAR DRINKWARE & MULTI-MODAL AI PLATFORM", title_style))
    story.append(Paragraph("Decoupled Three-Tier Architecture, Three.js WebGL Industrial Customizer, Computer Vision Polymer Identification & Deterministic Financial Advisory", subtitle_style))
    story.append(HRFlowable(width="80%", thickness=2, color=COLOR_FOREST, spaceBefore=5, spaceAfter=25))
    
    submission_text = (
        "<b>Submitted in partial fulfillment of the requirements for the award of the degree of</b><br/>"
        "<b>BACHELOR OF TECHNOLOGY / MASTER OF SCIENCE</b><br/>"
        "<i>in</i><br/>"
        "<b>COMPUTER SCIENCE & ENGINEERING / ARTIFICIAL INTELLIGENCE</b>"
    )
    story.append(Paragraph(submission_text, ParagraphStyle('SubNotice', parent=styles['Normal'], fontName='Helvetica', fontSize=10, leading=15, textColor=COLOR_DARK_TEXT, alignment=1, spaceAfter=35)))

    # Candidate & Supervisor Metadata Block
    meta_data = [
        [Paragraph("<b>Submitted By:</b>", table_cell), Paragraph("<b>Under the Guidance of:</b>", table_cell)],
        [Paragraph("<b>Varun Pawar</b><br/>Lead Systems Architect & Full-Stack Developer<br/>Department of Computer Science & Engineering<br/>Roll No: <i>[Candidate ID / Roll No.]</i>", table_cell),
         Paragraph("<b>Project Supervisor / Faculty Guide</b><br/>Department of Computer Science & Engineering<br/>Academic Session 2026–2027<br/>Institutional Evaluator", table_cell)]
    ]
    meta_table = Table(meta_data, colWidths=[240, 240])
    meta_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), COLOR_CARD_BG),
        ('BOX', (0,0), (-1,-1), 1, COLOR_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('TOPPADDING', (0,0), (-1,-1), 10),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
        ('LEFTPADDING', (0,0), (-1,-1), 12),
        ('RIGHTPADDING', (0,0), (-1,-1), 12),
    ]))
    story.append(meta_table)

    story.append(Spacer(1, 40))
    story.append(Paragraph("<b>DEPARTMENT OF COMPUTER SCIENCE & ENGINEERING</b><br/>NOVEMBER 2026 • PRODUCTION RELEASE VERSION 2.0.0", ParagraphStyle('SubBottom', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=9, leading=13, textColor=COLOR_MUTED, alignment=1)))
    story.append(PageBreak())

    # =========================================================================
    # CERTIFICATE OF APPROVAL
    # =========================================================================
    story.append(Paragraph("CERTIFICATE OF APPROVAL", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=14))
    
    cert_text = (
        "This is to certify that the project report entitled <b>\"GreenSip 2.0: An Intelligent Sustainable Commerce, Circular Drinkware & Multi-Modal AI Platform\"</b> "
        "submitted by <b>Varun Pawar</b> (Roll No: ________________________) in partial fulfillment of the requirements for the degree of "
        "Bachelor of Technology / Master of Science in Computer Science & Engineering is a bona fide record of the original project work carried out by him "
        "under our supervision and guidance during the academic session 2026–2027.<br/><br/>"
        "The results embodied in this report have been verified through comprehensive automated test suites (71/71 assertions passed, 100% pass rate) "
        "and have not been submitted to any other university or institute for the award of any degree or diploma."
    )
    story.append(Paragraph(cert_text, body_style))
    story.append(Spacer(1, 40))

    sig_data = [
        [Paragraph("____________________________<br/><b>Project Guide / Supervisor</b><br/>Dept. of Computer Science", table_cell),
         Paragraph("____________________________<br/><b>Head of Department (HOD)</b><br/>Dept. of Computer Science", table_cell)],
        [Paragraph("<br/><br/>____________________________<br/><b>Internal Examiner</b><br/>Date: ____________________", table_cell),
         Paragraph("<br/><br/>____________________________<br/><b>External Examiner</b><br/>Date: ____________________", table_cell)]
    ]
    sig_table = Table(sig_data, colWidths=[240, 240])
    sig_table.setStyle(TableStyle([
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 10),
    ]))
    story.append(sig_table)
    story.append(Spacer(1, 20))

    # Declaration & Acknowledgement
    story.append(Paragraph("DECLARATION OF ORIGINALITY", h2_style))
    decl_text = (
        "I hereby declare that this submission is my own work and that, to the best of my knowledge and belief, it contains no material previously published or written by another person, except where due reference is made in the text. "
        "All algorithms, mathematical formulations, computer vision pipelines, and full-stack modules have been designed and implemented as described."
    )
    story.append(Paragraph(decl_text, body_style))
    story.append(Paragraph("<br/><b>Varun Pawar</b> (Lead Systems Architect)", body_style))
    story.append(PageBreak())

    # =========================================================================
    # EXECUTIVE SUMMARY & ABSTRACT
    # =========================================================================
    story.append(Paragraph("EXECUTIVE SUMMARY & ABSTRACT", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=14))
    
    abs_p1 = (
        "Conventional beverage distribution relies overwhelmingly on single-use fossil polymers: over 500 billion plastic bottles are produced annually, taking upwards of 450 years to degrade into hazardous microplastics. "
        "Concurrently, consumers face pervasive greenwashing, while aspiring green entrepreneurs lack accessible, capital-calibrated venture planning tools grounded in actual wholesale supply chain economics."
    )
    abs_p2 = (
        "<b>GreenSip 2.0</b> resolves this dual friction through an integrated, production-grade enterprise web platform that combines circular commerce, real-time 3D WebGL industrial product customization, and multi-modal Artificial Intelligence. "
        "Built upon a decoupled three-tier microservice architecture (React 18 Single Page Application, Node.js/Express API Gateway, and Python 3.11 FastAPI Intelligence Microservice backed by MongoDB), the platform features five core technological pillars:"
    )
    story.append(Paragraph(abs_p1, body_style))
    story.append(Paragraph(abs_p2, body_style))
    story.append(Spacer(1, 6))

    story.append(Paragraph("• <b>Circular E-Commerce & Deterministic Pricing:</b> Zero-plastic catalog (Scandinavian unbleached cellulose paper, laboratory borosilicate glass, edible grain biscuit cups) with server-enforced, tamper-proof pricing logic.", bullet_style))
    story.append(Paragraph("• <b>Three.js WebGL 3D Customization Studio:</b> Procedural 3D mesh rendering with dynamic 2D HTML5 canvas decal texture projection for tactile container engraving.", bullet_style))
    story.append(Paragraph("• <b>GreenScan AI™ Vision Material Analyzer:</b> Multi-stage Computer Vision pipeline with Laplacian variance sharpness filtering, container isolation, MobileNet surface reflection classification, SPI 1–7 resin OCR, and 1-click circular catalog matching.", bullet_style))
    story.append(Paragraph("• <b>GreenBot AI Grounded Conversational Assistant:</b> 14-intent natural language agent operating under a strict zero-hallucination guardrail that answers queries, conducts comparisons, and tracks orders.", bullet_style))
    story.append(Paragraph("• <b>Green Business Advisor Platform:</b> 7-step wizard, Random Forest feasibility prediction, Ridge cost regression, exact capital allocation invariant (∑ Allocations ≡ Capital), interactive sensitivity simulator, and automated ReportLab vector PDF generation.", bullet_style))
    story.append(Spacer(1, 8))

    abs_p3 = (
        "The platform's user interface is harmonized around an organic two-tone palette (<b>Warm Beige #F3EBDD</b> and <b>Forest Green #354B32</b>). "
        "Rigorous verification across 4 test suites achieved a <b>100% pass rate across 71 automated test assertions</b>, confirming production stability, mathematical determinism, and commercial viability."
    )
    story.append(Paragraph(abs_p3, body_style))
    story.append(PageBreak())

    # =========================================================================
    # CHAPTER 1 & 2: INTRODUCTION & LITERATURE REVIEW
    # =========================================================================
    story.append(Paragraph("CHAPTER 1: INTRODUCTION & PROBLEM DEFINITION", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=10))
    story.append(Paragraph("<b>1.1 The Global Single-Use Plastics Crisis:</b> Globally, over 500 billion single-use plastic beverage bottles are consumed annually. Polyethylene Terephthalate (PET, SPI Code #1) and High-Density Polyethylene (HDPE, Code #2) take 450 to 1,000 years to degrade, fragmenting into microplastics that infiltrate marine life and human drinking water tables.", body_style))
    story.append(Paragraph("<b>1.2 The Greenwashing Dilemma:</b> Vague claims of 'biodegradability' often conceal petroleum plastics with synthetic additives that accelerate microplastic fragmentation without organic composting. Consumers lack tools to decipher resin codes and assess authentic life-cycle carbon footprints.", body_style))
    story.append(Paragraph("<b>1.3 The GreenSip Circular Philosophy:</b> GreenSip commercializes 3 zero-plastic circular streams: (1) Scandinavian unbleached FSC paper bottles (90-day soil compost), (2) Thermal borosilicate glass carafes (3.3 thermal expansion, infinite recyclable lifecycle), and (3) Baked edible oat/wheat biscuit cups (consumable or compostable in 7 days).", body_style))
    story.append(Paragraph("<b>1.4 Project Objectives:</b> To build an end-to-end, decoupled full-stack platform integrating WebGL 3D design, computer vision polymer identification, anti-hallucination conversational shopping, and deterministic venture planning.", body_style))

    story.append(Spacer(1, 10))
    story.append(Paragraph("CHAPTER 2: LITERATURE REVIEW & COMPETITIVE ANALYSIS", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=10))
    story.append(Paragraph("Conventional e-commerce (Shopify, WooCommerce) focuses on linear conversion and static 2D images. Waste sorting apps (RecycleNation, Scrapp) rely on barcodes and fail when labels are missing. Generic LLMs suffer from mathematical drift and ungrounded hallucinations. GreenSip 2.0 bridges this gap:", body_style))

    # Competitive Table
    comp_headers = [Paragraph("<b>Feature / Dimension</b>", table_header), Paragraph("<b>Standard Stores</b>", table_header), Paragraph("<b>Recycle Apps</b>", table_header), Paragraph("<b>Generic LLMs</b>", table_header), Paragraph("<b>GreenSip 2.0</b>", table_header)]
    comp_rows = [
        comp_headers,
        [Paragraph("Circular Drinkware Catalog", table_cell), Paragraph("Partial (Generic)", table_cell), Paragraph("No", table_cell), Paragraph("No", table_cell), Paragraph("<b>Yes (Verified 0-Plastic)</b>", table_cell)],
        [Paragraph("Interactive 3D WebGL Studio", table_cell), Paragraph("Rare Add-on", table_cell), Paragraph("No", table_cell), Paragraph("No", table_cell), Paragraph("<b>Yes (Three.js 60fps)</b>", table_cell)],
        [Paragraph("Dynamic 2D-to-3D Decal Map", table_cell), Paragraph("No", table_cell), Paragraph("No", table_cell), Paragraph("No", table_cell), Paragraph("<b>Yes (CanvasTexture)</b>", table_cell)],
        [Paragraph("Computer Vision SPI OCR", table_cell), Paragraph("No", table_cell), Paragraph("Barcode Only", table_cell), Paragraph("No", table_cell), Paragraph("<b>Yes (SPI 1-7 + Fusion)</b>", table_cell)],
        [Paragraph("Deterministic Financial Math", table_cell), Paragraph("N/A", table_cell), Paragraph("N/A", table_cell), Paragraph("Hallucinates", table_cell), Paragraph("<b>Yes (Exact Invariant)</b>", table_cell)],
        [Paragraph("Vector PDF Plan Generation", table_cell), Paragraph("No", table_cell), Paragraph("No", table_cell), Paragraph("Text Only", table_cell), Paragraph("<b>Yes (ReportLab)</b>", table_cell)],
    ]
    comp_table = Table(comp_rows, colWidths=[120, 85, 80, 85, 120])
    comp_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), COLOR_FOREST),
        ('GRID', (0,0), (-1,-1), 0.5, COLOR_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [COLOR_WHITE, COLOR_ALT_ROW]),
        ('TOPPADDING', (0,0), (-1,-1), 4),
        ('BOTTOMPADDING', (0,0), (-1,-1), 4),
    ]))
    story.append(comp_table)
    story.append(PageBreak())

    # =========================================================================
    # CHAPTER 3 & 4: SYSTEM ARCHITECTURE & DESIGN
    # =========================================================================
    story.append(Paragraph("CHAPTER 3: SYSTEM REQUIREMENTS & TECHNOLOGY STACK", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=10))
    story.append(Paragraph("The platform is developed with enterprise-grade open-source technologies organized across four layers:", body_style))

    tech_headers = [Paragraph("<b>Layer / Domain</b>", table_header), Paragraph("<b>Technology</b>", table_header), Paragraph("<b>Version</b>", table_header), Paragraph("<b>Architectural Responsibility</b>", table_header)]
    tech_rows = [
        tech_headers,
        [Paragraph("Frontend Framework", table_cell), Paragraph("React.js", table_cell), Paragraph("18.3.1", table_cell), Paragraph("Component-based reactive UI with Virtual DOM reconciliation", table_cell)],
        [Paragraph("Build Tooling", table_cell), Paragraph("Vite", table_cell), Paragraph("5.4.21", table_cell), Paragraph("ESM packaging and instant Hot Module Replacement (HMR)", table_cell)],
        [Paragraph("3D Graphics", table_cell), Paragraph("Three.js", table_cell), Paragraph("0.160.1", table_cell), Paragraph("WebGL 3D procedural meshes, PBR shaders & texture projection", table_cell)],
        [Paragraph("Client Routing", table_cell), Paragraph("React Router", table_cell), Paragraph("6.26.2", table_cell), Paragraph("HashRouter preventing 404 drops across 20 distinct views", table_cell)],
        [Paragraph("API Gateway", table_cell), Paragraph("Node.js / Express", table_cell), Paragraph("4.19.2", table_cell), Paragraph("REST API routing, pricing verification, and microservice proxy", table_cell)],
        [Paragraph("Persistence ODM", table_cell), Paragraph("Mongoose", table_cell), Paragraph("8.6.0", table_cell), Paragraph("MongoDB schema modeling, indexing, and transactional integrity", table_cell)],
        [Paragraph("AI Microservice", table_cell), Paragraph("Python FastAPI", table_cell), Paragraph("0.115+", table_cell), Paragraph("Asynchronous ASGI microservice for CV, ML, and PDF endpoints", table_cell)],
        [Paragraph("Machine Learning", table_cell), Paragraph("Scikit-Learn", table_cell), Paragraph("1.5.0+", table_cell), Paragraph("Random Forest feasibility classifier & Ridge cost regressor", table_cell)],
        [Paragraph("Vector PDF Compiler", table_cell), Paragraph("ReportLab", table_cell), Paragraph("5.1.2", table_cell), Paragraph("Programmatic compilation of investment-ready PDF business plans", table_cell)],
    ]
    tech_table = Table(tech_rows, colWidths=[95, 85, 55, 255])
    tech_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), COLOR_FOREST),
        ('GRID', (0,0), (-1,-1), 0.5, COLOR_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-1), [COLOR_WHITE, COLOR_ALT_ROW]),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
    ]))
    story.append(tech_table)

    story.append(Spacer(1, 10))
    story.append(Paragraph("CHAPTER 4: SYSTEM ARCHITECTURE & DATABASE DESIGN", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=10))
    story.append(Paragraph("<b>4.1 Decoupled Microservice Topology:</b> Presentation (Vite/Port 5173) connects via HTTP REST to the API Gateway (Express/Port 3001), which coordinates persistence with MongoDB (Port 27017) and proxies AI tasks to Python FastAPI (Port 8000).", body_style))
    story.append(Paragraph("<b>4.2 Database Modeling:</b> MongoDB hosts normalized collections with indexed relational references: <code>Products</code>, <code>Orders</code>, <code>CustomBottleDesigns</code>, <code>FounderAssessments</code>, <code>BusinessPlans</code>, and <code>BusinessConversations</code>.", body_style))
    story.append(Paragraph("<b>4.3 Visual Design System:</b> To eliminate eye strain and reinforce organic authenticity, the UI strictly enforces two brand tones: <b>Warm Beige (#F3EBDD)</b> and <b>Forest Green (#354B32)</b> with 1.5px solid borders and soft 16-24px rounded corners.", body_style))
    story.append(PageBreak())

    # =========================================================================
    # CHAPTER 5: MODULE IMPLEMENTATION
    # =========================================================================
    story.append(Paragraph("CHAPTER 5: DETAILED MODULE IMPLEMENTATION", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=10))
    
    story.append(Paragraph("<b>5.1 3D Bottle Studio (WebGL & Three.js):</b>", h2_style))
    story.append(Paragraph("Constructed in <code>src/pages/BottleStudio.jsx</code>. Procedurally generates container silhouettes (Paper, Glass, Edible) using lathe and cylinder geometries. Applies physical materials (roughness, transmission, IOR). The user's custom engraving string is rendered onto a hidden 1024x256 HTML5 2D canvas, transformed into a <code>THREE.CanvasTexture</code>, and projected onto the cylindrical UV space in real-time at 60 fps.", body_style))

    story.append(Paragraph("<b>5.2 GreenScan AI™ Vision Material Analyzer:</b>", h2_style))
    story.append(Paragraph("Organized as a 7-stage pipeline inside <code>greenscan_ml/app/greenscan/</code>: (1) Quality Gate evaluates Laplacian variance (σ²_lap ≥ 20.0) and luminance; (2) Container Isolation crops the central beverage container and discards background clutter; (3) Component Segmentation isolates bottle body, cap, lid, and straw; (4) MobileNet classifies surface specular reflection; (5) OCR extracts SPI resin triangles (#1 to #7); (6) Evidence Fusion Matrix computes calibrated confidence; (7) Semantic matcher queries MongoDB to recommend a 1-click circular alternative.", body_style))

    story.append(Paragraph("<b>5.3 GreenBot AI Grounded Conversational Assistant:</b>", h2_style))
    story.append(Paragraph("Implements a 14-intent natural language classifier. <b>Core Rule:</b> When a user types 'Hi', GreenBot greets them warmly and <i>never</i> dumps products. When queried for recommendations, it retrieves verified MongoDB catalog items and rejects out-of-domain hallucinations.", body_style))

    story.append(Paragraph("<b>5.4 Green Business Advisor Financial Platform:</b>", h2_style))
    story.append(Paragraph("A full-stack venture planning tool featuring a 7-step wizard (Capital ₹5,000–₹5,00,000, Category, Structure, Location, Sales Model, Experience, Review). Enforces the exact capital allocation invariant: ∑ Allocations ≡ Configured Budget. Integrates a Random Forest feasibility classifier, Ridge startup cost regressor, interactive unit economics sensitivity simulator, and ReportLab vector PDF compilation.", body_style))

    story.append(Paragraph("<b>5.5 Sustainability & Eco-Impact Advisor (EPA WARM):</b>", h2_style))
    story.append(Paragraph("Calibrated against US EPA WARM factors. Calculates bottles diverted (365 × daily), carbon emissions avoided (kg CO₂e), water saved (2.6 L/bottle), and equivalent trees planted (21.77 kg CO₂e/tree/year).", body_style))
    story.append(PageBreak())

    # =========================================================================
    # CHAPTER 6 & 7: MATHEMATICAL FORMULATIONS & TESTING
    # =========================================================================
    story.append(Paragraph("CHAPTER 6: MATHEMATICAL FORMULATIONS & ALGORITHMS", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=10))
    
    story.append(Paragraph("<b>6.1 Laplacian Variance Sharpness Filter:</b>", h2_style))
    story.append(Paragraph("Evaluates discrete convolution with 3x3 Laplacian kernel: <i>G(x, y) = I(x, y) * K_lap</i>. The variance σ²_lap = (1/N) ∑ (G(x, y) - μ)² must satisfy σ²_lap ≥ 20.0, else the system abstains to avoid classification on blurred images.", body_style))

    story.append(Paragraph("<b>6.2 Deterministic Capital Allocation Invariant:</b>", h2_style))
    story.append(Paragraph("To eliminate floating-point drift, allocations are computed via floor arithmetic with the emergency reserve absorbing all remainder pennies:<br/>"
                           "<i>A_inv = ⌊B × 0.40⌋,  A_setup = ⌊B × 0.25⌋,  A_brand = ⌊B × 0.15⌋,  A_mkt = ⌊B × 0.10⌋<br/>"
                           "A_res = B - (A_inv + A_setup + A_brand + A_mkt)  ⇒  ∑ A_i ≡ B</i>", body_style))

    story.append(Paragraph("<b>6.3 Unit Economics & Break-Even Formulations:</b>", h2_style))
    story.append(Paragraph("• Contribution Margin: <i>CM = P_sale - (COGS + C_pack + C_ship + P_sale × r_gate)</i><br/>"
                           "• Break-Even Unit Sales: <i>BEU = ⌈Fixed Monthly Overhead / CM⌉</i><br/>"
                           "• Net Monthly Profit: <i>NP = (Monthly Units × CM) - Fixed Overhead</i><br/>"
                           "• Annualized ROI: <i>ROI = (max(0, NP × 12) / B) × 100</i>", body_style))

    story.append(Spacer(1, 10))
    story.append(Paragraph("CHAPTER 7: TESTING, EXPERIMENTAL RESULTS & AUDIT", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=10))
    story.append(Paragraph("The platform was verified through four automated test suites, achieving a <b>100% pass rate across 71 test assertions</b>:", body_style))

    # Test Results Table
    test_headers = [Paragraph("<b>Automated Test Suite File</b>", table_header), Paragraph("<b>Evaluated Subsystems</b>", table_header), Paragraph("<b>Total Tests</b>", table_header), Paragraph("<b>Passed</b>", table_header), Paragraph("<b>Pass Rate</b>", table_header)]
    test_rows = [
        test_headers,
        [Paragraph("server/test_server.js", table_cell), Paragraph("Pricing determinism, Orders, DB persistence, EPA LCA math", table_cell), Paragraph("9", table_cell), Paragraph("9", table_cell), Paragraph("<b>100%</b>", table_cell)],
        [Paragraph("server/benchmark_suite.js", table_cell), Paragraph("AI intent gating, Vision quality bounds, WebGL decals", table_cell), Paragraph("50", table_cell), Paragraph("50", table_cell), Paragraph("<b>100%</b>", table_cell)],
        [Paragraph("server/test_business_advisor_scenarios.js", table_cell), Paragraph("8 Founder scenarios, Capex invariants, PDF binary generation", table_cell), Paragraph("8", table_cell), Paragraph("8", table_cell), Paragraph("<b>100%</b>", table_cell)],
        [Paragraph("greenscan_ml/training/evaluate_pipeline.py", table_cell), Paragraph("Laplacian filter, MobileNet inference, Polymer factsheets", table_cell), Paragraph("4", table_cell), Paragraph("4", table_cell), Paragraph("<b>100%</b>", table_cell)],
        [Paragraph("<b>Cumulative Verification Total</b>", table_cell), Paragraph("<b>Complete Full-Stack Platform Integration</b>", table_cell), Paragraph("<b>71</b>", table_cell), Paragraph("<b>71</b>", table_cell), Paragraph("<b>100.0%</b>", table_cell)],
    ]
    test_table = Table(test_rows, colWidths=[150, 195, 45, 45, 55])
    test_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), COLOR_FOREST),
        ('GRID', (0,0), (-1,-1), 0.5, COLOR_BORDER),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0,1), (-1,-2), [COLOR_WHITE, COLOR_ALT_ROW]),
        ('BACKGROUND', (0,-1), (-1,-1), COLOR_CARD_BG),
        ('TOPPADDING', (0,0), (-1,-1), 3),
        ('BOTTOMPADDING', (0,0), (-1,-1), 3),
    ]))
    story.append(test_table)
    story.append(PageBreak())

    # =========================================================================
    # CHAPTER 8, 9 & 10: USER MANUAL, SECURITY & CONCLUSION
    # =========================================================================
    story.append(Paragraph("CHAPTER 8: USER GUIDE & OPERATIONAL MANUAL", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=10))
    story.append(Paragraph("1. <b>Launching Services:</b> Start FastAPI (<code>uvicorn greenscan_ml.app.main:app --port 8000</code>), Node API Gateway (<code>node server/index.js</code>), and Vite (<code>npm run dev</code>). Open <code>http://localhost:5173</code>.", body_style))
    story.append(Paragraph("2. <b>E-Commerce Store (/shop):</b> Filter by Scandinavian Paper, Borosilicate Glass, or Edible Drinkware. View instant volume and finish pricing.", body_style))
    story.append(Paragraph("3. <b>3D Bottle Studio (/customizer):</b> Manipulate container geometry, select textures, and type custom engraving text projected in real-time onto the 3D bottle.", body_style))
    story.append(Paragraph("4. <b>GreenScan AI (/greenscan):</b> Upload container photo or capture via webcam. View SPI resin code recognition, toxicity audit, and 1-click circular alternative.", body_style))
    story.append(Paragraph("5. <b>GreenBot AI:</b> Click floating green icon. Ask product comparisons or order status. Greetings receive polite welcomes without product dumps.", body_style))
    story.append(Paragraph("6. <b>Green Business Advisor (/business-advisor):</b> Complete 7-step wizard, review invariant budget allocation, simulate sales sensitivity, and download vector PDF plan.", body_style))

    story.append(Spacer(1, 10))
    story.append(Paragraph("CHAPTER 9: SECURITY, ETHICAL AI & GOVERNANCE", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=10))
    story.append(Paragraph("• <b>Deterministic Server Pricing:</b> Pricing formulas execute strictly on the server; client tampering is mathematically impossible.", bullet_style))
    story.append(Paragraph("• <b>Zero-Hallucination Guardrails:</b> Intent classification gates queries against verified MongoDB records; out-of-domain queries are transparently refused.", bullet_style))
    story.append(Paragraph("• <b>NoSQL & Input Sanitization:</b> Budget numbers are validated with positive bounds (≥ ₹1,000) preventing division-by-zero errors.", bullet_style))

    story.append(Spacer(1, 10))
    story.append(Paragraph("CHAPTER 10: CONCLUSION & FUTURE ENHANCEMENTS", h1_style))
    story.append(HRFlowable(width="100%", thickness=1, color=COLOR_FOREST, spaceBefore=3, spaceAfter=10))
    story.append(Paragraph("GreenSip 2.0 demonstrates that sustainable commerce, 3D WebGL industrial customization, computer vision, and financial intelligence can be seamlessly integrated into a cohesive, production-ready enterprise platform. "
                           "Future work entails: (1) On-device TFLite edge vision for offline scanning, (2) Official WhatsApp Business API integration, and (3) IoT smart hydration refill stations.", body_style))
    
    story.append(Spacer(1, 20))
    story.append(Paragraph("<b>Submitted By:</b> Varun Pawar  |  Lead Systems Architect, GreenSip Project", ParagraphStyle('SignOff', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=10, leading=14, textColor=COLOR_FOREST)))

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"[SUCCESS] Submission PDF generated: {filename}")

if __name__ == "__main__":
    out_dir = os.path.dirname(os.path.abspath(__file__))
    out_pdf = os.path.join(out_dir, "GREENSIP_MASTER_PROJECT_SUBMISSION_REPORT.pdf")
    build_pdf(out_pdf)
