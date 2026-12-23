# XBI-Gov: Comprehensive Dataset Audit Report
**Role:** Member 2 — Data Science / Government Intelligence / Dataset Analysis  
**Date:** September 2026  
**Status:** Audit & Feasibility Phase Completed (Pre-Development)

---

## Executive Summary

An exhaustive audit of the datasets located in `d:\BI\dataset` was conducted. Four primary datasets and three supplementary regional/economic datasets were identified. No data files were modified, overwritten, or cleaned during this process.

### Dataset Overview Table

| Dataset Identifier | Actual Filename | Domain / Subject | Dimensions (Rows × Cols) | Duplicates | Missing Cells | Status |
|---|---|---|---|---|---|---|
| **Dataset A** | `updated_data.csv` | Indian Government Schemes Repository | 3,400 × 11 | 3 | 3,442 (mostly empty col) | Verified |
| **Dataset B** | `NREGA (1).csv` | MGNREGA District Administrative Performance | 740 × 30 | 0 | 0 (0.00%) | Verified |
| **Dataset C-1** | `archive (1)/india-districts-census-2011.csv` | India District Census 2011 Demographics | 640 × 118 | 0 | 0 (0.00%) | Verified |
| **Dataset C-2** | `archive (1)/india_census_housing-hlpca-full.csv` | Housing & Amenities Census Data | 1,908 × 156 | 0 | 0 (0.00%) | Supplementary |
| **Dataset C-3** | `archive (1)/elementary_2015_16.csv` | Elementary Education Infrastructure | 680 × 642 | 0 | 0 (0.00%) | Supplementary |
| **Dataset C-4** | `archive (1)/gdp_*.csv` (34 files) | State / District Historical GDP Data | Variable (17–18 rows/file) | 0 | Minimal | Supplementary |
| **Dataset D** | `XBI_Gov_Applications_Fraud.csv` | Citizen Applications, Verifications & Risk | 14,432 × 30 | 0 | 0 (0.00%) | Verified |

---

## STEP 1 — Dataset Inventory

### 1. Dataset A: Indian Government Schemes (`updated_data.csv`)
* **Filename:** `updated_data.csv`
* **File Type:** CSV (Comma-Separated Values, UTF-8 encoded text with INR ₹ symbols)
* **Number of Rows:** 3,400
* **Number of Columns:** 11
* **Duplicate Rows:** 3 exact duplicate rows identified.
* **Column Names & Data Types:**
  1. `scheme_name` (`object` / `string`) — Name of the government welfare scheme.
  2. `slug` (`object` / `string`) — URL-friendly slug identifier (e.g., `ira-wrflsncs`, `ctms`).
  3. `details` (`object` / `string`) — Descriptive text outlining objectives, sponsoring department, and mandate.
  4. `benefits` (`object` / `string`) — Monetary amounts (subsidies, pensions, loan coverage) and non-monetary benefits.
  5. `eligibility` (`object` / `string`) — Unstructured narrative eligibility criteria (age, income caps, domicile, community, landholding).
  6. `application` (`object` / `string`) — Application procedure instructions (online portals, offline offices).
  7. `documents` (`object` / `string`) — List of mandatory KYC and supporting documents.
  8. `level` (`object` / `string`) — Administrative tier: `State` (2,859 schemes) or `Central` (541 schemes).
  9. `schemeCategory` (`object` / `string`) — Functional domain classification (e.g., Social welfare, Education, Agriculture).
  10. `Unnamed: 9` (`float64`) — Completely empty artifact column (3,400 nulls, 100% missing).
  11. `tags` (`object` / `string`) — Keyword tags for search and categorization (29 nulls).
* **Missing Values:**
  * `Unnamed: 9`: 3,400 (100.0%)
  * `tags`: 29 (0.85%)
  * `documents`: 11 (0.32%)
  * `application`: 2 (0.06%)
  * All other 7 columns: 0 missing values.
* **Unique Values in Categorical Columns:**
  * `level`: 2 unique values (`State`: 2,859, `Central`: 541).
  * `schemeCategory`: 52 unique combined category strings. Top 5:
    * `Social welfare & Empowerment` (641)
    * `Education & Learning` (558)
    * `Agriculture,Rural & Environment` (386)
    * `Business & Entrepreneurship` (332)
    * `Social welfare & Empowerment, Women and Child` (149)
  * `scheme_name`: 3,397 unique names across 3,400 rows (3 duplicates).
  * `slug`: 3,397 unique slugs.
