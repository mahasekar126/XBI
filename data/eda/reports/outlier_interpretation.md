# XBI-Gov: Outlier Interpretation & Context Report
**Source Artifact:** `d:\BI\data\outlier_report.csv`  
**Total Flagged Instances:** 1,189 numeric values (1.5× IQR scan)  
**Policy Stance:** **Zero outliers deleted.**  

---

## 1. Outlier Categorization & Domain Explanation

### Category A: Administrative Scale Outliers (MGNREGA & Census)
* **What Was Flagged:** Districts with `total_exp_lakhs_inr` > ₹40,000 Lakhs, `population` > 6,000,000, or `agricultural_workers` > 700,000.
* **Interpretation:** These represent large, densely populated agrarian plains (e.g. North 24 Parganas in West Bengal, Thane in Maharashtra, Guntur in Andhra Pradesh). They are legitimate demographic realities, not errors.

### Category B: High-Subsidy Program Outliers (Applications)
* **What Was Flagged:** `benefit_amount` > ₹500,000.
* **Interpretation:** These correspond strictly to healthcare hospitalization entitlements under `PM-JAY (Ayushman Bharat)` (₹500,000 annual family cover) and capital housing construction subsidies under `PM Awas Urban` (up to ₹250,000+). Lower-subsidy programs like PM-KISAN (₹6,000) or Ujjwala (₹1,600) naturally create a multi-modal benefit distribution.

### Category C: High-Income Divergence Outliers (Verification Anomalies)
* **What Was Flagged:** `verified_income` > ₹500,000 (peaking at ₹1,905,901).
* **Interpretation:** These are crucial data points: applicants who self-reported modest incomes (e.g. ₹150,000) to qualify for poverty alleviation schemes, but whose verified tax/bank records revealed substantial income. These are prime **Verification Anomaly** indicators, not recording errors.

### Category D: High-Risk Cluster Outliers
* **What Was Flagged:** `fraud_risk_score` > 50.0 (dataset median is 4.15).
* **Interpretation:** Applications that triggered multiple compounding risk indicators simultaneously (e.g. duplicate application + shared bank account + income discrepancy). They represent the critical priority queue for authority manual review.
