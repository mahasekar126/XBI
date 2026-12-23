# XBI-Gov: Comprehensive Data Quality & Standardization Report (Step 2)
**Role:** Member 2 — Data Science / Government Intelligence / Dataset Analysis  
**Date:** September 2026  
**Status:** Step 2 (Data Cleaning & Standardization) Completed

---

## 1. Executive Summary & Validation Comparison

In accordance with strict project guidelines, all raw source datasets in `d:\BI\dataset/` and `d:\BI\data\raw/` were preserved completely untouched. Standardized, machine-readable datasets were produced and saved under `d:\BI\data\processed/`. No predictive modeling, dataset merging, or frontend/API logic was executed.

### Validation Comparison: Before vs. After Cleaning

| Dataset | Raw Source File | Processed Clean File | Original Rows | Clean Rows | Original Cols | Clean Cols | Missing Before | Missing After | Duplicates Before | Duplicates After |
|---|---|---|---|---|---|---|---|---|---|---|
| **Government Schemes** | `updated_data.csv` | `government_schemes_clean.csv` | **3,400** | **3,397** | 11 | 10 | 3,442 | 42 | 3 | 0 |
| **MGNREGA** | `NREGA (1).csv` | `mgnrega_clean.csv` | **740** | **740** | 30 | 30 | 0 | 0 | 0 | 0 |
| **District Census 2011** | `india-districts-census-2011.csv`| `census_clean.csv` | **640** | **640** | 118 | 118 | 0 | 0 | 0 | 0 |
| **Application & Verification** | `XBI_Gov_Applications_Fraud.csv`| `application_verification_clean.csv`| **14,432** | **14,432** | 30 | 30 | 0 | 0 | 0 | 0 |

---

## 2. Dataset-by-Dataset Audit & Cleaning Record

### A. Indian Government Schemes (`government_schemes_clean.csv`)
* **Source:** `d:\BI\data\raw\updated_data.csv` $\rightarrow$ **Destination:** `d:\BI\data\processed\government_schemes_clean.csv`
* **Before Cleaning:**
  * Shape: 3,400 rows × 11 columns
  * Missing Values: 3,442 cells (3,400 in `Unnamed: 9`, 29 in `tags`, 11 in `documents`, 2 in `application`)
  * Duplicates: 3 exact duplicate rows (indices 899, 900, 3271)
* **Cleaning Actions Performed:**
  1. *Dropped Completely Empty Column:* `Unnamed: 9` was 100% null (3,400 missing cells). Dropped entirely.
  2. *Deduplication:* 3 redundant identical copies of existing schemes were removed:
     * "Establishment of Goat Unit (10 +1)" (occurred 3 times; 2 redundant rows dropped).
     * "Valmiki Chhatravritti Yojana" (occurred 2 times; 1 redundant row dropped).
     * Yields 3,397 unique welfare schemes.
  3. *Missing Representation Standardization:* Blank strings, literal `"nan"`, `"None"`, `"NA"` were standardized to `np.nan`. Remaining missing values (42 cells) are preserved as authentic structural nulls (e.g. schemes without separate tags or documents).
  4. *Column Standardization:* Renamed all 10 remaining columns to snake_case (`scheme_name`, `slug`, `details`, `benefits`, `eligibility`, `application`, `documents`, `level`, `scheme_category`, `tags`).
  5. *Categorical & Text Standardization:* `level` was normalized to Title Case (`State`, `Central`). Free-text columns (`details`, `benefits`, `eligibility`) were whitespace-trimmed while preserving legal formatting and INR symbols (`₹`).
* **Issues Found:**
  * Free-text eligibility criteria contain non-standardized age, caste, and income thresholds requiring future NLP/regex parsing.
* **Issues NOT Automatically Fixed (For Review):**
  * Several state schemes have identical names across different states (e.g., "Old Age Pension Scheme"). These are distinct policy initiatives and were intentionally preserved.

---

### B. MGNREGA District Administrative Data (`mgnrega_clean.csv`)
* **Source:** `d:\BI\data\raw\NREGA (1).csv` $\rightarrow$ **Destination:** `d:\BI\data\processed\mgnrega_clean.csv`
* **Before Cleaning:**
  * Shape: 740 rows × 30 columns
  * Missing Values: 0 (100% complete)
  * Duplicates: 0
  * Naming: All uppercase column names with spaces, units, and parentheses; all state and district text in UPPERCASE.