* **Numerical Columns:** None (all text/narrative except the empty float column `Unnamed: 9`).
* **Date Columns:** None (no creation or revision timestamps).
* **State-Related Columns:** Indirectly contained within `details`, `eligibility`, or `scheme_name` for state-level schemes (e.g., "Puducherry", "Karnataka", "Chhattisgarh"), but no dedicated structured `state_name` column.
* **District-Related Columns:** None.
* **Scheme-Related Columns:** `scheme_name`, `slug`, `schemeCategory`, `level`, `tags`.
* **Income-Related Columns:** Embedded as unstructured text inside `eligibility` (1,608 schemes / 47.3% mention income thresholds, BPL status, non-taxpayer status, or annual caps).
* **Application-Related Columns:** `application`, `documents`.
* **Verification-Related Columns:** None.

---

### 2. Dataset B: MGNREGA District Performance (`NREGA (1).csv`)
* **Filename:** `NREGA (1).csv`
* **File Type:** CSV
* **Number of Rows:** 740
* **Number of Columns:** 30
* **Duplicate Rows:** 0
* **Missing Values:** 0 across all columns (100% complete administrative data).
* **Column Names & Data Types:**
  1. `state_name` (`object`): 34 States and Union Territories.
  2. `district_name` (`object`): 708 distinct administrative districts.
  3. `Total No. of JobCards issued` (`int64`): Cumulative job cards issued (range: 0 to 2,423,710).
  4. `Total No. of Workers` (`int64`): Registered workers (range: 0 to 4,213,293).
  5. `Total No. of Active Job Cards` (`int64`): Active job cards currently valid.
  6. `Total No. of Active Workers` (`int64`): Active worker pool.
  7. `SC workers against active workers` (`int64`): Scheduled Caste active workers.
  8. `ST workers against active workers` (`int64`): Scheduled Tribe active workers.
  9. `Approved Labour Budget` (`int64`): Budgeted person-days allocated by Ministry.
  10. `Persondays of Central Liability so far` (`int64`): Actual person-days generated against central liability.
  11. `SC persondays` (`int64`): Person-days generated for SC beneficiaries.
  12. `ST persondays` (`int64`): Person-days generated for ST beneficiaries.
  13. `Women Persondays` (`int64`): Person-days generated for women workers.
  14. `Average days of employment provided per Household` (`float64`): Range: 0.0 to 92.21 days (national ceiling target is 100 days).
  15. `Average Wage rate per day per person(Rs.)` (`float64`): Daily wage rate in INR (range: ₹0.0 to ₹356.34).
  16. `Total No of HHs completed 100 Days of Wage Employment` (`int64`): Households achieving maximum statutory entitlement.
  17. `Total Households Worked` (`int64`): Cumulative households engaged in public works.
  18. `Total Individuals Worked` (`int64`): Total distinct persons employed.
  19. `Differently abled persons worked` (`int64`): PwD inclusion count.
  20. `Number of GPs with NIL exp` (`int64`): Inactive Gram Panchayats with zero expenditure.
  21. `Total No. of Works Takenup (New+Spill Over)` (`int64`): Work projects started or carried forward.
  22. `Number of Ongoing Works` (`int64`): Currently active civil/water works.
  23. `Number of Completed Works` (`int64`): Fully finished public works projects.
  24. `% of NRM Expenditure(Public + Individual)` (`float64`): Natural Resource Management spending percentage.
  25. `% of Category B Works` (`float64`): Individual livelihood works for vulnerable households.
  26. `% of Expenditure on Agriculture & Agriculture Allied Works` (`float64`): Rural agricultural resilience spending percentage.
  27. `Total Exp(Rs. in Lakhs.)` (`float64`): Aggregate expenditure in Lakhs INR (range: 0.0 to 142,670.36 Lakhs).
  28. `Wages(Rs. In Lakhs)` (`float64`): Direct wage disbursal in Lakhs INR.
  29. `Material and skilled Wages(Rs. In Lakhs)` (`float64`): Material and skilled labor expenditure.
  30. `Total Adm Expenditure (Rs. in Lakhs.)` (`float64`): Administrative expenditure in Lakhs INR.
* **Unique Values in Categorical Columns:**
  * `state_name`: 34 unique administrative territories.
  * `district_name`: 708 unique districts.
* **Numerical Columns (28 columns):** 18 integer columns and 10 float columns (detailed above).
* **Date Columns:** None directly in the table (administrative cross-sectional snapshot representing a single financial year).
* **State-Related Columns:** `state_name`.
* **District-Related Columns:** `district_name`.
* **Scheme-Related Columns:** All performance metrics evaluate the MGNREGA scheme.
* **Income-Related Columns:** `Average Wage rate per day per person(Rs.)`, `Wages(Rs. In Lakhs)`, `Total Exp(Rs. in Lakhs.)`.
* **Application-Related Columns:** `Total No. of JobCards issued`, `Total No. of Active Job Cards`.
* **Verification-Related Columns:** `Number of GPs with NIL exp` (operational anomaly indicator).

---

