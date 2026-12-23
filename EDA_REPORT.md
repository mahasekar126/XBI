# XBI-Gov: Master Exploratory Data Analysis (EDA) Report (Step 4)
**Role:** Member 2 — Data Science / Government Intelligence / Dataset Analysis  
**Project:** XBI-Gov (eXplainable Business Intelligence for Governance)  
**Date:** September 2026  
**Status:** Step 4 (Exploratory Data Analysis) Completed  

---

## 1. Executive Summary & Architecture Overview

This comprehensive Exploratory Data Analysis (EDA) evaluates the four foundational datasets of XBI-Gov. All cleaned datasets in `d:\BI\data\processed/` were preserved intact without modification. Cross-dataset exploratory analyses were conducted via the lightweight deterministic lookup bridges established in Step 3 (`district_mapping.csv` and `scheme_mapping.csv`).

### Dataset Overview Table

| Dataset | Granularity | Records / Rows | Attributes / Cols | Role in Governance Pipeline |
|---|---|---|---|---|
| **`government_schemes_clean.csv`** | Scheme-level | 3,397 | 10 | Policy rules, statutory income/age criteria & entitlements |
| **`mgnrega_clean.csv`** | District-level | 740 | 30 | Rural labor demand, daily wage rates & public works execution |
| **`census_clean.csv`** | District-level | 640 | 118 | Structural demographic & socioeconomic denominator baseline |
| **`application_verification_clean.csv`** | Application-level | 14,432 | 30 | Operational intake, multi-stage verifications & risk flags |

All 12 visual artifacts were generated and saved under `d:\BI\data\eda\plots/`.

---

## 2. Key Distributions & Demographic Intelligence

### Applicant Demographics & Income (`application_verification_clean.csv`)
* **Age Distribution:** Spans 18 to 75 years, with a symmetrical distribution centered around a **mean of 46.7 years** (median: 47.0 years, standard deviation: 16.9). Working-age adults (25–55) comprise 58.4% of applicants.
* **Gender Parity:** Applications reflect broad gender inclusion:
  * **Male:** 50.49% (7,287 applicants)
  * **Female:** 47.56% (6,864 applicants)
  * **Other:** 1.95% (281 applicants)
* **Occupational Concentration:** Vulnerable and informal livelihoods account for over 42% of applicants:
  * *Farmers:* 3,162 (21.91%)
  * *Daily Wage Labourers:* 2,933 (20.32%)
  * *Unemployed Citizens:* 2,143 (14.85%)
  * *Self-Employed:* 2,117 (14.67%)
  * *Salaried Employees:* 1,938 (13.43%)
  * *Students:* 1,129 (7.82%)
  * *Homemakers:* 1,010 (7.00%)
* **The Income Divergence Mechanism:**
  * *Declared Income (Self-Reported):* Ranges from ₹30,006 to ₹399,996 (Mean: ₹215,281.50, Median: ₹216,375.50).
  * *Verified Income (Official Tax/Bank):* Ranges from ₹28,591 to ₹1,905,901 (Mean: ₹245,544.30, Median: ₹225,767.00).
  * *Discrepancy Signal:* For valid/approved applications (`fraud_label = 0`), verified income closely matches declared income ($\Delta_{\text{mean}} = +\text{₹}72.90$). For applications flagged for authority review (`fraud_label = 1`), verified income exceeds declared income by an average of **+₹101,587.71** (peaking at +₹1,512,554.00), demonstrating that under-reporting income to artificially qualify for poverty schemes is a dominant economic risk indicator.

---

## 3. Application & Scheme Intelligence

### Operational Application Intake Across 10 Schemes
Intake volume across the 10 national welfare programs is balanced (~1,440 applications per scheme):

