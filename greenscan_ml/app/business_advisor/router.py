"""
GreenSip AI Business Advisor — FastAPI Sub-Router
Exposes ML, Financial Intelligence, and PDF Report endpoints.
"""

from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel, Field
from typing import Dict, List, Any, Optional

from .financial_engine import (
    calculate_budget_allocation,
    calculate_unit_economics,
    calculate_break_even,
    generate_financial_scenarios
)
from .ml_models import (
    FeasibilityClassifier,
    StartupCostRegressor,
    DemandForecaster,
    RecommendationScorer
)
from .pdf_generator import generate_business_plan_pdf

router = APIRouter(prefix="/api/business-advisor", tags=["Business Advisor Intelligence"])

# Initialize ML models
feasibility_clf = FeasibilityClassifier()
cost_regressor = StartupCostRegressor()
demand_forecaster = DemandForecaster()
recommender = RecommendationScorer()

# Request Schemas
class FeasibilityRequest(BaseModel):
    budget: float = Field(..., gt=0)
    experience: str = Field(default="Beginner")
    structure: str = Field(default="Home-based")
    category: str = Field(default="Sustainable Drinkware")

class CostPredictionRequest(BaseModel):
    budget: float = Field(..., gt=0)
    structure: str = Field(default="Home-based")

class DemandForecastRequest(BaseModel):
    base_units: int = Field(default=150, gt=0)
    category: str = Field(default="Sustainable Drinkware")
    month_index: int = Field(default=4)

class FinancialAnalysisRequest(BaseModel):
    budget: float = Field(..., gt=0)
    category: str = Field(default="Sustainable Drinkware")
    structure: str = Field(default="Home-based")
    wholesale_unit_cost: float = Field(default=18.0)
    suggested_retail_price: float = Field(default=40.0)
    monthly_fixed_costs: Optional[float] = None
    base_monthly_units: Optional[int] = None

class PDFReportRequest(BaseModel):
    title: str = Field(default="GreenSip Business Plan")
    executiveSummary: str = Field(default="")
    budget: float = Field(default=15000.0)
    category: str = Field(default="Sustainable Drinkware")
    businessType: str = Field(default="Home-based")
    location: str = Field(default="India")
    ideas: List[Dict[str, Any]] = Field(default_factory=list)

@router.get("/health")
async def advisor_health():
    return {
        "status": "online",
        "service": "GreenSip AI Business Advisor Intelligence",
        "models": {
            "feasibility": feasibility_clf.model_version,
            "cost_regressor": cost_regressor.model_version,
            "demand_forecaster": demand_forecaster.model_version
        }
    }

@router.post("/feasibility")
async def evaluate_feasibility(req: FeasibilityRequest):
    return feasibility_clf.evaluate_feasibility(
        budget=req.budget,
        experience=req.experience,
        structure=req.structure,
        category=req.category
    )

@router.post("/predict-cost")
async def predict_startup_cost(req: CostPredictionRequest):
    return cost_regressor.estimate_cost_range(
        base_budget=req.budget,
        structure=req.structure
    )

@router.post("/forecast-demand")
async def forecast_product_demand(req: DemandForecastRequest):
    return demand_forecaster.forecast_demand(
        base_monthly_units=req.base_units,
        category=req.category,
        month_index=req.month_index
    )

@router.post("/financial-analysis")
async def analyze_financials(req: FinancialAnalysisRequest):
    allocation = calculate_budget_allocation(
        total_budget=req.budget,
        business_category=req.category,
        structure=req.structure
    )
    
    ue = calculate_unit_economics(
        wholesale_unit_cost=req.wholesale_unit_cost,
        suggested_retail_price=req.suggested_retail_price
    )
    
    fc = req.monthly_fixed_costs or round(allocation["allocation"].get("equipment", req.budget * 0.2) * 0.25)
    be = calculate_break_even(
        monthly_fixed_costs=fc,
        contribution_margin_per_unit=ue["contribution_margin_per_unit"],
        selling_price=ue["selling_price"]
    )
    
    base_units = req.base_monthly_units or max(50, int(round(req.budget / 100)))
    scenarios = generate_financial_scenarios(
        base_monthly_units=base_units,
        unit_economics=ue,
        monthly_fixed_costs=fc,
        initial_investment=req.budget
    )
    
    return {
        "budget_allocation": allocation,
        "unit_economics": ue,
        "break_even": be,
        "financial_scenarios": scenarios
    }

@router.post("/generate-pdf")
async def create_pdf_report(req: PDFReportRequest):
    try:
        pdf_bytes = generate_business_plan_pdf(req.model_dump())
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={"Content-Disposition": f'attachment; filename="GreenSip_Business_Plan.pdf"'}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF generation error: {str(e)}")