### 3. Dataset C: Census 2011 & Socioeconomic Intelligence (`india-districts-census-2011.csv`)
* **Filename:** `archive (1)/india-districts-census-2011.csv`
* **File Type:** CSV
* **Number of Rows:** 640
* **Number of Columns:** 118
* **Duplicate Rows:** 0
* **Missing Values:** 0 across all 118 columns.
* **Column Names & Data Types:**
  * `District code` (`int64`), `State Name` (`object`), `District name` (`object`).
  * Demographic indicators (115 columns, all `int64`): `Population`, `Male`, `Female`, `Literate`, `Male_Literate`, `Female_Literate`, `SC`, `Male_SC`, `Female_SC`, `ST`, `Male_ST`, `Female_ST`, `Workers`, `Male_Workers`, `Female_Workers`, `Main_Workers`, `Marginal_Workers`, `Non_Workers`, `Cultivator_Workers`, `Agricultural_Workers`, `Household_Workers`, `Other_Workers`, Religious groups (Hindus, Muslims, Christians, Sikhs, Buddhists, Jains), Age brackets (`Age_Group_0_29`, `Age_Group_30_49`, `Age_Group_50`), and educational attainment levels (`Secondary_Education`, `Higher_Education`, `Graduate_Education`).
* **Unique Values in Categorical Columns:**
  * `State Name`: 35 unique states/UTs.
  * `District name`: 640 unique districts.
* **Numerical Columns (116 columns):** `District code` and 115 demographic metrics.
* **Date Columns:** Census baseline year is fixed (2011).
* **State-Related Columns:** `State Name`.
* **District-Related Columns:** `District code`, `District name`.
* **Scheme-Related Columns:** None directly (serves as regional denominator for scheme coverage).
* **Income-Related Columns:** Worker categorization acting as economic proxies (`Workers`, `Marginal_Workers`, `Agricultural_Workers`, `Cultivator_Workers`, `Non_Workers`).
* **Application-Related Columns:** None.
* **Verification-Related Columns:** None.

---

### 4. Dataset D: Applications, Verifications & Risk Intelligence (`XBI_Gov_Applications_Fraud.csv`)
* **Filename:** `XBI_Gov_Applications_Fraud.csv` *(Note: Corresponds to expected `xbi_gov_application_verification.csv`)*
* **File Type:** CSV
* **Number of Rows:** 14,432
* **Number of Columns:** 30
* **Duplicate Rows:** 0
* **Missing Values:** 0 across all 30 columns (100% complete).
* **Column Names & Data Types:**
  1. `Application_ID` (`object`): Unique application identifier (`APP000001` to `APP014432`).
  2. `Applicant_ID` (`object`): Unique applicant identifier (`CIT000001` to `CIT014432`).
  3. `Scheme_ID` (`object`): Standardized scheme code (`SCH001` to `SCH010`).
  4. `Scheme_Name` (`object`): Exact scheme name (10 schemes).
  5. `State` (`object`): Citizen state of residence (10 states).
  6. `District` (`object`): Citizen district of residence (50 districts).
  7. `Age` (`int64`): Applicant age (range: 18 to 75 years; mean: 46.65, median: 47).
  8. `Gender` (`object`): Gender identification (`Male`: 7,287, `Female`: 6,864, `Other`: 281).
  9. `Declared_Income` (`float64`): Self-reported annual income in INR (range: ₹30,006 to ₹399,996; mean: ₹215,281.46).
  10. `Verified_Income` (`float64`): Official tax/bank verified income in INR (range: ₹28,591 to ₹1,905,901; mean: ₹245,544.32).
  11. `Employment_Status` (`object`): Citizen employment category (Farmer: 3,162, Daily Wage: 2,933, Unemployed: 2,143, Self-Employed: 2,117, Salaried: 1,938, Student: 1,129, Homemaker: 1,010).
  12. `Application_Date` (`object` / `date`): ISO date formatted string (`YYYY-MM-DD`, range: `2025-01-01` to `2026-12-07`).
  13. `Previous_Applications` (`int64`): Historical count of submitted applications (range: 0 to 5; mean: 1.10).
  14. `Previous_Benefits` (`int64`): Historical count of sanctioned schemes (range: 0 to 4; mean: 0.50).
  15. `Benefit_Amount` (`float64`): Monetary value of requested/sanctioned scheme benefit (range: ₹1,000 to ₹4,000,000).
  16. `Document_Verified` (`int64`): Binary flag (1 = Verified, 0 = Unverified/Failed).
  17. `Identity_Verified` (`int64`): Binary flag (1 = KYC Matched, 0 = KYC Unmatched).
  18. `Income_Verified` (`int64`): Binary flag (1 = Income Validated, 0 = Discrepancy Found).
  19. `Bank_Verified` (`int64`): Binary flag (1 = Account Validated, 0 = Bank Verification Failed).
  20. `Duplicate_Application` (`int64`): Binary risk indicator (1 = Duplicate Application Detected, 0 = Unique).
  21. `Document_Mismatch` (`int64`): Binary risk indicator (1 = Discrepancy between documents, 0 = Consistent).
  22. `Identity_Mismatch` (`int64`): Binary risk indicator (1 = Aadhaar/Name mismatch, 0 = Consistent).
  23. `Bank_Account_Shared` (`int64`): Binary risk indicator (1 = Bank account linked to multiple citizen IDs, 0 = Unique).
  24. `Address_Shared` (`int64`): Binary risk indicator (1 = High density of applicants at single address, 0 = Normal).
  25. `Transaction_Anomaly` (`int64`): Binary risk indicator (1 = Suspicious transaction pattern, 0 = Normal).
  26. `Eligibility_Mismatch` (`int64`): Binary risk indicator (1 = Fails statutory criteria, 0 = Meets criteria).
  27. `Bank_Account_ID` (`object`): Masked bank account identifier (`ACC000001` to `ACC013735`).
  28. `Address_ID` (`object`): Masked address identifier (`ADDR000001` to `ADDR013728`).
  29. `Fraud_Risk_Score` (`float64`): Continuous calculated risk indicator score (range: 0.0 to 100.0; mean: 11.92, median: 4.15).
  30. `Fraud_Label` (`int64`): Binary target label for authority review (0 = Normal/Valid: 10,140 [70.26%], 1 = Authority Review Required / Anomaly Detected: 4,292 [29.74%]).