* **Cleaning Actions Performed:**
  1. *Column Name Standardization:* Transformed 30 columns to descriptive, unambiguous `snake_case` (e.g., `Total No. of JobCards issued` $\rightarrow$ `total_job_cards_issued`, `Average Wage rate per day per person(Rs.)` $\rightarrow$ `avg_wage_rate_per_day_inr`, `% of NRM Expenditure(Public + Individual)` $\rightarrow$ `pct_nrm_expenditure`, `Total Exp(Rs. in Lakhs.)` $\rightarrow$ `total_exp_lakhs_inr`).
  2. *Geographic Normalization:*
     * `state_name`: Standardized from UPPERCASE (`ANDHRA PRADESH`, `TAMIL NADU`) to Title Case (`Andhra Pradesh`, `Tamil Nadu`).
     * `district_name`: Standardized from UPPERCASE (`GUNTUR`, `SRIKAKULAM`) to Title Case (`Guntur`, `Srikakulam`).
  3. *Numeric Types:* Validated that all 28 metric columns are strictly positive or zero numeric floats/integers.
  4. *Outlier Detection:* Ran 1.5× IQR scan across all metrics, logging prominent spikes in `outlier_report.csv`.
* **Issues Found:**
  * Extreme variance in public works expenditure (e.g. rural mega-districts spending > ₹100,000 Lakhs vs. small hill districts).
* **Issues NOT Automatically Fixed (For Review):**
  * 100% municipal urban corporations (`Mumbai`, `Kolkata`, `Chennai`) are statutorily absent from MGNREGA. This is legally correct and should not be filled with synthetic data.

---

### C. India District Census 2011 (`census_clean.csv`)
* **Source:** `d:\BI\data\raw\india-districts-census-2011.csv` $\rightarrow$ **Destination:** `d:\BI\data\processed\census_clean.csv`
* **Before Cleaning:**
  * Shape: 640 rows × 118 columns
  * Missing Values: 0
  * Duplicates: 0
  * Casing: Inconsistent capitalization in state names (`ORISSA`, `JAMMU AND KASHMIR`).
* **Cleaning Actions Performed:**
  1. *Column Name Standardization:* Transformed all 118 column names to standardized `snake_case` (e.g., `District code` $\rightarrow$ `district_code`, `State Name` $\rightarrow$ `state_name`, `District name` $\rightarrow$ `district_name`, `Male_Literate` $\rightarrow$ `male_literate`, `Agricultural_Workers` $\rightarrow$ `agricultural_workers`).
  2. *State Name Modernization:* Standardized 30 district records with former constitutional spelling `ORISSA` to current official name `Odisha`, establishing key compatibility with the Applications dataset.
  3. *Geographic Title Casing:* Converted all uppercase state names to Title Case (`Jammu And Kashmir`, `Himachal Pradesh`).
  4. *Numeric Validation:* All 115 demographic metrics validated as clean non-negative integers.
* **Issues Found:**
  * The dataset represents the 2011 Census administrative layout (pre-dating the 2014 Andhra Pradesh/Telangana bifurcation and subsequent district reorganizations).
* **Issues NOT Automatically Fixed (For Review):**
  * Modern bifurcated districts (e.g. `Tirupati`, `Vijayawada`) must be matched via the parent district mapping lookup table during integration.

---

### D. Applications, Verification & Risk Dataset (`application_verification_clean.csv`)
* **Source:** `d:\BI\data\raw\XBI_Gov_Applications_Fraud.csv` $\rightarrow$ **Destination:** `d:\BI\data\processed\application_verification_clean.csv`
* **Before Cleaning:**
  * Shape: 14,432 rows × 30 columns
  * Missing Values: 0
  * Duplicates: 0 exact row duplicates.
* **Cleaning Actions Performed:**
  1. *Column Name Standardization:* Converted all 30 column headers to machine-readable `snake_case` (`application_id`, `applicant_id`, `scheme_id`, `declared_income`, `verified_income`, `fraud_risk_score`, `fraud_label`, etc.).
  2. *Boolean Flag Typing:* Explicitly validated and typed all 11 integrity flags (`document_verified`, `identity_verified`, `income_verified`, `bank_verified`, `duplicate_application`, `document_mismatch`, `identity_mismatch`, `bank_account_shared`, `address_shared`, `transaction_anomaly`, `eligibility_mismatch`) to standard boolean `True` / `False`.
  3. *Text & Categorical Normalization:* Trimmed whitespace and applied Title Case to `state`, `district`, `gender`, `employment_status`.
  4. *Date Validation:* Validated all 14,432 values in `application_date` to strict ISO `YYYY-MM-DD` format (range: `2025-01-01` to `2026-12-07`).
  5. *Income & Financial Fields:* Verified numeric integrity of `declared_income`, `verified_income`, and `benefit_amount`. No values are negative or corrupted.
  6. *Target Variables Untouched:* `fraud_risk_score` (0.0 to 100.0) and `fraud_label` (0 or 1) remain untouched source information.