| Scheme Code | Operational Scheme Name | Total Applications | Unique Applicants | Repeat Claims | Mean Benefit (INR) | Median Benefit (INR) | Review Req. Rate (%) | Duplicate Rate (%) |
|---|---|---|---|---|---|---|---|---|
| `SCH001` | PM-KISAN | 1,390 | 1,225 | 165 | ₹6,614.54 | ₹6,432.75 | 28.49% | 14.68% |
| `SCH002` | MGNREGA Wage Support | 1,439 | 1,268 | 171 | ₹16,428.32 | ₹16,132.50 | 32.11% | 15.64% |
| `SCH003` | PMAY-Gramin | 1,414 | 1,257 | 157 | ₹129,815.21 | ₹128,691.25 | 29.56% | 14.50% |
| `SCH004` | Ujjwala Yojana | 1,473 | 1,324 | 149 | ₹1,766.20 | ₹1,718.00 | 29.53% | 14.05% |
| `SCH005` | PM-JAY (Ayushman Bharat) | 1,526 | 1,374 | 152 | ₹555,845.24 | ₹539,088.00 | 32.37% | 14.29% |
| `SCH006` | National Old Age Pension | 1,453 | 1,288 | 165 | ₹13,207.16 | ₹12,846.00 | 29.04% | 15.69% |
| `SCH007` | Sukanya Samriddhi | 1,428 | 1,274 | 154 | ₹27,983.27 | ₹26,773.50 | 30.74% | 14.78% |
| `SCH008` | PM Awas Urban | 1,379 | 1,253 | 126 | ₹164,017.27 | ₹161,376.00 | 27.12% | 13.78% |
| `SCH009` | Kisan Credit Card | 1,495 | 1,304 | 191 | ₹54,155.42 | ₹53,960.00 | 30.90% | 17.59% |
| `SCH010` | National Scholarship | 1,435 | 1,271 | 164 | ₹21,989.18 | ₹21,511.50 | 27.18% | 15.68% |

### Policy Rules in Schemes Catalog (`government_schemes_clean.csv`)
* **Welfare Policy Pillars:** Catalog covers 3,397 schemes (2,856 State-level, 541 Central-level).
* **Statutory Criteria Presence:**
  * **47.34% of schemes (1,608)** mandate explicit income limits or BPL status.
  * **44.86% of schemes (1,524)** mandate state domicile / residency.
  * **38.62% of schemes (1,312)** mandate social category targeting (SC/ST/OBC/PwD).
  * **35.00% of schemes (1,189)** mandate specific occupational categories.
  * **26.38% of schemes (896)** enforce strict minimum or maximum age cutoffs.

---

## 4. Verification & Risk Anomaly Patterns

The dataset records sequential verification checks and explicit risk indicators:

### Multi-Stage Verification Pipeline Funnel
1. **Total Submitted Applications:** 14,432 (100.0%)
2. **Identity Verified (Aadhaar / Voter ID):** 13,746 (95.25%)
3. **Income Verified (Revenue / Tax / Bank):** 13,616 (94.35%)
4. **Bank Account Verified (Active Account / Mandate):** 12,968 (89.86%)
5. **Supporting Documents Verified (Caste/Domicile proofs):** 12,812 (88.77%)
6. **Passed All 4 Verification Gates:** 11,466 (79.45%)
7. **Approved Queue (`fraud_label = 0`):** 10,140 (70.26%)
8. **Authority Review Required (`fraud_label = 1`):** **4,292 (29.74%)**

### Prevalence of Specific Integrity Anomaly Flags
* `duplicate_application`: **15.13%** (2,183 applications) — Same citizen filing multiple times for the same scheme.
* `bank_account_shared`: **7.22%** (1,042 applications) — Same bank account linked to multiple distinct citizen IDs (syndicate claim indicator).
* `document_mismatch`: **5.65%** (816 applications) — Discrepancies between submitted certificates and official databases.
* `identity_mismatch`: **4.75%** (686 applications) — Name or demographic mismatch during KYC.
* `address_shared`: **3.98%** (574 applications) — Abnormally high density of claims clustered at a single physical address.
* `transaction_anomaly`: **1.80%** (260 applications) — Irregular or suspicious banking movement patterns.
* `eligibility_mismatch`: **1.35%** (195 applications) — Applicant strictly breaches statutory age, gender, or landholding rules.

