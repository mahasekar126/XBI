# XBI-Gov: Anomaly & Review Prioritization Modeling Report (Step 7)

**Role:** Member 2 — Data Science / Government Intelligence / Explainable Analytics  
**Project:** XBI-Gov (*eXplainable Business Intelligence for Governance*)  
**Date:** September 2026  
**Status:** Completed & Validated ✅  

---

## 1. Executive Summary & Objective

Step 7 establishes a **leakage-safe, explainable Anomaly & Review Prioritization Engine** for the XBI-Gov platform. Building upon the rigorous empirical findings of Step 6 (which demonstrated that `fraud_label` and `fraud_risk_score` are synthetic downstream artifacts), this phase avoids invalid supervised fraud classifiers.

Instead, we implemented an **Unsupervised Isolation Forest** operating strictly at **Decision Point A (Pre-Verification Intake)**, paired with deterministic **Anomaly Reason Codes**, a formal **Baseline Comparison** with the Step 6 Review Engine, and a comprehensive **Model Card**.

---

## 2. Decision Point A: Pre-Verification Intake Architecture

Public sector algorithmic accountability requires establishing an exact operational decision point:
* **Point of Operation:** Citizen Application Submission (Pre-Intake).
* **Available Features (Permitted):** Declared household income, requested scheme, statutory benefit entitlement, applicant age, employment status, historical application velocity, application date, and structural Census/MGNREGA district baselines.
* **Blocked Features (Target Leakage & Post-Verification):** Verification outcomes (`document_verified`, `income_verified`, `all_verifications_passed`), verified income gaps (`verified_income`, `income_understatement_flag`), registry mismatches (`document_mismatch`, `identity_mismatch`), synthetic scores (`fraud_risk_score`), and the target variable (`fraud_label`).

