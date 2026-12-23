# XBI-Gov: Feature Engineering & Analytical Design Report (Step 5)
**Role:** Member 2 — Data Science / Government Intelligence / Dataset Analysis  
**Project:** XBI-Gov (eXplainable Business Intelligence for Governance)  
**Date:** September 2026  
**Status:** Step 5 (Feature Engineering & Analytical Design) Completed  

---

## 1. Objective
The primary objective of Step 5 is to design, construct, and document a modular, explainable, and policy-aligned feature engineering layer for XBI-Gov. Rather than creating an unmanageable, single flattened master table, this step generates four distinct analytical feature tables structured around clear governance entities:
1. **`application_features.csv`**: Granular citizen-level operational and financial signals.
2. **`verification_features.csv`**: Dedicated verification audit and multi-factor integrity dataset.
3. **`scheme_features.csv`**: Program-level performance, demographic reach, and eligibility rule indicators.
4. **`regional_features.csv`**: District-level intake density, demographic baseline, and rural distress context.
5. **`feature_dictionary.csv`**: Formal catalog documenting all 83 engineered features.

*Crucial Ethical & Governance Distinctions:*
* **Analytical signal $
eq$ fraud determination:** A high anomaly score or income gap flag denotes a *verification review signal*, not guilt.
* **Correlation $
eq$ causation:** Regional associations between demographic characteristics and application volumes represent operational intake patterns, not causal drivers.
* **Historical Census $
eq$ current population:** Census 2011 figures are decennial structural denominators, not real-time 2026 headcounts.
* **Missing data $
eq$ zero performance:** Missing MGNREGA records for urban corporations represent statutory exemptions, not welfare delivery failure.

---

## 2. Input Datasets & Sources Used
All feature engineering was strictly derived from the validated outputs of Steps 1–4:
* `d:\BI\data\processedpplication_verification_clean.csv` (14,432 application events)
* `d:\BI\data\processed\government_schemes_clean.csv` (3,397 welfare policies)
* `d:\BI\data\processed\census_clean.csv` (640 district demographic baselines)
* `d:\BI\data\processed\mgnrega_clean.csv` (740 district administrative performance records)
* `d:\BI\data\mappings\district_mapping.csv` (50 canonical district crosswalks)
* `d:\BI\data\mappings\scheme_mapping.csv` (10-scheme catalog crosswalk)

---

## 3. Application-Level Features (`application_features.csv`)
Retaining original keys (`application_id`, `applicant_id`, `scheme_id`, `scheme_name`, `state`, `district`), 36 new analytical features were engineered across six thematic categories:

### A. Income Verification & Discrepancy Features
* `income_difference`: Net gap ($	ext{Verified} - 	ext{Declared}$).
* `income_difference_abs`: Absolute divergence ($|	ext{Verified} - 	ext{Declared}|$).
* `income_difference_pct`: Normalized percentage misreporting: $rac{|	ext{Verified} - 	ext{Declared}|}{\max(	ext{Declared}, 1)} 	imes 100$.
* `income_verification_gap_flag`: Non-trivial discrepancy indicator ($	ext{income\_difference\_abs} > 	ext{₹}1,000$).
* `income_understatement_flag`: Material income under-reporting flag:
  $$(	ext{income\_difference} > 	ext{₹}10,000) \land (	ext{income\_difference\_pct} > 10.0\%)$$
  *Threshold Rationale:* A ₹10,000 and 10% threshold safely eliminates minor tax adjustments, variable overtime, and rounding errors while capturing genuine means-test circumvention.

### B. Age & Demographic Features
* `age_group`: Standardized cohorts: `18-25`, `26-35`, `36-45`, `46-55`, `56-65`, `66+`.
* `senior_citizen_flag`: $	ext{age} \ge 60$ (validates eligibility for Old Age Pensions).
* `working_age_flag`: $18 \le 	ext{age} \le 59$ (evaluates labor-force eligibility for MGNREGA).

### C. Application History & Multi-Filing Signals
* `has_previous_application`: $	ext{previous\_applications} > 0$.
* `has_previous_benefit`: $	ext{previous\_benefits} > 0$.
* `previous_application_flag` & `previous_benefit_flag`: Binary policy aliases.
* `repeat_application_flag`: Citizen submitted > 1 application across the dataset (1,432 applications).
* `multi_scheme_applicant_flag`: Citizen applied across multiple distinct programs (294 citizens).
* `same_scheme_reapplication_flag`: Citizen submitted duplicate applications for the *same* scheme (2,183 applications).

---