* **Unique Values in Categorical Columns:**
  * `State`: 10 unique states (Andhra Pradesh, Bihar, Karnataka, Madhya Pradesh, Maharashtra, Odisha, Rajasthan, Tamil Nadu, Uttar Pradesh, West Bengal).
  * `District`: 50 unique districts (exactly 5 per state).
  * `Scheme_ID`: 10 unique IDs (`SCH001` to `SCH010`).
  * `Scheme_Name`: 10 unique names.
  * `Employment_Status`: 7 unique categories.
  * `Gender`: 3 unique categories (Male, Female, Other).
* **Numerical Columns (19 columns):**
  * Continuous / Float: `Declared_Income`, `Verified_Income`, `Benefit_Amount`, `Fraud_Risk_Score`.
  * Discrete / Integer: `Age`, `Previous_Applications`, `Previous_Benefits`.
  * Binary Flags (0/1): `Document_Verified`, `Identity_Verified`, `Income_Verified`, `Bank_Verified`, `Duplicate_Application`, `Document_Mismatch`, `Identity_Mismatch`, `Bank_Account_Shared`, `Address_Shared`, `Transaction_Anomaly`, `Eligibility_Mismatch`, `Fraud_Label`.
* **Date Columns:** `Application_Date` (daily granularity, Jan 2025 to Dec 2026).
* **State-Related Columns:** `State`.
* **District-Related Columns:** `District`.
* **Scheme-Related Columns:** `Scheme_ID`, `Scheme_Name`, `Benefit_Amount`.
* **Income-Related Columns:** `Declared_Income`, `Verified_Income`, `Income_Verified`.
* **Application-Related Columns:** `Application_ID`, `Applicant_ID`, `Application_Date`, `Previous_Applications`, `Previous_Benefits`, `Benefit_Amount`.
* **Verification-Related Columns:** `Document_Verified`, `Identity_Verified`, `Income_Verified`, `Bank_Verified`, `Duplicate_Application`, `Document_Mismatch`, `Identity_Mismatch`, `Bank_Account_Shared`, `Address_Shared`, `Transaction_Anomaly`, `Eligibility_Mismatch`, `Bank_Account_ID`, `Address_ID`, `Fraud_Risk_Score`, `Fraud_Label`.

---

## STEP 2 — Purpose and Capability Analysis

### Dataset A — Indian Government Schemes (`updated_data.csv`)
* **Content Identified:**
  * *Scheme Name:* 3,397 distinct schemes spanning Central and State welfare programs.
  * *Scheme ID:* Slugs present (`slug`), but no standard numeric/alphanumeric code matching `SCH001`–`SCH010`.
  * *Category:* 52 category strings (Social Welfare, Education, Agriculture, Health, Housing, etc.).
  * *Target Beneficiaries:* Specified in text (students, farmers, artisans, widows, destitute elderly, construction workers).
  * *Age / Gender / Income / Occupation Criteria:* Rich natural language criteria within `eligibility` (e.g., "age group of 18-60 years", "annual income must be less than ₹2,00,000/-", "registered construction worker").
  * *State / Region:* Central schemes (541) apply nationally; State schemes (2,859) mention specific state mandates in text or tags.
  * *Benefits & Documents:* Detailed monetary breakdowns (lump-sum subsidies, DBT transfers) and document lists (Aadhaar, income certificate, caste certificate, land deed).