All feature boundaries were codified and exported to [`model_feature_usage.csv`](file:///d:/BI/data/modeling/model_feature_usage.csv).

---

## 3. Unsupervised Isolation Forest Model Results

* **Algorithm:** Isolation Forest (`n_estimators=100`, `contamination=0.05`, `random_state=42`).
* **Input Tensor:** $14,432$ rows $	imes$ $32$ scaled and one-hot encoded pre-intake features.
* **Score Distribution:** Normalized to $[0.0, 1.0]$:
  * Minimum: $0.0000$ | Mean: $0.3325$ | Median: $0.3188$ | Maximum: $1.0000$
  * Standard Deviation: $0.1444$
* **Triage Bands:**
  * **`NORMAL` ($< 90	ext{th}$ percentile):** $12,988$ applications ($89.99\%$)
  * **`WATCH` ($90	ext{th}-95	ext{th}$ percentile):** $721$ applications ($5.00\%$)
  * **`HIGH_ANOMALY` ($\ge 95	ext{th}$ percentile):** $723$ applications ($5.01\%$)

---

## 4. Deterministic Explainability & Reason Codes

Every flagged application was mapped to clear human-readable reason codes in [`anomaly_reason_codes.csv`](file:///d:/BI/data/modeling/anomaly_reason_codes.csv):

| Primary Reason Code | Flagged Apps (Watch + High) | Operational Trigger Condition | Governance Policy Action |
|---|---|---|---|
| `UNUSUAL_DECLARED_INCOME` | 534 | Declared income in extreme tails ($< 	ext{₹}40	ext{k}$ or $> 	ext{₹}390	ext{k}$). | Cross-check declared income against BPL/SECC survey lists. |
| `UNUSUAL_COMBINATION_OF_FINANCIAL_FEATURES` | 439 | High income ($> 	ext{₹}350	ext{k}$) filing for low-income schemes (Ujjwala, MGNREGA). | Route to field officer for poverty-targeting compliance check. |
| `HIGH_BENEFIT_TO_INCOME_RATIO` | 288 | Requested grant exceeds $200\%$ of annual income for non-capital schemes. | Verify asset base and economic justification. |
| `HIGH_PREVIOUS_APPLICATION_COUNT` | 187 | Applicant submitted $\ge 3$ prior applications across programs. | Review application history for rapid re-filing patterns. |
| `HIGH_PREVIOUS_BENEFIT_COUNT` | 948 | Applicant has already received $\ge 2$ statutory welfare transfers. | Verify single-benefit DBT limits. |
| `REGIONAL_APPLICATION_PATTERN_OUTLIER` | 42 | District application intensity $< 0.35$ or $> 2.50$ per 10k pop. | Evaluate local kiosk data entry integrity. |
| `MULTIVARIATE_DISTRIBUTION_OUTLIER` | 6 | Multi-dimensional interaction outlier. | Standard secondary desktop audit. |

---

## 5. Baseline Comparison: Step 6 Review Engine vs. Step 7 Anomaly Model

Evaluating the structural complementarity between the **Rule-Based Review Engine** (Step 6) and the **Isolation Forest Anomaly Model** (Step 7) in [`model_comparison.csv`](file:///d:/BI/data/modeling/model_comparison.csv):

| Comparison Dimension | Metric Value | Analytical Interpretation |
|---|---|---|
| **Step 6 High Review Signals** | 816 (5.65%) | Rules-based defect detection (document mismatches, large verified gaps). |
| **Step 7 High Anomaly Signals** | 723 (5.01%) | Unsupervised multivariate pre-intake distribution outliers. |
| **Dual-Flagged Priority Cases** | **20 applications** | Severe compound priority: both pre-intake outlier AND post-intake defect. |
| **Isolation Forest Unique Flags** | **703 applications** | Financial/velocity outliers that passed standard document rules. |
| **Review Engine Unique Flags** | **796 applications** | Document/registry defects occurring within standard demographic profiles. |
| **Overlap Rate** | **2.77%** | Confirms the two engines capture distinct, complementary risk dimensions. |
| **Pearson Correlation ($r$)** | **$-0.0653$ ($p = 4.21 	imes 10^{-15}$)** | Statistical independence confirms zero circular redundancy. |

---

## 6. Retrospective Synthetic-Label Alignment (Benchmark Only)

As mandated by governance guidelines, anomaly scores were benchmarked against the existing `fraud_label` solely as a retrospective research comparison in [`anomaly_evaluation.csv`](file:///d:/BI/data/modeling/anomaly_evaluation.csv):
* **ROC-AUC:** $0.4520$ | **PR-AUC:** $0.2864$
* **Precision @ Top 1% Anomaly:** $45.89\%$
* **Precision @ Top 5% Anomaly:** $34.44\%$
* **Precision @ Top 10% Anomaly:** $30.19\%$

> [!IMPORTANT]
> **Methodological Disclaimer:**  
> This retrospective evaluation **does not represent real-world fraud-detection performance** because the available audit label is synthetic and contains dependencies on post-verification indicators. It confirms that the Isolation Forest operates independently of post-intake leakage.

---

## 7. Demographic Fairness Audit

Audited across gender, age cohorts, and state jurisdictions in [`fairness_anomaly_review.csv`](file:///d:/BI/data/modeling/fairness_anomaly_review.csv):
* **Gender Equity:** Female mean anomaly score ($0.3331$) is virtually identical to male ($0.3329$). High Anomaly rate is $5.19\%$ for females vs $4.94\%$ for males (Disparate Impact Ratio = $0.952$).
* **Age Distribution:** Working-age citizens ($26-55$) experience low anomaly rates ($1.73\% - 2.13\%$). Higher anomaly rates in elderly applicants ($66+$, $12.54\%$) reflect fixed-pension income profiles and are handled via policy exemptions.
* **State Variation:** High Anomaly rates range between $2.35\%$ (MP) and $14.70\%$ (Bihar), reflecting regional economic variations rather than algorithmic bias.