## 4. Verification Features & Multi-Factor Anomaly Set (`verification_features.csv`)
This dedicated table isolates all multi-stage audit gates and compound integrity indicators:
* `verification_pass_count`: Sum of passed checks across `document_verified`, `identity_verified`, `income_verified`, `bank_verified` (Range: 0 to 4).
* `verification_fail_count`: Total failed checks ($4 - 	ext{pass\_count}$).
* `all_verifications_passed`: Binary flag indicating straight-through processing clearance ($	ext{pass\_count} == 4$, 79.45% of intake).
* `any_verification_issue`: Binary flag routing application to manual scrutiny ($	ext{fail\_count} > 0$, 20.55% of intake).
* `anomaly_indicator_count`: Compound defect score summing 7 specific anomaly flags:
  $$\sum (	ext{document\_mismatch}, 	ext{identity\_mismatch}, 	ext{eligibility\_mismatch}, 	ext{transaction\_anomaly}, 	ext{bank\_account\_shared}, 	ext{address\_shared}, 	ext{duplicate\_application})$$
  *(Range: 0 to 7; mean: 0.40, 75th percentile: 1.0).*
* `bank_account_id` & `address_id`: Masked entity hashes enabling syndicated cluster detection.

---

## 5. Risk / Review Features
* `fraud_risk_score`: Continuous risk metric preserved from source (0.0 to 100.0, median 4.15).
* `risk_score_band`: Operational review tiers based on empirical distribution:
  * **Low (0 – 10.0):** Standard processing (68.9% of intake).
  * **Medium (10.01 – 30.0):** Secondary document check queue (16.8% of intake).
  * **High (> 30.0):** Immediate field verification & audit priority queue (14.3% of intake).
* `fraud_label`: Preserved ground-truth binary triage target (0 = Standard Queue, 1 = Authority Review Required).

---

## 6. Benefit & Fiscal Features
* `benefit_amount`: Raw entitlement value in INR.
* `benefit_amount_log`: Normalized logarithmic transformation ($\ln(1 + 	ext{benefit\_amount})$), reducing monetary skew from ₹1,000 to ₹4,000,000.
* `benefit_band`: Fiscal entitlement brackets:
  * `Micro (<5k)`: High-frequency, low-ticket grants (PM-KISAN quarterly installments, Ujjwala).
  * `Small (5k-25k)`: Monthly pensions and student scholarships.
  * `Medium (25k-100k)`: Agricultural working capital credit (Kisan Credit Card).
  * `Large (>100k)`: Housing subsidies (PMAY) and healthcare hospitalization covers (PM-JAY).

---

## 7. Temporal Features
Derived from `application_date`:
* `application_year`, `application_month`, `application_quarter`, `application_month_name`.
* `future_simulated_record_flag`: Identifies the 54 records dated between `2026-09-07` and `2026-12-07` (post-audit cutoff). These records are safely flagged to prevent data leakage during time-series validation.

---

## 8. Scheme-Level Features (`scheme_features.csv`)
Aggregates intake across the 10 operational schemes and attaches text-derived policy rules:

| Scheme ID | Scheme Name | Total Apps | Female Share (%) | Mean Benefit (INR) | Review Req. Rate (%) | Duplicate Rate (%) | Income Rule Present? | Age Rule Present? |
|---|---|---|---|---|---|---|---|---|
| `SCH001` | PM-KISAN | 1,390 | 47.99% | ₹6,614.54 | 28.49% | 14.68% | True | False |
| `SCH002` | MGNREGA Wage Support | 1,439 | 47.12% | ₹16,428.32 | 32.11% | 15.64% | True | True |
| `SCH003` | PMAY-Gramin | 1,414 | 47.45% | ₹129,815.21 | 29.56% | 14.50% | True | False |
| `SCH004` | Ujjwala Yojana | 1,473 | 47.79% | ₹1,766.20 | 29.53% | 14.05% | True | True |
| `SCH005` | PM-JAY (Ayushman Bharat) | 1,526 | 47.12% | ₹555,845.24 | 32.37% | 14.29% | True | False |
| `SCH006` | National Old Age Pension | 1,453 | 47.56% | ₹13,207.16 | 29.04% | 15.69% | True | True |
| `SCH007` | Sukanya Samriddhi | 1,428 | 48.04% | ₹27,983.27 | 30.74% | 14.78% | False | True |
| `SCH008` | PM Awas Urban | 1,379 | 47.28% | ₹164,017.27 | 27.12% | 13.78% | True | False |
| `SCH009` | Kisan Credit Card | 1,495 | 48.23% | ₹54,155.42 | 30.90% | 17.59% | True | False |
| `SCH010` | National Scholarship | 1,435 | 47.04% | ₹21,989.18 | 27.18% | 15.68% | True | True |