* **Analytical Feasibility:**
  * **Scheme Recommendation:** Highly Feasible. NLP feature extraction (TF-IDF, embedding models) and rule parsing on age, income, and occupation enable semantic and content-based recommendation.
  * **Eligibility Matching:** Feasible via Rule-Based / NLP Entity Extraction. By structuring criteria (min/max age, max income, eligible occupations), citizen profiles can be programmatically matched against rules.
  * **Scheme Classification:** Highly Feasible. Supervised classification can map scheme text into standardized domain taxonomies.
  * **Scheme Analytics:** Feasible. Breakdown of benefits, state-wise scheme volume, and targeted vulnerable demographics.

### Dataset B — MGNREGA (`NREGA (1).csv`)
* **Content Identified:**
  * *Regional Granularity:* 708 districts across 34 States/UTs.
  * *Workers & Households:* Complete counts of registered vs. active workers, total households employed, and households completing 100 days.
  * *Social & Gender Inclusion:* Scheduled Caste (`SC persondays`), Scheduled Tribe (`ST persondays`), and Women participation (`Women Persondays`).
  * *Wages & Expenditure:* Daily wage rates (Rs.), wage expenditure (Lakhs), material costs, and administrative spend.
  * *Public Works:* Ongoing vs. completed works, NRM expenditure %, agriculture-allied works %.
  * *Implementation Gaps:* Gram Panchayats reporting NIL expenditure (`Number of GPs with NIL exp`).
* **Government Intelligence Capabilities:**
  * **Rural Distress & Demand Index:** High demand for MGNREGA days combined with low agricultural expenditure identifies districts facing agrarian stress.
  * **Gender & Inclusion Equity Benchmarking:** Computing % Women Persondays and % SC/ST participation across districts highlights regional disparities.
  * **Operational Efficiency & Leakage Vulnerability:** Identifying districts with high administrative overhead, high NIL-expenditure Gram Panchayats, or extreme wage-delay indicators.
  * **Work Completion Rate Analysis:** Ratio of `Number of Completed Works` to `Total No. of Works Takenup` evaluates administrative execution speed.

### Dataset C — India Census & Socioeconomic Data (`india-districts-census-2011.csv`)
* **Content Identified:**
  * Complete district-level breakdown of population, gender ratio, literacy rate, SC/ST demographic shares, and workforce composition (Main, Marginal, Cultivators, Agricultural Laborers, Non-Workers).
  * Supplementary datasets provide household asset indicators (drinking water, electricity, latrines) and elementary educational density.
* **Regional Intelligence Capabilities:**
  * **Socioeconomic Vulnerability Index (SEVI):** Combining literacy deficit, high marginal worker ratio, high SC/ST proportion, and low asset ownership to rank district vulnerability.
  * **Scheme Penetration & Saturation Estimation:** Comparing census target populations (e.g., total agricultural laborers) against administrative scheme beneficiaries (e.g., PM-KISAN or MGNREGA participants) to identify underserved districts.

### Dataset D — Applications, Verifications & Risk Intelligence (`XBI_Gov_Applications_Fraud.csv`)
* **Content Identified:**
  * Complete lifecycle data for 14,432 welfare applications across 10 major national schemes and 50 districts in 10 states.
  * Explicit multi-stage verification flags (Document, Identity, Income, Bank) and seven distinct integrity indicators (duplicate filing, shared bank accounts, address clusters, transaction anomalies, eligibility mismatches).
  * Continuous risk score (`Fraud_Risk_Score`) and ground-truth decision label (`Fraud_Label`).
* **Responsible Terminology Alignment:**
  * Per strict governance guidelines, individual applicants are never categorized as "fraudulent". Labels and predictions represent **Verification Anomalies**, **Risk Indicators**, **Suspicious Patterns**, and flags for **Authority Review Required**.
* **Analysis & ML Capabilities:**
  * **Predictive Risk Classification:** Supervised binary classification (Logistic Regression, Random Forest, XGBoost) to predict probability of anomaly requiring manual review.
  * **Risk Score Calibration & Explainability:** Regression or Tree-based models coupled with SHAP (SHapley Additive exPlanations) to explain *why* an application was flagged (e.g., income discrepancy + shared bank account).
  * **Network / Graph Anomaly Detection:** Detecting syndicated claim rings using shared attributes (`Bank_Account_ID`, `Address_ID`).
  * **Income Discrepancy Modeling:** Detecting systematic under-reporting of income (`Verified_Income` vs. `Declared_Income`).

---

## STEP 3 — Cross-Dataset Connectivity & Key Relationships

### Direct and Indirect Relationships

