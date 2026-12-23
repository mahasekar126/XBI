# XBI-Gov: Isolation Forest Anomaly Model Card (Step 7)

**Model Name:** Pre-Intake Welfare Intake Outlier Detector (`IsolationForest_v1.0_PreIntake`)  
**Version:** 1.0.0  
**Date:** September 2026  
**Model Type:** Unsupervised Anomaly Detection (Tree-based Ensemble)  
**Developer:** Member 2 — Data Science / Government Intelligence / Explainable Analytics  
**Framework:** scikit-learn 1.6+ (Python 3.13)  

---

## 1. Model Purpose
The primary purpose of this model is to identify multivariate distribution outliers in incoming welfare applications **strictly at pre-verification intake (Decision Point A)**. It provides public administrators with an objective, data-driven intake prioritization signal (`anomaly_score`, `anomaly_band`) to optimize caseworker verification queues without making any claims of fraud or criminality.

## 2. Decision Point
* **Decision Point A: Pre-Verification Intake**
* The model operates exclusively on information available at the exact moment an application is submitted by the citizen or CSC kiosk operator.
* **Temporal Cutoff:** Pre-intake. No post-submission field audits, bank reconciliation outcomes, document verification flags, or administrative decisions enter the model.

## 3. Training Data
* **Source:** Derived from `d:/BI/data/features/application_features.csv` (14,432 application events across 10 flagship welfare programs).
* **Geographic Coverage:** 50 districts across 10 Indian states, augmented with structural Census 2011 district indicators.
* **Data Splits:** Trained in an unsupervised setting on the full operational intake baseline ($N = 14,432$).

## 4. Features Used (32 Encoded Tensor Features)
* **Continuous Numerical (11):** `age`, `declared_income_log`, `benefit_amount_log`, `benefit_to_income_ratio_log`, `previous_applications`, `previous_benefits`, `application_month`, `applications_per_10000_population`, `literacy_rate`, `workforce_indicator`, `agriculture_workforce_indicator`.
* **Binary Eligibility Flags (4):** `has_previous_application`, `has_previous_benefit`, `senior_citizen_flag`, `working_age_flag`.
* **Categorical One-Hot Encodings (17):**
  * `employment_status` (Farmer, Self-Employed, Unemployed, etc.)
  * `scheme_id` (`SCH001` through `SCH010`).

## 5. Features Excluded (Leakage & Fairness Controls)
* **Targets & Synthetic Scores:** `fraud_label`, `fraud_risk_score`, `risk_score_band` (Circular leakage confirmed in Step 6).
* **Post-Verification Outcomes:** `document_verified`, `identity_verified`, `income_verified`, `bank_verified`, `verification_pass_count`, `verification_fail_count`, `all_verifications_passed`, `any_verification_issue`.
* **Field Income Audits:** `verified_income`, `income_difference`, `income_difference_abs`, `income_difference_pct`, `income_understatement_flag`, `income_verification_gap_flag`.
* **Registry Mismatches:** `document_mismatch`, `identity_mismatch`, `eligibility_mismatch`, `transaction_anomaly`, `anomaly_indicator_count`.
* **Caution Co-linear Flags:** `duplicate_application`, `same_scheme_reapplication_flag`, `bank_account_shared`, `address_shared`.
* **Identifiers:** `application_id`, `applicant_id`.
* **Protected Demographics:** `gender`, `social_category` (Excluded to guarantee statutory non-discrimination).

## 6. Leakage Controls
* An automated feature policy filter ([`model_feature_policy.csv`](file:///d:/BI/data/intelligence/model_feature_policy.csv)) enforces pre-intake boundaries.
* Script unit tests assert that zero target variables, post-verification fields, or protected attributes enter model tensors.

## 7. Algorithm
* **Algorithm:** Isolation Forest (`sklearn.ensemble.IsolationForest`).
* **Mechanism:** Isolates observations by randomly selecting a feature and randomly selecting a split value between the maximum and minimum values of the selected feature. Outliers require fewer recursive partitions to isolate, resulting in shorter average tree path lengths.

## 8. Hyperparameters
* `n_estimators`: 100
* `contamination`: 0.05 (Specifies 5% expected anomaly rate)
* `max_samples`: "auto" ($\min(256, n)$)
* `random_state`: 42 (Enforces exact deterministic reproducibility)
* `n_jobs`: -1 (Parallelized multi-core execution)

## 9. Anomaly Interpretation
* **Normalized Anomaly Score ($0.0 - 1.0$):** Inverted and scaled decision function score where $1.0$ represents maximum outlierness and $0.0$ represents perfectly central baseline intake.
* **Triage Bands:**
  * **`NORMAL` ($< 90	ext{th}$ percentile, 12,988 apps / 89.99%):** Standard administrative queue.
  * **`WATCH` ($90	ext{th}-95	ext{th}$ percentile, 721 apps / 5.00%):** Secondary desktop review queue.
  * **`HIGH_ANOMALY` ($\ge 95	ext{th}$ percentile, 723 apps / 5.01%):** High-priority verification queue.

## 10. Explainability Method
* Every flagged application receives deterministic, human-readable reason codes derived from empirical feature deviations:
  * `UNUSUAL_DECLARED_INCOME`: Declared income in top/bottom 2.5% tail.
  * `HIGH_BENEFIT_TO_INCOME_RATIO`: Benefit entitlement disproportionate to declared earnings.
  * `HIGH_PREVIOUS_APPLICATION_COUNT`: Extreme application filing velocity ($\ge 3$).
  * `HIGH_PREVIOUS_BENEFIT_COUNT`: Multi-benefit receipt history ($\ge 2$).
  * `UNUSUAL_COMBINATION_OF_FINANCIAL_FEATURES`: Income-to-scheme policy misalignment.
  * `REGIONAL_APPLICATION_PATTERN_OUTLIER`: Application from extreme regional density outliers.

## 11. Fairness Considerations
* **Protected Attribute Independence:** `gender` and `social_category` are strictly omitted from training data.
* **Gender Parity:** Mean anomaly scores are virtually identical between females ($0.3331$) and males ($0.3329$). High Anomaly rates satisfy the 80% four-fifths rule ($5.19\%$ vs $4.94\%$).
* **Age Group Dynamics:** Senior citizens ($66+$) exhibit a higher anomaly rate ($12.54\%$) solely due to zero-income pension filing patterns. Field officers are explicitly instructed that this represents a demographic cluster, not misconduct.

## 12. Limitations
* **Unsupervised Nature:** Anomaly $
eq$ fraud. Legitimate citizens with unique life circumstances (e.g. disaster victims, sudden income loss) may be flagged.
* **Decennial Demographic Data:** District context relies on Census 2011 denominators.
* **Model Drift:** Changes in welfare policies or subsidy caps will require retraining of the isolation trees.

## 13. Appropriate Use
* Prioritizing caseworker field verification queues.
* Spotting data entry errors at citizen registration kiosks.
* Identifying novel, uncatalogued welfare application velocity patterns.

## 14. Prohibited Use
* **Automated Denial:** Welfare benefits must NEVER be automatically denied, paused, or rejected based on the anomaly score.
* **Accusatory Labeling:** The model must NEVER be used to generate legal or criminal allegations of fraud.
* **Credit Scoring:** The model must not be used for citizen creditworthiness or private lending decisions.

## 15. Human-in-the-Loop Requirements
* Every application flagged as `HIGH_ANOMALY` must undergo human review by an authorized welfare administrative officer.
* The officer must be provided with the explicit reason codes and trigger feature values before making any administrative determination.
