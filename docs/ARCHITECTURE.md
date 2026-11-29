# GreenSip AI Business Advisor — Technical Architecture

## 1. System Overview
The **GreenSip AI Business Advisor** is a production-oriented, full-stack sustainable venture planning platform. It integrates:
1. **Frontend**: Vite + React 18 multi-step founder assessment wizard, interactive unit economics sensitivity simulator, comparative analytics dashboard, and AI conversation drawer styled in Warm Beige (`#F3EBDD`) and Forest Green (`#354B32`).
2. **Backend API Gateway**: Node.js Express server connected to MongoDB (`greensip` database) for plan persistence, conversation history, and RAG retrieval.
3. **ML & Financial Intelligence Microservice**: Python FastAPI service on port 8000 executing Scikit-Learn feasibility classification, Capex regression bounds, seasonal demand forecasting, and ReportLab PDF document compilation.

```
[ React 18 Frontend: Port 5173 ]
           │ (HTTP / JSON)
           ▼
[ Express Backend Gateway: Port 3001 ] ── MongoDB (Port 27017: greensip)
           │ (Internal Microservice Calls)
           ▼
[ Python FastAPI ML & Financial Engine: Port 8000 ]
     ├── Scikit-Learn Feasibility Random Forest (rf-feasibility-v1.2)
     ├── Ridge Startup Cost Regressor (ridge-startup-cost-v1.0)
     ├── Seasonal Demand Forecaster (seasonal-demand-v1.1)
     ├── Deterministic Financial Arithmetic (Invariant: Budget sum == Capital)
     └── ReportLab Binary PDF Plan Compiler
```

## 2. Invariant Capital Allocation
A core architecture principle: **Available capital is a strict mathematical constraint, not a suggestion**.
In `financial_engine.py`:
$$\sum \text{Allocation Buckets} \equiv \text{Total Available Capital}$$
If a user specifies ₹10,000, initial inventory, operational equipment, branding, marketing, and emergency reserves sum to exactly ₹10,000.
