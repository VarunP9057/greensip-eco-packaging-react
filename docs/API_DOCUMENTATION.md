# GreenSip AI Business Advisor — REST API Documentation

## Base URL: `http://localhost:3001/api/business-advisor`

### 1. Health Check
* **GET** `/health`
* **Response**: `200 OK`
```json
{
  "status": "online",
  "module": "GreenSip AI Business Advisor Enterprise Platform",
  "version": "2.0.0"
}
```

### 2. Synthesize Business Plan
* **POST** `/generate`
* **Payload**:
```json
{
  "budget": 25000,
  "interests": ["Sustainable Drinkware & Cafe Supply"],
  "operatingStructure": "Home-based",
  "location": { "city": "Pune", "state": "Maharashtra" },
  "experience": "Beginner"
}
```
* **Response**: `200 OK`
```json
{
  "isFeasible": true,
  "feasibilityScore": 88,
  "executiveSummary": "...",
  "budgetINR": 25000,
  "ideas": [...]
}
```

### 3. Save Business Plan to MongoDB
* **POST** `/plans`
* **Response**: `201 Created` with `planId`.

### 4. List Saved Plans
* **GET** `/plans`
* **Response**: Array of saved business plans sorted by creation date.

### 5. Interactive Chat & Financial Recalculation
* **POST** `/chat`
* **Payload**:
```json
{
  "message": "What if I sell only 50 units per month?",
  "currentPlan": { ... }
}
```
* **Response**:
```json
{
  "text": "Recalculated financial projection for 50 units...",
  "intent": "FINANCIAL_RECALCULATION",
  "data": { "units": 50, "grossRevenue": 2100, "netProfit": 750 }
}
```

### 6. Download PDF Business Plan
* **GET** `/report/:planId`
* **Response**: Binary stream (`application/pdf`) with `Content-Disposition: attachment`.