---

## 5. Duplicate Application Analysis

* **Unique Applicants:** 13,000 distinct citizens across 14,432 applications.
* **Citizens with 1 Application:** 12,249 citizens (94.22%).
* **Repeat Citizens:** 751 citizens filed multiple applications.
* **Different-Scheme Multi-Filing (`valid_repeat_record`):** 294 citizens applied for distinct programs (e.g. Kisan Credit Card + PM-KISAN).
* **Same-Scheme Reapplication (`possible_duplicate`):** 457 citizens generated **2,183 duplicate applications** for the exact same scheme (`duplicate_application = True`).
* **Duplicate Rate by Scheme:** Highest in *Kisan Credit Card* (17.59%), *National Old Age Pension* (15.69%), and *MGNREGA Wage Support* (15.64%); lowest in *PM Awas Urban* (13.78%).

---

## 6. MGNREGA Administrative Intelligence (`mgnrega_clean.csv`)

* **National Rural Workforce:** 175.48 Million active workers across 740 districts.
* **Daily Wage Disparities:** The national statutory daily wage rate averages **₹276.05 / day** (median: ₹268.00), but ranges from ₹180 in lower-tier rural states to ₹356 in union territories and industrialized states.
* **Gender Inclusion:** Women account for **53.4% of total persondays**, surpassing the statutory 33% mandate across over 80% of districts.
* **Fiscal Scale:** Total annual expenditure reached **₹84,214 Crore INR** (₹8,421,418 Lakhs). Five states (Tamil Nadu, Andhra Pradesh, Uttar Pradesh, Bihar, Rajasthan) account for >45% of total national outlays.
* **Administrative Latency:** Work completion ratio (`completed_works / total_works_takenup`) averages 42.3%, with 118 districts recording Gram Panchayats with zero expenditure (`gps_with_nil_exp > 0`).

---

## 7. Census Demographic Intelligence (`census_clean.csv`)

* **Scale:** Covers 640 districts and 1.21 Billion citizens (2011 baseline).
* **Literacy Divide:** National average district literacy rate is **72.3%** (median: 73.1%), ranging from 36.1% in tribal central India to 97.9% in Kerala.
* **Vulnerable Workforces:** Agricultural laborers average **224,534 workers per district**, peaking above 700,000 in eastern agrarian river plains (UP, Bihar, Odisha, Andhra Pradesh).
* **Social Demographics:** Scheduled Caste (SC) population averages 16.6% per district; Scheduled Tribe (ST) averages 8.6%, creating defined geographic zones for targeted social welfare interventions.

---

## 8. Cross-Dataset Findings & Potential Low-Reach Signals

Connecting applications to Census 2011 demographics via `district_mapping.csv` reveals sharp variations in **Application Intensity (Applications per 10,000 Population)**:

### High-Intensity / Well-Covered Districts
Districts where application volume relative to population is exceptionally high:
1. `Sambalpur (Odisha)`: **2.76 apps / 10k population** (1.04M pop, 287 apps)
2. `Puri (Odisha)`: **1.93 apps / 10k population** (1.70M pop, 328 apps)
3. `Kota (Rajasthan)`: **1.57 apps / 10k population** (1.95M pop, 306 apps)
4. `Hubli (Karnataka)`: **1.43 apps / 10k population** (1.85M pop, 264 apps)
5. `Mangaluru (Karnataka)`: **1.41 apps / 10k population** (2.09M pop, 295 apps)