```
+-------------------------------------------------------------+
|                      DATASET A                              |
|               (updated_data.csv)                            |
|             Indian Government Schemes                       |
|           3,400 schemes (Central & State)                   |
+-------------------------------------------------------------+
                               |
            [Semantic / Textual Mapping on Scheme_Name]
            [Requires Scheme Name Normalization Dictionary]
                               v
+-------------------------------------------------------------+
|                      DATASET D                              |
|           (XBI_Gov_Applications_Fraud.csv)                  |
|          14,432 Applications across 10 Schemes              |
|              50 Districts across 10 States                  |
+-------------------------------------------------------------+
               |                               |
  [State + District Name Match]   [State + District Name Match]
  [Requires District Mapping]     [Requires District Mapping]
               v                               v
+-----------------------------+ +-----------------------------+
|         DATASET B           | |         DATASET C           |
|      (NREGA (1).csv)        | |  (india-districts-census)   |
|   740 District Records      | |    640 District Records     |
|   State: state_name         | |    State: State Name        |
|   District: district_name   | |    District: District name  |
+-----------------------------+ +-----------------------------+
```

### Join Key Audit & Inconsistencies

1. **State-Level Connectivity:**
   * `Dataset D` (10 States) $\rightarrow$ `Dataset B` (34 States): **100% Match (10/10)** when strings are normalized to uppercase.
   * `Dataset D` (10 States) $\rightarrow$ `Dataset C` (35 States): **9/10 Match directly**. State `ODISHA` is recorded as `ORISSA` in the 2011 Census. A simple 1-line alias mapping (`ORISSA` $\leftrightarrow$ `ODISHA`) resolves 100% of state joins.

2. **District-Level Connectivity:**
   * `Dataset D` contains 50 districts (5 per state).
   * Exact string match without aliasing:
     * `Dataset D` $\rightarrow$ `Dataset B` (NREGA): **36 / 50 matched directly (72%)**.
     * `Dataset D` $\rightarrow$ `Dataset C` (Census 2011): **34 / 50 matched directly (68%)**.
   * **Root Causes for District Naming Mismatches:**
     * *Spelling / Historical Name Changes:* `Belagavi` (Census: `Belgaum`), `Bengaluru` (Census: `Bangalore`), `Mysuru` (Census: `Mysore`), `Howrah` (Census: `Haora`), `Visakhapatnam` (NREGA: `VISAKHAPATANAM`), `Trichy` (Census/NREGA: `TIRUCHIRAPPALLI`).
     * *Administrative Splits / Urban Composition:* `Kanpur` in Dataset D corresponds to two administrative districts: `Kanpur Nagar` (Urban) and `Kanpur Dehat` (Rural).
     * *Urban Jurisdiction Exclusions in NREGA:* `Mumbai` and `Kolkata` are 100% municipal urban districts with zero rural population; therefore, they do not participate in MGNREGA and are legitimately absent from `NREGA (1).csv`.
     * *District Reorganization:* `Tirupati` and `Vijayawada` were municipal/taluk centers in 2011 (carved into separate districts in 2022 from Chittoor and Krishna districts).
   * **Resolution Requirement:** A lightweight mapping dictionary (`district_mapping_lookup`) resolves all 50 districts into their Census and MGNREGA parent units.

3. **Scheme-Level Connectivity:**
   * `Dataset D` contains 10 standardized scheme names (`Scheme_Name`) and codes (`SCH001`–`SCH010`).
   * `Dataset A` contains 3,400 raw scheme records.
   * All 10 schemes in Dataset D exist within the broader policy scope of Dataset A, but Dataset A uses official long-form titles (e.g., `Pradhan Mantri Awaas Yojana - Gramin` vs. `PMAY-Gramin`, `Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana` vs. `PM-JAY (Ayushman Bharat)`, `Pradhan Mantri Ujjwala Yojana` vs. `Ujjwala Yojana`).
   * **Resolution Requirement:** A 10-row bridging table (`scheme_catalog_crosswalk`) links `Scheme_ID` to the matching catalog record in `updated_data.csv`.

---

## STEP 4 — Income Data Analysis

### Income Data Distribution in Datasets

| Dataset | Field Name | Type | Coverage | Range (INR) | Mean (INR) | Median (INR) |
|---|---|---|---|---|---|---|
| **Dataset D** | `Declared_Income` | Continuous | 14,432 / 14,432 (100%) | ₹30,006 – ₹399,996 | ₹215,281 | ₹216,375 |
| **Dataset D** | `Verified_Income` | Continuous | 14,432 / 14,432 (100%) | ₹28,591 – ₹1,905,901 | ₹245,544 | ₹225,767 |
| **Dataset D** | `Income_Verified` | Binary Flag | 14,432 / 14,432 (100%) | 0 or 1 | 94.3% verified | 1.0 |
| **Dataset B** | `Average Wage rate per day per person(Rs.)` | Continuous | 740 / 740 (100%) | ₹0.0 – ₹356.34 | ₹210.42 | ₹206.00 |
| **Dataset A** | Narrative Eligibility | Text | 1,608 / 3,400 (47.3%) | Unstructured text | N/A | N/A |

