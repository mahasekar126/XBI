# XBI-Gov: Empirical Data Leakage Audit & Feature Policy (Module F)

**Role:** Member 2 — Data Science / Government Intelligence / Explainable Analytics  
**Project:** XBI-Gov (*eXplainable Business Intelligence for Governance*)  
**Date:** September 2026  
**Status:** Completed & Validated ✅  

---

## 1. Executive Summary & Audit Mandate

A foundational risk in applying machine learning to public administrative data is **target leakage** and **post-event leakage**: incorporating variables that contain information about the target outcome or that are only generated *after* the administrative action has taken place.

This audit evaluates:
1. Whether `fraud_label` is an authentic predictive target or a synthetic downstream construct.
2. Whether `fraud_risk_score` is an independent input or a circular composite score.
3. The operational lifecycle timeline separating **Pre-Intake Features** from **Post-Verification Outcomes**.
4. The exact feature allowlist (`SAFE`), caution list (`CAUTION`), and exclusion list (`EXCLUDE`) codified in [`model_feature_policy.csv`](file:///d:/BI/data/intelligence/model_feature_policy.csv).

---

## 2. Empirical Investigation of Target Leakage

### A. Target Variable Analysis (`fraud_label`)
An empirical cross-tabulation of `fraud_label` against verification outcomes and defect flags revealed deterministic dependencies:

| Feature Condition | Total Applications | `fraud_label == 0` | `fraud_label == 1` | Precision for `fraud_label == 1` |
|---|---|---|---|---|
| `any_verification_issue == True` | 2,861 | 0 | 2,861 | **100.0%** |
| `income_understatement_flag == True` | 816 | 0 | 816 | **100.0%** |
| `document_mismatch == True` | 200 | 0 | 200 | **100.0%** |
| `identity_mismatch == True` | 196 | 0 | 196 | **100.0%** |
| `eligibility_mismatch == True` | 195 | 0 | 195 | **100.0%** |
| `transaction_anomaly == True` | 260 | 0 | 260 | **100.0%** |
| `duplicate_application == True` | 2,183 | 0 | 2,183 | **100.0%** |
| **All Verifications Passed AND No Defects** | 9,479 | 9,479 | 0 | **0.0% (100% Negative Precision)** |

#### Key Finding on `fraud_label`:
1. Every single application ($4,292$ out of $4,292$) labeled `fraud_label == 1` has **either a verification failure** ($2,861$ cases) or **at least one critical anomaly flag** ($1,431$ cases).
2. For all $10,140$ applications with `fraud_label == 0`, `document_mismatch`, `identity_mismatch`, `eligibility_mismatch`, `transaction_anomaly`, and `duplicate_application` are **strictly 0**.
3. A simple 5-feature Decision Tree trained on these audit flags achieves **$98.2\%$ accuracy and $100\%$ precision**.
4. **Conclusion:** `fraud_label` is **NOT** an independent, natural target variable. It is a synthetic composite rule generated downstream from verification results. Training a supervised classification model on this dataset to predict `fraud_label` using post-verification data constitutes **massive target leakage**.

---

### B. Investigation of `fraud_risk_score`
To determine whether `fraud_risk_score` is an independent risk metric or a synthetic derivation, we fitted an ordinary least squares (OLS) linear regression and random forest regressor using verification and defect indicators:

$$	ext{fraud\_risk\_score} pprox eta_0 + \sum eta_i X_i$$

#### Regression Results:
* **Linear Regression $R^2$:** **$0.9337$** ($93.37\%$ of variance explained).
* **Random Forest Regressor $R^2$:** **$0.9411$**.
* **Empirical Coefficients:**
  * `verification_fail_count`: $eta = +8.71$ (88.3% of tree importance)
  * `duplicate_application`: $eta = +17.81$
  * `identity_mismatch`: $eta = +14.21$
  * `document_mismatch`: $eta = +11.81$
  * `transaction_anomaly`: $eta = +11.52$
  * `bank_account_shared`: $eta = +11.16$
  * `income_understatement_flag`: $eta = +11.81$
  * `eligibility_mismatch`: $eta = +9.67$
  * `address_shared`: $eta = +7.00$
  * Intercept: $+2.79$ (with minor uniform noise)

#### Key Finding on `fraud_risk_score`:
`fraud_risk_score` was directly generated as an additive linear index of verification failures and defect indicators. Using `fraud_risk_score` as an explanatory or predictive feature introduces circular leakage. It must be **strictly excluded** from modeling.

---

## 3. Operational Timeline: Pre-Intake vs. Post-Verification

```
STAGE 1: CITIZEN APPLICATION INTAKE
[Pre-Intake Features - SAFE]
- Demographics: age, age_group
- Economic: declared_income, employment_status
- Program: scheme_id, scheme_name, benefit_amount, benefit_band
- Spatial/Temporal: state, district, application_date
- Citizen History: previous_applications, previous_benefits
- Structural Context: Census 2011 & MGNREGA district baselines
                       │
                       ▼
STAGE 2: ASYNCHRONOUS BACKEND PRE-CHECKS
[Registry Cross-Checks - CAUTION]
- Multi-filing: same_scheme_reapplication_flag, duplicate_application
- Entity Resolution: bank_account_shared, address_shared
- Registry API Mismatches: document_mismatch, identity_mismatch
                       │
                       ▼
STAGE 3: FIELD & REVENUE VERIFICATION
[Post-Verification Outcomes - EXCLUDE FROM PRE-INTAKE MODELS]
- verified_income, income_difference, income_understatement_flag
- document_verified, identity_verified, income_verified, bank_verified
- verification_pass_count, verification_fail_count, any_verification_issue
                       │
                       ▼
STAGE 4: ADMINISTRATIVE DISPOSITION
[Target / Reference - EXCLUDE]
- fraud_label (Authority Review Required)
- fraud_risk_score (Synthetic downstream index)
```

---

## 4. Formal Feature Categorization Policy

The complete audit classifies all 83 features in [`model_feature_policy.csv`](file:///d:/BI/data/intelligence/model_feature_policy.csv):

| Policy Tier | Count | Definition | Core Examples | Operational Guidance |
|---|---|---|---|---|
| **SAFE** | **61** | Pre-intake citizen inputs, scheme parameters, temporal tags, and structural Census/MGNREGA district baselines. | `age`, `declared_income`, `benefit_amount`, `employment_status`, `state`, `district`, `application_date`, `population_2011`, `literacy_rate`, `mgnrega_person_days` | Permitted for pre-intake profiling, baseline demand models, and regional analytics. |
| **CAUTION** | **5** | Asynchronous cross-registry lookups and entity clustering flags. | `duplicate_application`, `bank_account_shared`, `address_shared`, `same_scheme_reapplication_flag`, `repeat_application_flag` | Allowed in backend deduplication and entity resolution review rules, with warnings for joint family accounts. |
| **EXCLUDE** | **17** | Targets, synthetic risk scores, post-verification outcomes, verified income gaps, high-cardinality IDs, and protected demographics. | `fraud_label`, `fraud_risk_score`, `risk_score_band`, `verification_fail_count`, `all_verifications_passed`, `verified_income`, `income_difference`, `gender`, `application_id` | Prohibited in predictive machine learning models. |

---

## 5. Safe Modeling Dataset Specification for Step 7

For any future machine learning initiatives:
1. **Intake Triage Model:** Must restrict input features strictly to the **61 SAFE features**.
2. **Target Definition:** Must NOT use `fraud_label` as an unadjusted classification target. Instead, formulate:
   * **Unsupervised Anomaly Detection:** Isolation Forest or One-Class SVM on pre-intake financial and application velocity features.
   * **Supervised Discrepancy Prediction:** Predict continuous `income_difference_abs` (as a regression problem) strictly from pre-intake socio-economic indicators.
   * **Rule-Based Triage Engine:** Use the transparent weighted review score developed in Module A.
