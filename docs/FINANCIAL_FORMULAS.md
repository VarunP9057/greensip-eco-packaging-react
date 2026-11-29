# GreenSip AI Business Advisor — Financial Formulas & Verification Standard

All calculations in the financial intelligence engine are deterministic, verifiable, and strictly audited.

## 1. Unit Economics
* **Gross Profit per Unit**:
  $$\text{Gross Profit} = \text{Selling Price} - \text{Wholesale COGS}$$
* **Gross Margin %**:
  $$\text{Gross Margin} = \left(\frac{\text{Gross Profit}}{\text{Selling Price}}\right) \times 100$$
* **Contribution Margin per Unit**:
  $$\text{Contribution Margin} = \text{Selling Price} - (\text{Wholesale COGS} + \text{Packaging} + \text{Logistics} + \text{Gateway Fee})$$

## 2. Break-Even Benchmark
* **Monthly Break-Even Units (BEU)**:
  $$\text{BEU} = \left\lceil \frac{\text{Monthly Fixed Overhead}}{\text{Contribution Margin per Unit}} \right\rceil$$
  *Guardrail: If contribution margin $\le 0$, system flags unit viability failure.*
* **Monthly Break-Even Revenue**:
  $$\text{Break-Even Revenue} = \text{BEU} \times \text{Selling Price}$$

## 3. Monthly Operating Profit & ROI
* **Monthly Net Operating Profit**:
  $$\text{Net Operating Profit} = (\text{Units Sold} \times \text{Contribution Margin}) - \text{Monthly Fixed Costs}$$
* **Annualized Return on Investment (ROI %)**:
  $$\text{Annualized ROI} = \left(\frac{\max(0, \text{Net Monthly Profit} \times 12)}{\text{Initial Investment Capital}}\right) \times 100$$

## 4. Capital Allocation Invariant
$$\sum_{i=1}^{n} \text{Allocation}_i \equiv \text{Configured Founder Capital}$$
Residual rounding differences are absorbed by the Emergency Cash Reserve bucket so the sum never deviates by even ₹1.