### Key Income Findings
1. **The Income Discrepancy Signal:**
   * For non-anomalous applications (`Fraud_Label = 0`), the difference between verified and declared income is negligible (Mean difference = +₹72.90).
   * For applications flagged for authority review (`Fraud_Label = 1`), there is a massive positive divergence: verified income exceeds declared income by an average of **+₹101,587.71** (peaking at ₹1,512,554.00).
   * This indicates that under-reporting income to artificially qualify for low-income welfare programs is the primary economic anomaly mechanism.
2. **Income Eligibility Ceilings in Welfare Catalog:**
   * 47.3% of schemes in `updated_data.csv` impose explicit income caps (e.g., "annual family income must not exceed ₹1,50,000/-" or "below poverty line").
   * When an applicant's `Verified_Income` exceeds the statutory scheme ceiling, an `Eligibility_Mismatch` (1) condition occurs.

### Planned Utilization of Income Data
1. **Eligibility Filtering:** Comparing applicant income directly against parsed scheme income caps.
2. **Scheme Recommendation Ranking:** Prioritizing high-subsidy schemes for lower-income applicants and credit/training schemes for higher-income brackets.
3. **Automated Income Verification Engine:** Flagging absolute discrepancies ($|\text{Verified} - \text{Declared}| > \theta$) and percentage under-declarations.
4. **Economic Risk Scoring:** Integrating income divergence into a continuous risk indicator score.
5. **Government Intelligence Analytics:** Regional income mapping by district, assessing wage levels against MGNREGA statutory daily wage rates.

---

## STEP 5 — Data Quality & Integrity Report

### Dataset A: Government Schemes (`updated_data.csv`)
* **Good Data:** Comprehensive textual coverage of 3,400 schemes across 52 categories and Central/State levels; rich narrative rules for eligibility, benefits, and documents.
* **Problems:** Column `Unnamed: 9` is 100% empty (3,400 nulls); 3 duplicate rows; lack of structured numeric income thresholds or standardized scheme codes.
* **Limitations:** Eligibility rules are trapped in unstructured natural language, requiring NLP or regular expression parsing to become machine-evaluable.
* **Opportunities:** NLP rule extraction, text classification, semantic search, and citizen-to-scheme recommendation.

### Dataset B: MGNREGA (`NREGA (1).csv`)
* **Good Data:** 100% complete; zero null values; zero duplicates; 30 detailed administrative metrics across 708 districts in 34 States/UTs.
* **Problems:** Lacks time-series timestamps (represents a single reporting cross-section); contains administrative state/district spelling conventions (`VISAKHAPATANAM`, `CHENGALPATTU`).
* **Limitations:** Excludes 100% urban municipal districts (e.g., Mumbai, Kolkata) by statutory design.
* **Opportunities:** Regional distress indexing, women participation equity analysis, public works efficiency scoring, and district clustering.

### Dataset C: Census 2011 (`india-districts-census-2011.csv`)
* **Good Data:** 100% complete across 640 districts and 118 demographic variables; zero missing cells; zero duplicates.
* **Problems:** Static 2011 historical baseline (pre-dates newer districts created post-2014, such as in Andhra Pradesh/Telangana); historical state name `ORISSA`.
* **Limitations:** Cannot measure real-time 2026 demographic movements.
* **Opportunities:** Socioeconomic Vulnerability Index (SEVI), baseline target population denominators for scheme penetration analysis.

### Dataset D: Application & Verification (`XBI_Gov_Applications_Fraud.csv`)
* **Good Data:** Pristine administrative dataset of 14,432 records; zero missing values; zero duplicates; balanced distributions across age, gender, 10 states, and 10 major national schemes; realistic continuous risk scores and multi-factor integrity flags.
* **Problems:** Covers 10 prominent schemes (rather than all 3,400 catalog schemes); district scope is focused on 5 representative districts per state (50 districts total).
* **Limitations:** Fixed set of synthetic administrative scenarios.
* **Opportunities:** High-precision supervised risk classification, multi-factor anomaly explainability (SHAP), network anomaly detection on shared accounts/addresses, and risk triage decision support.

---

## STEP 6 — Potential Member 2 Data Science & Government Intelligence Modules

As Member 2, you have a rich set of high-impact opportunities across both **Government Intelligence (Macro/Regional)** and **Data Science / ML (Micro/Operational)**. Below is a structured menu of candidate modules for future selection:

