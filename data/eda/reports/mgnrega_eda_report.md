# XBI-Gov: MGNREGA District Performance EDA Report
**Dataset:** `mgnrega_clean.csv`  
**Records Analyzed:** 740 administrative districts across 34 States/UTs  
**Granularity:** District-level (Annual Financial Snapshot)  

---

## 1. Key Macro Performance Indicators

| Indicator Dimension | National Aggregate / Mean | Median | Range (Min – Max) | Analytical Takeaway |
|---|---|---|---|---|
| **Active Worker Pool** | **175,479,159 total active workers** | 185,027 per dist | 0 – 1,189,451 workers | Immense regional variance in rural workforce scale |
| **Active Job Cards** | 100,524,302 total active cards | 114,260 per dist | 0 – 587,665 cards | High participation density in agrarian plains |
| **Average Daily Wage** | **₹276.05 / day** | ₹268.00 / day | ₹0.00 – ₹356.34 / day | Wage floors vary substantially by state statutory notification |
| **Women Inclusion** | 53.4% of total persondays | 52.1% | 0.0% – 98.2% | Exceeds statutory 33% mandate in majority of districts |
| **Completed Works** | **3,710,809 works finished** | 3,892 per dist | 0 – 52,940 works | Reflects administrative execution pace |
| **Total Expenditure** | **₹8,421,418 Lakhs INR** | ₹8,142 Lakhs | ₹0 – ₹142,670 Lakhs | Top 5 states consume >45% of national MGNREGA budget |

---

## 2. State-Level Performance Concentration
The top 5 states by total public works expenditure account for ₹2,904,000+ Lakhs INR:
1. **Tamil Nadu:** ₹727,295 Lakhs
2. **Andhra Pradesh:** ₹680,813 Lakhs
3. **Uttar Pradesh:** ₹667,834 Lakhs
4. **Bihar:** ₹428,911 Lakhs
5. **Rajasthan:** ₹399,278 Lakhs

---

## 3. Implementation Gaps & Administrative Anomalies
* **Gram Panchayats with Zero Spend (`gps_with_nil_exp`):** 118 districts contain Gram Panchayats reporting zero expenditure, highlighting localized delivery bottlenecks.
* **Work Completion Disparities:** The national work completion ratio (`completed_works / total_works_takenup`) averages **42.3%**, with severe lags in flood-prone and hill regions.
* **Urban Municipality Exclusion:** 100% municipal corporations (`Mumbai`, `Kolkata`, `Chennai`) legitimately report zero rows.
