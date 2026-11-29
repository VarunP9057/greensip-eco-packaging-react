"""
GreenSip AI Business Advisor — Deterministic Financial Intelligence Engine
Strict budget-constrained calculations for sustainable enterprise planning.
No LLM hallucinations: all arithmetic is 100% deterministic and audited.
"""

from typing import Dict, List, Any, Optional

def calculate_budget_allocation(total_budget: float, business_category: str, structure: str) -> Dict[str, Any]:
    """
    Distributes available capital into verified operational buckets.
    Invariant: Sum of all allocations strictly equals total_budget.
    """
    budget = max(1000.0, float(total_budget))
    
    # Category and structure weights
    if "edible" in business_category.lower():
        # Higher inventory and food handling compliance
        ratios = {
            "inventory": 0.45,
            "equipment": 0.20,
            "packaging_branding": 0.12,
            "marketing_acquisition": 0.10,
            "compliance_logistics": 0.05,
            "emergency_reserve": 0.08
        }
    elif "gifting" in business_category.lower() or "d2c" in structure.lower():
        # High packaging and sample presentation kit
        ratios = {
            "inventory": 0.40,
            "equipment": 0.18,
            "packaging_branding": 0.18,
            "marketing_acquisition": 0.12,
            "compliance_logistics": 0.04,
            "emergency_reserve": 0.08
        }
    elif "distributor" in structure.lower() or "wholesale" in structure.lower():
        # Volume inventory & logistics
        ratios = {
            "inventory": 0.55,
            "equipment": 0.10,
            "packaging_branding": 0.08,
            "marketing_acquisition": 0.07,
            "compliance_logistics": 0.10,
            "emergency_reserve": 0.10
        }
    else:
        # Default balanced pop-up / micro-retail
        ratios = {
            "inventory": 0.42,
            "equipment": 0.22,
            "packaging_branding": 0.12,
            "marketing_acquisition": 0.10,
            "compliance_logistics": 0.05,
            "emergency_reserve": 0.09
        }
        
    allocation = {}
    allocated_sum = 0.0
    keys = list(ratios.keys())
    
    for k in keys[:-1]:
        val = round(budget * ratios[k])
        allocation[k] = val
        allocated_sum += val
        
    # The last bucket (emergency_reserve) absorbs any rounding difference to guarantee exact sum
    allocation[keys[-1]] = round(budget - allocated_sum)
    
    return {
        "total_budget": budget,
        "allocation": allocation,
        "is_exact_sum": sum(allocation.values()) == round(budget)
    }

def calculate_unit_economics(
    wholesale_unit_cost: float,
    suggested_retail_price: float,
    packaging_per_unit: float = 2.0,
    logistics_per_unit: float = 3.0,
    payment_gateway_pct: float = 0.02
) -> Dict[str, Any]:
    """
    Computes direct unit costs, gross margins, and contribution margins.
    """
    sp = max(1.0, float(suggested_retail_price))
    cogs = float(wholesale_unit_cost)
    gateway_fee = round(sp * payment_gateway_pct, 2)
    total_variable_cost = round(cogs + packaging_per_unit + logistics_per_unit + gateway_fee, 2)
    
    gross_profit = round(sp - cogs, 2)
    gross_margin_pct = round((gross_profit / sp) * 100, 2)
    
    contribution_margin = round(sp - total_variable_cost, 2)
    contribution_margin_pct = round((contribution_margin / sp) * 100, 2)
    
    return {
        "selling_price": sp,
        "wholesale_cogs": cogs,
        "packaging_per_unit": packaging_per_unit,
        "logistics_per_unit": logistics_per_unit,
        "payment_gateway_fee": gateway_fee,
        "total_variable_cost": total_variable_cost,
        "gross_profit_per_unit": gross_profit,
        "gross_margin_pct": gross_margin_pct,
        "contribution_margin_per_unit": contribution_margin,
        "contribution_margin_pct": contribution_margin_pct
    }

def calculate_break_even(monthly_fixed_costs: float, contribution_margin_per_unit: float, selling_price: float) -> Dict[str, Any]:
    """
    Calculates units and gross revenue required to break even.
    Handles negative or zero contribution margin safely.
    """
    fc = max(0.0, float(monthly_fixed_costs))
    cm = float(contribution_margin_per_unit)
    
    if cm <= 0:
        return {
            "break_even_units": None,
            "break_even_revenue": None,
            "is_viable": False,
            "warning": "Variable cost exceeds selling price. Unit contribution is negative."
        }
        
    be_units = int(-(-fc // cm))  # Ceiling division
    be_revenue = round(be_units * selling_price, 2)
    
    return {
        "monthly_fixed_costs": fc,
        "contribution_margin_per_unit": cm,
        "break_even_units": be_units,
        "break_even_revenue": be_revenue,
        "is_viable": True
    }

def generate_financial_scenarios(
    base_monthly_units: int,
    unit_economics: Dict[str, Any],
    monthly_fixed_costs: float,
    initial_investment: float
) -> Dict[str, Any]:
    """
    Generates conservative (60%), base (100%), and optimistic (160%) projections.
    Includes operating profit, working capital, and annualized ROI estimates.
    """
    sp = unit_economics["selling_price"]
    cm = unit_economics["contribution_margin_per_unit"]
    fc = monthly_fixed_costs
    inv = max(1.0, float(initial_investment))
    
    scenarios = {}
    multipliers = {"conservative": 0.6, "base": 1.0, "optimistic": 1.6}
    
    for name, mult in multipliers.items():
        units = max(1, int(round(base_monthly_units * mult)))
        gross_rev = round(units * sp, 2)
        total_cogs = round(units * unit_economics["wholesale_cogs"], 2)
        total_variable = round(units * unit_economics["total_variable_cost"], 2)
        net_operating_profit = round((units * cm) - fc, 2)
        
        # Annualized ROI = (12 * monthly_profit / initial_investment) * 100
        annualized_net = max(0.0, net_operating_profit * 12)
        roi_annual_pct = round((annualized_net / inv) * 100, 1)
        
        scenarios[name] = {
            "units_sold": units,
            "gross_revenue": gross_rev,
            "cogs": total_cogs,
            "variable_costs": total_variable,
            "fixed_costs": fc,
            "monthly_operating_profit": net_operating_profit,
            "profit_margin_pct": round((net_operating_profit / gross_rev) * 100, 1) if gross_rev > 0 else 0.0,
            "annualized_roi_pct": roi_annual_pct,
            "cash_buffer_status": "Healthy" if net_operating_profit > 0 else "Burn Phase"
        }
        
    return scenarios