### Category 1: Government Intelligence & Macro Analytics

| Module ID | Module Name | Primary Dataset(s) | Input Columns | Output / Deliverable | Methodology / Algorithm | Difficulty | Project Value |
|---|---|---|---|---|---|---|---|
| **GI-01** | **District Socioeconomic Distress & Vulnerability Index (SEVI)** | Census 2011, MGNREGA | Literacy, Marginal Workers, SC/ST %, NREGA Avg Days, Completed Works % | Composite district distress score (0–100) and vulnerability ranking | Min-Max Normalization, Principal Component Analysis (PCA) / Weighted Composite Index | Low–Medium | Very High (Identifies priority intervention districts) |
| **GI-02** | **MGNREGA Rural Inclusion & Gender Equity Benchmark** | NREGA (1).csv | Women Persondays, SC/ST Persondays, Total Workers, Total Exp | Regional inclusion scores, state equity ranking, parity gap ratios | Descriptive statistical benchmarking, Gini coefficient / Disparity ratios | Low | High (Demonstrates inclusive governance analytics) |
| **GI-03** | **Scheme Coverage & Welfare Penetration Deficit Analysis** | Census 2011, Applications | District Population, Agricultural Workers, Scheme Applications, Benefit Amounts | District-level scheme penetration rate, estimated underserved population | Ratio analysis, Demographic denominator mapping | Medium | Very High (Bridges population demand with application supply) |
| **GI-04** | **District Policy Clustering & Archetype Profiling** | Census 2011, MGNREGA | Workforce ratios, Literacy, Public Works expenditure, Agricultural share | Distinct district clusters (e.g., "Agrarian Distress", "Urbanizing Industrial", "Under-resourced Tribal") | Unsupervised K-Means / Hierarchical Clustering (t-SNE / PCA visualization) | Medium | High (Enables customized regional policy packages) |

### Category 2: Machine Learning & Operational Intelligence

| Module ID | Module Name | Primary Dataset(s) | Input Columns | Output / Deliverable | Methodology / Algorithm | Difficulty | Project Value |
|---|---|---|---|---|---|---|---|
| **DS-01** | **Application Verification Anomaly Detection & Triage Classifier** | Applications CSV | Income difference, Verification flags (Doc, Identity, Bank), Anomaly indicators, Benefit amount, Age | Probability of anomaly requiring review (0.0 to 1.0), Risk Tier (Low/Medium/High) | Supervised Binary Classification: Random Forest / XGBoost / LightGBM | Medium | Critical Core (Automates application risk queue) |
| **DS-02** | **Explainable Risk Intelligence & Audit Feature Attribution** | Applications CSV | Verification flags, Income divergence, Shared identifiers, Historical benefits | Top risk drivers per application (e.g., "+35% risk due to Income discrepancy + Shared Bank Account") | SHAP (SHapley Additive exPlanations) or TreeExplainer | Medium | Very High (Essential for transparent, non-biased government decisions) |
| **DS-03** | **Syndicate & Network Anomaly Detection (Entity Clustering)** | Applications CSV | `Bank_Account_ID`, `Address_ID`, `Applicant_ID`, `Application_Date` | Clusters of suspicious shared identity/account rings flagged for inspection | NetworkX Graph Analysis / Degree Centrality / Connected Components / DBSCAN | Medium–High | High (Exposes coordinated fraudulent rings) |
| **DS-04** | **Intelligent Citizen-Scheme Eligibility & Recommendation Engine** | Schemes Catalog, Applications | Citizen Profile (Age, Income, Gender, Occupation, State), Scheme text (Eligibility, Category) | Top-5 recommended eligible schemes with match confidence score | Content-Based Filtering / Cosine Similarity (TF-IDF or Sentence-BERT) + Hard Rule Filters | Medium | Very High (Direct citizen value proposition) |
| **DS-05** | **Scheme Policy Text Categorizer & Information Extractor** | Schemes Catalog | `scheme_name`, `details`, `eligibility` | Automated scheme category tags and structured rule extraction (min_age, max_income) | Multi-class NLP classification (Linear SVM / DistilBERT) + Regex Entity Extraction | Medium–High | High (Transforms unstructured text to queryable data) |

*Note: Member 2 will review this catalog and explicitly choose the preferred combination of modules before any implementation begins.*

---

## STEP 7 — Recommended Next Step for Member 2

1. **Review and Selection:** Review this audit and the accompanying `DATASET_RELATIONSHIPS.md`. Select 2 to 3 complementary modules (e.g., one Government Intelligence module like `GI-01` or `GI-03`, and one Data Science module like `DS-01` + `DS-02`).
2. **Do Not Code Yet:** Await team alignment on the exact API contracts and data exchange points before beginning model training or feature engineering pipelines.