* **Issues Found:**
  * 54 applications bear application dates in late 2026 (`2026-09-07` to `2026-12-07`), representing simulated future intake.
  * 2,183 applications represent repeat claims by 751 applicants for the *same* scheme (perfectly corresponding to `duplicate_application = True`).
* **Issues NOT Automatically Fixed (For Review):**
  * Legitimate repeat citizens applying for *different* welfare schemes (e.g., Kisan Credit Card + PM-KISAN) were preserved as `valid_repeat_record`.

---

## 3. Geographic Standardization Tables

### State Standardization Reference

| Source Dataset | Original State Value | Standardized Clean Value | Justification / Notes |
|---|---|---|---|
| **Census 2011** | `ORISSA` | `Odisha` | Modernized historical official spelling to match current standards |
| **Census 2011** | `JAMMU AND KASHMIR` | `Jammu And Kashmir` | Title Case formatting |
| **Census 2011** | `TAMIL NADU` | `Tamil Nadu` | Title Case formatting |
| **Census 2011** | `UTTAR PRADESH` | `Uttar Pradesh` | Title Case formatting |
| **Census 2011** | `WEST BENGAL` | `West Bengal` | Title Case formatting |
| **MGNREGA** | `ANDHRA PRADESH` | `Andhra Pradesh` | Title Case formatting |
| **MGNREGA** | `MADHYA PRADESH` | `Madhya Pradesh` | Title Case formatting |
| **MGNREGA** | `MAHARASHTRA` | `Maharashtra` | Title Case formatting |
| **MGNREGA** | `ODISHA` | `Odisha` | Title Case formatting |
| **MGNREGA** | `RAJASTHAN` | `Rajasthan` | Title Case formatting |
| **Applications** | `Andhra Pradesh` | `Andhra Pradesh` | Already clean Title Case |
| **Applications** | `West Bengal` | `West Bengal` | Already clean Title Case |

---

### District Standardization & Suspicious Variants

All 50 application districts across 10 states were standardized to Title Case. The following specific variants and administrative parent relationships were cataloged:

| State | Standardized App District | Equivalent in Census 2011 | Equivalent in MGNREGA | Classification / Integration Note |
|---|---|---|---|---|
| **Andhra Pradesh** | Visakhapatnam | Visakhapatnam | Visakhapatanam | Administrative portal spelling typo in MGNREGA |
| Andhra Pradesh | Nellore | Sri Potti Sriramulu Nellore | Nellore | Full official honorific prefix in Census 2011 |
| Andhra Pradesh | Tirupati | Chittoor | Tirupati | 2022 bifurcated district (historically Chittoor) |
| Andhra Pradesh | Vijayawada | Krishna | Krishna | 2022 bifurcated district (historically Krishna) |
| **Karnataka** | Belagavi | Belgaum | Belagavi | Post-2014 state linguistic renaming (Belgaum $\rightarrow$ Belagavi) |
| Karnataka | Bengaluru | Bangalore | Bengaluru | Post-2014 state linguistic renaming (Bangalore $\rightarrow$ Bengaluru) |
| Karnataka | Mysuru | Mysore | Mysuru | Post-2014 state linguistic renaming (Mysore $\rightarrow$ Mysuru) |
| Karnataka | Hubli | Dharwad | Dharwad | Urban twin city located inside Dharwad district |
| Karnataka | Mangaluru | Dakshina Kannada | Dakshina Kannada | Coastal port city; headquarters of Dakshina Kannada district |
| **Maharashtra** | Mumbai | Mumbai / Mumbai Suburban | *None* | 100% municipal urban area; exempt from rural MGNREGA |
| **Odisha** | Bhubaneswar | Khordha | Khordha | State capital city located inside Khordha district |
| Odisha | Rourkela | Sundargarh | Sundargarh | Industrial steel city located inside Sundargarh district |
| **Tamil Nadu** | Chennai | Chennai | *None* | 100% municipal urban area; exempt from rural MGNREGA |
| Tamil Nadu | Trichy | Tiruchirappalli | Tiruchirappalli | Standard colloquial abbreviation for Tiruchirappalli |
| **Uttar Pradesh** | Kanpur | Kanpur Nagar | Kanpur Nagar | Bifurcated into Kanpur Nagar (Urban) and Kanpur Dehat (Rural) |
| **West Bengal** | Howrah | Haora | Howrah | Phonetic transliteration in Census 2011 (`Haora`) |
| West Bengal | Kolkata | Kolkata | *None* | 100% municipal urban area; exempt from rural MGNREGA |
| West Bengal | Asansol | Bardhaman | Paschim Bardhaman | Industrial subdivision of historic Bardhaman district |
| West Bengal | Durgapur | Bardhaman | Paschim Bardhaman | Industrial subdivision of historic Bardhaman district |
| West Bengal | Siliguri | Darjeeling | Siliguri Mahakuma Parisad | Administered under special sub-divisional council |