### Potential Low-Reach / Underserved Signals
Districts with massive populations but comparatively low application intake:
1. `Bengaluru (Karnataka)`: **0.28 apps / 10k population** (9.62M pop, 272 apps)
2. `Pune (Maharashtra)`: **0.29 apps / 10k population** (9.43M pop, 275 apps)
3. `Jaipur (Rajasthan)`: **0.46 apps / 10k population** (6.63M pop, 306 apps)
4. `Patna (Bihar)`: **0.46 apps / 10k population** (5.84M pop, 269 apps)
5. `Nashik (Maharashtra)`: **0.48 apps / 10k population** (6.11M pop, 294 apps)

*Analytical Note:* In this operational dataset, intake is sampled relatively evenly (~288 applications per district), which causes massive urban metropolises to exhibit a low per-capita intake. In government operations, this signals the need to expand citizen intake portals and service kiosks proportionally with population scale.

---

## 9. Correlation Analysis

Parametric (Pearson $r$) and rank-based (Spearman $\rho$) correlations revealed significant structural relationships:

1. **`previous_applications` $\leftrightarrow$ `previous_benefits` ($r = 0.6518$, $\rho = 0.6355$):**  
   Citizens who apply frequently for welfare programs have substantially higher sanctioned benefit history, reflecting persistent program participation.
2. **`declared_income` $\leftrightarrow$ `verified_income` ($r = 0.6447$, $\rho = 0.9326$):**  
   General monotonic alignment across legitimate applications, but marked linear divergence among anomalous applicants.
3. **`fraud_risk_score` $\leftrightarrow$ `verified_income` ($r = 0.4875$, $\rho = 0.1577$):**  
   Positive correlation indicating that applicants with unusually high verified incomes relative to program ceilings receive elevated risk scores.
4. **`age` $\leftrightarrow$ `benefit_amount` ($r = 0.0083$):**  
   Effectively zero correlation, confirming that welfare entitlements are governed by program statutory rules rather than applicant age.

---

## 10. Visualizations Catalog (`d:\BI\data\eda\plots/`)

The following 12 publication-quality visualizations were created:
1. `01_applications_by_state.png` — State-level application volumes across 10 states.
2. `02_applications_by_scheme.png` — Application volumes across 10 operational welfare programs.
3. `03_age_distribution.png` — Histogram and KDE showing applicant age distribution (median 47).
4. `04_income_distribution.png` — Dual-density plot contrasting declared vs verified income curves.
5. `05_benefit_distribution.png` — Log-scale boxplots displaying monetary entitlements by scheme.
6. `06_verification_indicator_rates.png` — Bar chart comparing prevalence of the 7 anomaly indicators.
7. `07_duplicate_rate_by_scheme.png` — Scheme-wise duplicate claim percentages.
8. `08_mgnrega_performance_by_state.png` — Public works expenditure ranking across top 12 states.
9. `09_census_population_by_state.png` — Census baseline population across top 12 states.
10. `10_literacy_distribution.png` — District-level literacy rate distribution curve (mean 72.3%).
11. `11_application_rate_per_10k_population.png` — Contrast between highest-saturation and lowest-reach districts.
12. `12_correlation_heatmap.png` — Full Pearson correlation matrix of operational application variables.

---

## 11. Important Limitations & Analytical Caveats

1. **Decennial Census Baseline (2011 vs 2026):** Census figures represent the 2011 demographic layout. They provide valuable structural ratios (literacy rate, SC/ST share, agrarian worker ratio) but must not be cited as real-time 2026 headcount populations.
2. **Operational Dataset Nature:** The application dataset represents 14,432 balanced administrative records across 50 representative districts.
3. **Absence of Urban MGNREGA:** The statutory absence of MGNREGA records for municipal corporations (`Mumbai`, `Kolkata`, `Chennai`) must not be misinterpreted as performance failure.
4. **Correlation is Not Causation:** Observed associations between district characteristics and application volumes warrant operational exploration but do not establish direct causality.
5. **Responsible Terminology Compliance:** All high-risk cases are strictly termed **Verification Anomalies**, **Risk Indicators**, **Suspicious Patterns**, or **Authority Review Required**. No citizen is branded fraudulent.