---

## 9. Regional Features & Cross-Dataset Context (`regional_features.csv`)
Aggregates operational activity across all 50 districts and connects Census 2011 and MGNREGA dimensions via canonical mapping keys:
* **Operational Intake Metrics:** `application_count`, `unique_applicants`, `repeat_application_count`, `duplicate_application_count`, `verification_issue_count`, `verification_issue_rate`, `average_benefit`, `average_income_gap`.
* **Census 2011 Context (100% Coverage):**
  * `population_2011`: Decennial population denominator.
  * `applications_per_10000_population`: Standardized application intensity metric.
  * `literacy_rate`: Percentage of literate population.
  * `workforce_indicator`: Total workforce participation rate.
  * `agriculture_workforce_indicator`: Share of agricultural wage laborers in total workforce.
* **MGNREGA Rural Labor Context (94% Coverage):**
  * `mgnrega_data_available`: Boolean flag (True for 47 rural districts, False for 3 municipal corporations).
  * `mgnrega_person_days`, `mgnrega_expenditure`, `mgnrega_workers`, `mgnrega_women_participation`, `mgnrega_completed_works`, `mgnrega_average_daily_wage`.

---

## 10. Potential Low-Reach / Underservice Signals
* **Rule Definition:** $	ext{applications\_per\_10000\_population} < 0.50 \land 	ext{population\_2011} \ge 5,000,000$.
* **Identified Districts (7 Districts):**
  1. `Bengaluru (Karnataka)`: 0.28 apps / 10k pop (Pop: 9.62M)
  2. `Pune (Maharashtra)`: 0.29 apps / 10k pop (Pop: 9.43M)
  3. `Durgapur (West Bengal)`: 0.36 apps / 10k pop (Pop: 7.72M)
  4. `Asansol (West Bengal)`: 0.37 apps / 10k pop (Pop: 7.72M)
  5. `Patna (Bihar)`: 0.46 apps / 10k pop (Pop: 5.84M)
  6. `Jaipur (Rajasthan)`: 0.46 apps / 10k pop (Pop: 6.63M)
  7. `Nashik (Maharashtra)`: 0.48 apps / 10k pop (Pop: 6.11M)
* **Policy Value:** Flags mega-population centers where physical kiosk intake or digital citizen outreach requires expansion.

---

## 11. Feature Quality Checks & Integrity Validation

All four engineered datasets were tested against strict quality criteria:
1. **Row Count Consistency:**
   * `application_features.csv`: Exactly 14,432 rows (matches raw input).
   * `verification_features.csv`: Exactly 14,432 rows (matches raw input).
   * `scheme_features.csv`: Exactly 10 rows (1 row per scheme).
   * `regional_features.csv`: Exactly 50 rows (1 row per district).
2. **Duplicate Primary Keys:** **0 duplicate IDs** across all tables.
3. **Infinite Values:** **0 infinite values** in any column.
4. **Division-by-Zero Handling:** All percentage and ratio calculations enforce $\max(	ext{denominator}, 1.0)$, preventing division-by-zero crashes.
5. **Missing Value Integrity:**
   * Zero missing values in `application_features`, `verification_features`, and `scheme_features`.
   * In `regional_features`, exactly 18 cells are null, representing the 3 statutory urban exemptions (`Mumbai`, `Chennai`, `Kolkata`) across 6 MGNREGA metrics. This is by design (`mgnrega_data_available = False`).

---

## 12. Feature Recommendations for Future Steps

### A. Recommended for Machine Learning & Anomaly Modeling (Step 6)
* `income_difference_abs`, `income_difference_pct`, `income_understatement_flag`
* `verification_fail_count`, `anomaly_indicator_count`
* `benefit_amount_log`
* `same_scheme_reapplication_flag`
* `has_previous_benefit`

### B. Recommended for Government Intelligence & Dashboards
* `applications_per_10000_population`, `potential_low_reach_flag`
* `verification_issue_rate` by district
* `female_application_share` by scheme
* `mgnrega_women_participation` vs `mgnrega_expenditure`

### C. NOT Recommended for Automated Decisions (Restricted Use)
* `gender` and `social_category`: Must NOT be used as predictive features for approving or rejecting claims (prevents statutory bias and discrimination).
* `bank_account_shared` & `address_shared`: Must be used as *clustering and triage review flags*, not as automatic fraud determinations (rural joint families legitimately share accounts and addresses).