---

## 4. Duplicate Records & Identifier Classification

Per project requirements, duplicate identifiers were inspected and categorized based on empirical evidence:

```
Total Records Evaluated: 14,432 Applications
  │
  ├── Unique Citizen Applications: 12,249 (Single filing)
  │
  └── Repeat Citizen Applications: 2,183 (Multi-filing)
        │
        ├── valid_repeat_record: Citizens filing across DIFFERENT welfare schemes
        │     (e.g., Citizen A applies for PM-KISAN and later Kisan Credit Card)
        │
        └── possible_duplicate (repeat claim): 2,183 applications from 751 citizens
              re-applying for the EXACT SAME Scheme_ID.
              Empirical Match: 100% correlate with `duplicate_application = True`.
```

* **Schemes Catalog:** 3 exact identical duplicates (rows identical across all 11 fields) classified as `exact_duplicate` and removed from processed copy.
* **MGNREGA & Census:** 0 duplicates identified.

---

## 5. Statistical Outlier Audit Summary

A 1.5× Interquartile Range (IQR) outlier detection scan was conducted across primary numeric features. A total of **1,189 outlier instances** were flagged and recorded in `data/outlier_report.csv`:

* **Application Verification Dataset (150 flagged entries):**
  * `declared_income`: 0 outliers (uniformly bounded self-reported range ₹30,000 to ₹400,000).
  * `verified_income`: 50 prominent outliers (peaking at ₹1,905,901; directly associated with the high-risk economic divergence subgroup).
  * `benefit_amount`: 50 outliers (high-subsidy housing and healthcare claims, e.g. PM-JAY and PMAY-Urban reaching ₹1,000,000+).
  * `fraud_risk_score`: 50 outliers (high-severity cluster scores reaching 80.0 to 100.0 vs. dataset median of 4.15).
* **MGNREGA Administrative Dataset (1,003 flagged entries):**
  * `total_exp_lakhs_inr`: Districts in large agrarian states (e.g. Andhra Pradesh, UP, Bihar) with expenditure exceeding ₹40,000 Lakhs.
  * `total_hhs_completed_100_days`: High-performing rural districts with >15,000 households completing statutory 100 days.
  * `avg_wage_rate_per_day_inr`: High daily wage rates in union territories (Kerala/Andaman reaching ₹300+ vs. national baseline ₹210).
* **Census 2011 Dataset (36 flagged entries):**
  * `population`: Mega-districts (e.g. Thane, North 24 Parganas) exceeding 10,000,000 population.
  * `workers`: Major metropolitan and agrarian workforces exceeding 3,000,000 laborers.

*Policy Note:* Outliers in government datasets reflect genuine regional scale differences and high-need social clusters. **Zero outliers were deleted.**

---

## 6. Generated Data Artifacts Summary

All outputs were verified and saved to the following standard project paths:

```text
d:\BI\
├── data/
│   ├── raw/                                      [Untouched original raw copies]
│   │   ├── updated_data.csv
│   │   ├── NREGA (1).csv
│   │   ├── india-districts-census-2011.csv
│   │   └── XBI_Gov_Applications_Fraud.csv
│   ├── processed/                                [Cleaned, standardized machine-ready datasets]
│   │   ├── government_schemes_clean.csv          (3,397 rows × 10 cols)
│   │   ├── mgnrega_clean.csv                     (740 rows × 30 cols)
│   │   ├── census_clean.csv                      (640 rows × 118 cols)
│   │   └── application_verification_clean.csv    (14,432 rows × 30 cols)
│   ├── cleaning_log.csv                          [Audit log of all 18 transformation actions]
│   ├── column_mapping.csv                        [Comprehensive mapping for all 188 columns]
│   └── outlier_report.csv                        [1,189 flagged numeric statistical outliers]
├── DATA_QUALITY_REPORT.md                        [This comprehensive report]
├── DATASET_AUDIT.md                              [Step 1 Dataset Inventory & Audit]
└── DATASET_RELATIONSHIPS.md                      [Step 1 Integration & Schema Map]
```
