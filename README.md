# XBI-Gov: eXplainable Business Intelligence for Governance

![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.1-000000?logo=flask&logoColor=white)
![Apache ECharts](https://img.shields.io/badge/Apache%20ECharts-5.5.0-AA344D?logo=apacheecharts&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-Isolation%20Forest-F7931E?logo=scikitlearn&logoColor=white)
![Pandas](https://img.shields.io/badge/Pandas-Data%20Pipeline-150458?logo=pandas&logoColor=white)
![Responsible AI](https://img.shields.io/badge/AI%20Governance-Human--in--the--Loop-10B981)
![Data Status](https://img.shields.io/badge/Data-Synthetic%20Demo%20%2B%20Public%20Baselines-F59E0B)

> An end-to-end **Government Intelligence & Explainable Business Intelligence (BI) Platform** for welfare scheme monitoring, regional reach auditing, fiscal outlay analysis, transparent pre-intake anomaly prioritization, and human-in-the-loop governance review.

---

## 📋 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Project Objectives](#3-project-objectives)
4. [Key Features](#4-key-features)
5. [Tools and Technologies](#5-tools-and-technologies)
6. [Dataset Description](#6-dataset-description)
7. [Data Processing Workflow](#7-data-processing-workflow)
8. [Methodology](#8-methodology)
9. [Analysis and Visualizations](#9-analysis-and-visualizations)
10. [Key Insights and Findings](#10-key-insights-and-findings)
11. [Project Structure](#11-project-structure)
12. [Installation and Setup](#12-installation-and-setup)
13. [How to Run the Project](#13-how-to-run-the-project)
14. [Application Screenshots](#14-application-screenshots)
15. [Future Enhancements](#15-future-enhancements)
16. [Author](#16-author)

---

## 1. Project Overview

**XBI-Gov** (*eXplainable Business Intelligence for Governance*) transforms multi-source public welfare data into an interactive, executive-grade BI platform backed by a Python Flask REST API and validated analytical pipelines.

The platform connects:
- **14,432 welfare application records** across **10 flagship schemes**, **10 states**, and **50 districts** (demonstration synthetic dataset),
- **3,397 cleaned Indian Government schemes** from the scheme catalog,
- **640 district demographic baselines** from **Census 2011**, and
- **740 district rural employment records** from **MGNREGA**.

It delivers **9 analytical views** plus **2 live Citizen Portal integration views** (*Live Citizen Intake* and *Governor Escalation Queue*) inside a responsive, offline-capable dark-slate BI dashboard powered by locally bundled **Apache ECharts (`echarts.min.js`)**.

> **Governance & Ethics Notice:** XBI-Gov does **not** automatically label citizens as fraudulent or deny welfare benefits. All verification signals and Isolation Forest anomaly scores exist strictly to **prioritize cases for authorized human review** (Human-in-the-Loop). Synthetic demo application metrics are clearly separated from historical public baselines (Census 2011 / MGNREGA).

---

## 2. Problem Statement

Public welfare delivery spans thousands of schemes and millions of applications across diverse districts. Government administrators face four recurring intelligence challenges:

1. **Fragmented Data Sources:** Application intake logs, scheme eligibility rules, Census demographics, and rural labor statistics exist in inconsistent formats with mismatched state/district names.
2. **Opaque Risk Flagging:** Black-box scoring models erode administrative trust, risk post-verification data leakage, and can unfairly flag vulnerable groups without explainable evidence.
3. **Blind Spots in Regional Reach:** Raw application counts hide per-capita underservice in heavily populated metropolitan districts.
4. **Slow Operational Triage:** Officers lack a single interactive dashboard that unites fiscal concentration, multi-stage verification funnels, trend analysis, and auditable case review queues.

---

## 3. Project Objectives

- Build a reproducible, auditable **data cleaning and standardization pipeline** preserving raw source files untouched.
- Construct **entity-level feature tables** and geographic/scheme crosswalks linking applications to Census 2011 and MGNREGA baselines.
- Develop a **transparent additive review signal engine** alongside a **leakage-free unsupervised Isolation Forest** operating strictly at pre-verification intake.
- Generate **evidence-backed explainable governance insights** answering *What, Where, Which Metrics, Why,* and *Limitations*.
- Serve all curated intelligence assets through a **contract-validated Flask REST API** and an **interactive visualization-first BI dashboard**.
- Provide **API integration hooks** for live Citizen Portal applications and a **Governor-Level Executive Review demonstration queue** without altering historical analytics datasets.

---

## 4. Key Features

| Module | Capability | Highlight |
|---|---|---|
| **Government Overview** | Executive KPIs, multi-stage clearance funnel, scheme demand vs outlay, entitlement skew | 14,432 applications, ₹146.51 Cr outlay, 80.18% straight-through rate |
| **Regional Intelligence** | 50-district application intensity ranking, Census literacy scatter, MGNREGA comparison | Flags 7 mega-districts with potential low reach (`< 0.50` per 10k pop) |
| **Scheme Intelligence** | Demand volume, log-scale entitlement curve, duplicate vs verification rates, demographic parity | Covers 10 flagship schemes from Ujjwala (₹1,766 avg) to PM-JAY (₹5,55,845 avg) |
| **Financial Intelligence** | Entitlement band budget concentration, state/district outlays, declared vs verified income | Shows Large claims (`> ₹100k`) drive 86.83% of total outlay |
| **Verification Integrity** | Sequential pass rates, Isolation Forest anomaly bands, district discrepancy rankings | Non-punitive Human-in-the-Loop guidance; zero automated denial |
| **Trend Analysis** | Monthly intake velocity (3-month MA), monthly outlay, clearance stability, quarterly dynamics | Empirical 2025–2026 time series with forward test dates isolated |
| **Explainable Insights** | 20 structured, filterable governance findings with statistical validation | Every card reports metric, sample size, interpretation, and limitations |
| **Data Quality & Governance** | Dataset cleaning scorecard, missing value audit, outlier catalog, Pearson correlation heatmap | 4/4 raw datasets preserved, 0 operational nulls, 1,189 IQR outliers cataloged |
| **Case Triage Review** | Paginated, priority-filtered queue with empirical trigger features | Critical (20), High (1,499), Standard (4,375), Normal (8,538) |
| **Live Citizen Integration** | Real-time intake stream & Governor-level escalation queue via authenticated API | Clearly isolated from historical baseline BI analytics |

---

## 5. Tools and Technologies

| Layer | Technologies Used |
|---|---|
| **Backend & REST API** | Python 3.10+, Flask 3.1, Requests, SQLite (live intake integration fallback) |
| **Data Engineering & Analytics** | Pandas, NumPy, SciPy |
| **Anomaly Detection (ML)** | scikit-learn (`IsolationForest`, `StandardScaler`, `roc_auc_score`, `average_precision_score`) |
| **Frontend BI Dashboard** | HTML5, CSS3 (Executive Slate Dark Theme), Vanilla ES6 JavaScript |
| **Data Visualization** | Apache ECharts v5.5.0 (bundled offline in `static/vendor/echarts.min.js`), Matplotlib/PNG EDA plots |
| **Verification & QA** | Custom Python automated suites (`verify_step8_dashboard.py`, `verify_step9_demo_engine.py`, `verify_step10_api.py`, `verify_dashboard_frontend.py`) |
| **Launch Scripts** | PowerShell (`run_dashboard.ps1`), Windows Batch (`run_dashboard.bat`) |

---

## 6. Dataset Description

All raw datasets were kept untouched, and cleaned outputs are stored under `data/processed/`:

| Dataset | Clean File | Clean Rows | Columns | Missing After | Duplicates After | Description |
|---|---|---:|---:|---:|---:|---|
| **Government Schemes** | `data/processed/government_schemes_clean.csv` | 3,397 | 10 | 42* | 0 | Central & State Indian welfare schemes catalog (3 exact duplicates & 1 empty column removed) |
| **MGNREGA** | `data/processed/mgnrega_clean.csv` | 740 | 30 | 0 | 0 | District rural employment & public expenditure metrics |
| **District Census 2011** | `data/processed/census_clean.csv` | 640 | 118 | 0 | 0 | Decennial population, literacy, and workforce denominators (`ORISSA` normalized to `Odisha`) |
| **Applications & Verification** | `data/processed/application_verification_clean.csv` | 14,432 | 30 | 0 | 0 | Synthetic demonstration welfare intake with verification flags, income, and benefit amounts |

*\*42 remaining nulls in `government_schemes_clean.csv` represent authentic structural blanks (schemes without separate tags or documents). Municipal corporations (`Mumbai`, `Kolkata`, `Chennai`) are statutorily exempt from MGNREGA and preserved as nulls rather than imputed as zero.*

Supporting lookup and derived assets live in:
- `data/mappings/` — Canonical state/district and scheme crosswalks (`district_mapping.csv`, `scheme_mapping.csv`)
- `data/features/` — Engineered entity-level tables and `feature_dictionary.csv` (83 documented features)
- `data/intelligence/` — Review signals, regional/scheme intelligence, statistical validation, leakage & fairness audits
- `data/modeling/` — Isolation Forest scores, reason codes, model card, and fairness anomaly review
- `data/dashboard/` — Pre-aggregated JSON payloads served directly by Flask API
- `data/demo/` — Deterministic executive query/response engine (`12` officer queries & narrative story)

---

## 7. Data Processing Workflow

```mermaid
flowchart LR
    A["Raw Sources\n(4 Datasets)"] --> B["Cleaning & Standardization\n(snake_case, Deduplication,\nState/District Normalization)"]
    B --> C["Crosswalk Mapping\n(District & Scheme Keys)"]
    C --> D["EDA & Statistical Audits\n(12 Plots + CSV Reports)"]
    D --> E["Feature Engineering\n(83 Features, 4 Entity Tables)"]
    E --> F["Analytical Intelligence\n(Additive Review Score &\n20 Explainable Insights)"]
    E --> G["Pre-Intake Anomaly Model\n(Isolation Forest, 32 Features,\nLeakage & Fairness Audited)"]
    F --> H["Dashboard JSON Assets\n(data/dashboard/ & data/demo/)"]
    G --> H
    H --> I["Flask REST API\n(16 Core + 5 Integration Routes)"]
    I --> J["Interactive ECharts BI Dashboard\n(http://127.0.0.1:5000)"]
```

---

## 8. Methodology

### A. Data Cleaning & Standardization (`DATA_QUALITY_REPORT.md`)
- Standardized all column headers to `snake_case`, normalized states/districts to Title Case, modernized `ORISSA` → `Odisha`.
- Dropped 1 completely null column (`Unnamed: 9`) and 3 exact duplicate scheme rows.
- Typed all 11 verification/integrity flags as booleans and validated all 14,432 `application_date` values as ISO `YYYY-MM-DD`.
- Cataloged **1,189 statistical outliers** using 1.5× IQR scans in `data/outlier_report.csv` without blindly deleting legitimate extremes.

### B. Feature Engineering (`FEATURE_ENGINEERING_REPORT.md`)
- Engineered **83 documented features** across four modular tables (`application_features.csv`, `verification_features.csv`, `scheme_features.csv`, `regional_features.csv`).
- Flagged `income_understatement_flag` only when both `(verified - declared) > ₹10,000` and `% gap > 10%` to filter out rounding noise.
- Isolated `54` forward-dated records (`2026-09-07` to `2026-12-07`) with `future_simulated_record_flag` to prevent temporal leakage.

### C. Transparent Additive Review Signal Engine (`INTELLIGENCE_REPORT.md`)
Calculates an auditable `0–100` review score using weighted integrity indicators:
- `income_understatement_flag` (+25), `document_mismatch` (+20), `eligibility_mismatch` (+20), `duplicate_application` (+20), `identity_mismatch` (+15), `transaction_anomaly` (+15), `bank_account_shared` (+10), `address_shared` (+10).
- Distribution: **LOW** (9,479 / 65.68%), **MEDIUM** (4,137 / 28.66%), **HIGH** (816 / 5.65%).

### D. Pre-Intake Unsupervised Anomaly Detection (`data/modeling/model_card.md`)
- Algorithm: **Isolation Forest** (`n_estimators=100`, `contamination=0.05`, `random_state=42`) trained strictly at **Decision Point A (Pre-Verification Intake)**.
- **32 tensor features** used; **zero** target labels (`fraud_label`, `fraud_risk_score`), **zero** post-verification outcomes, and **zero** protected attributes (`gender`, `social_category`) permitted.
- Bands: **NORMAL** (12,988 / 89.99%), **WATCH** (721 / 5.00%), **HIGH_ANOMALY** (723 / 5.01%).
- Fairness parity check: Mean anomaly scores are virtually identical across genders (Female `0.3331` vs Male `0.3329`).

### E. REST API & Live Integration (`api/routes.py`)
- Serves **16 validated Government Intelligence endpoints** (`/api/government/overview`, `kpis`, `regional`, `low-reach`, `schemes`, `review-queue`, `anomalies`, `verification`, `financial`, `insights`, `fairness`, `governance`, etc.) plus `/trends`, `/eda`, `/quality`, and `/health`.
- Adds **5 integration endpoints** (`/api/government/auth/officer-login`, `/api/government/citizen-applications`, `/api/government/escalations`, `/api/government/escalations/<id>`, `/api/government/escalations/<id>/action`) with HTTP 403 rejection for citizen tokens and SQLite fallback when the external Citizen Portal API is offline.

---

## 9. Analysis and Visualizations

The repository includes **both**:
1. **Interactive Web BI Visualizations** rendered via Apache ECharts across 9 analytical sections (see [Application Screenshots](#14-application-screenshots)).
2. **12 Static Exploratory Data Analysis (EDA) Plots** generated under `data/eda/plots/`:

| EDA Plot | File |
|---|---|
| Applications by State | [`01_applications_by_state.png`](data/eda/plots/01_applications_by_state.png) |
| Applications by Scheme | [`02_applications_by_scheme.png`](data/eda/plots/02_applications_by_scheme.png) |
| Applicant Age Distribution | [`03_age_distribution.png`](data/eda/plots/03_age_distribution.png) |
| Declared vs Verified Income | [`04_income_distribution.png`](data/eda/plots/04_income_distribution.png) |
| Benefit Amount Distribution | [`05_benefit_distribution.png`](data/eda/plots/05_benefit_distribution.png) |
| Verification Indicator Rates | [`06_verification_indicator_rates.png`](data/eda/plots/06_verification_indicator_rates.png) |
| Duplicate Rate by Scheme | [`07_duplicate_rate_by_scheme.png`](data/eda/plots/07_duplicate_rate_by_scheme.png) |
| MGNREGA Performance by State | [`08_mgnrega_performance_by_state.png`](data/eda/plots/08_mgnrega_performance_by_state.png) |
| Census Population by State | [`09_census_population_by_state.png`](data/eda/plots/09_census_population_by_state.png) |
| Literacy Distribution | [`10_literacy_distribution.png`](data/eda/plots/10_literacy_distribution.png) |
| Application Rate per 10k Population | [`11_application_rate_per_10k_population.png`](data/eda/plots/11_application_rate_per_10k_population.png) |
| Correlation Heatmap | [`12_correlation_heatmap.png`](data/eda/plots/12_correlation_heatmap.png) |

---

## 10. Key Insights and Findings

Derived directly from `data/dashboard/government_kpis.json`, `financial_intelligence.json`, `low_reach_regions.json`, and `data/eda/reports/government_intelligence_findings.md`:

- **Total Intake & Outlay:** **14,432 applications** from **13,000 unique applicants** totaling **₹146.51 Crore** (`₹1,465,061,488`) in requested benefit entitlements (mean **₹1,01,514.79**, median **₹22,848.00**).
- **Heavy Fiscal Concentration:** Large entitlements (`> ₹100k`) represent **30.54%** of applicants (4,407 cases) yet account for **₹127.22 Crore (86.83%)** of total financial outlay—driven primarily by **PM-JAY** (₹84.82 Cr), **PM Awas Urban** (₹22.62 Cr), and **PMAY-Gramin** (₹18.36 Cr).
- **Verification Pipeline Health:** **80.18%** pass all verification checks straight through (`Identity: 95.25%`, `Income: 94.35%`, `Bank: 89.86%`, `Document: 88.77%`), while **19.82%** exhibit at least one verification issue routed to human review.
- **Regional Disparity & Intensity Extremes:**
  - Highest intensity: **Sambalpur (Odisha)** at **2.76 apps / 10k pop**.
  - Lowest intensity: **Bengaluru (Karnataka)** at **0.28 apps / 10k pop**.
  - Highest verification issue rate: **Gwalior (Madhya Pradesh)** at **37.50%**.
- **7 Potential Low-Reach Mega-Districts** (`population_2011 ≥ 5M` and `applications_per_10k < 0.50`):
  - **Bengaluru** (Karnataka — 0.28), **Pune** (Maharashtra — 0.29), **Durgapur** (West Bengal — 0.36), **Asansol** (West Bengal — 0.37), **Patna** (Bihar — 0.46), **Jaipur** (Rajasthan — 0.46), and **Nashik** (Maharashtra — 0.48).
- **Income Gap Signal:** Districts with wider income reporting gaps experience significantly higher verification issue rates (Pearson $r = 0.4514$, $p = 1.00 \times 10^{-3}$; Spearman $\rho = 0.3802$, $p = 6.46 \times 10^{-3}$). Review-flagged records show an average divergence of **+₹1,01,587.71** vs **+₹72.90** for standard records.
- **Inclusive Participation:** Balanced applicant representation across genders (**50.49% Male**, **47.56% Female**, **1.95% Other**), with Farmers (21.91%) and Daily Wage Labourers (20.32%) forming **42.23%** of intake.

---

## 11. Project Structure

```text
XBI/
├── api/                          # Flask REST API server & endpoints
│   ├── __init__.py
│   ├── app.py                    # Application factory & static asset server
│   ├── config.py                 # Path & pagination configuration
│   ├── data_loader.py            # Cached in-memory JSON loader & O(1) indexes
│   └── routes.py                 # 16 core BI endpoints + live integration routes
├── data/
│   ├── cleaning_log.csv          # Step-by-step data cleaning log
│   ├── column_mapping.csv        # Raw-to-clean column standardization map
│   ├── outlier_report.csv        # 1,189 IQR-detected statistical outliers
│   ├── dashboard/                # Pre-aggregated JSON payloads & API specs
│   ├── demo/                     # Deterministic executive query engine assets
│   ├── eda/
│   │   ├── plots/                # 12 static EDA PNG charts
│   │   └── reports/              # EDA CSV summaries & Markdown findings
│   ├── features/                 # 4 modular feature tables & 83-feature dictionary
│   ├── integration/              # Integration blueprint & relationship report
│   ├── intelligence/             # Review signals, rankings, leakage & fairness audits
│   ├── mappings/                 # Geographic & scheme crosswalk tables
│   ├── modeling/                 # Isolation Forest outputs, scores & model card
│   └── processed/                # 4 cleaned, standardized CSV datasets
├── screenshots/                  # Curated dashboard screenshots used in README
├── scripts/                      # Pipeline builders & automated QA suites
│   ├── build_eda_quality_dataset.py
│   ├── build_step7_anomaly_model.py
│   ├── build_step9_demo_engine.py
│   ├── build_trends_dataset.py
│   ├── verify_dashboard_frontend.py
│   ├── verify_step8_dashboard.py
│   ├── verify_step9_demo_engine.py
│   └── verify_step10_api.py
├── static/                       # Executive BI Dashboard frontend
│   ├── index.html                # Multi-section SPA markup
│   ├── css/dashboard.css         # Executive slate & navy styling
│   ├── js/api-client.js          # Centralized API consumer with auth header support
│   ├── js/app.js                 # Navigation, filters, tables & dossier modals
│   ├── js/charts.js              # Apache ECharts visualization builders
│   └── vendor/echarts.min.js     # Offline-bundled Apache ECharts v5.5.0
├── API_README.md                 # Detailed REST API documentation
├── DASHBOARD_README.md           # Dashboard design & section documentation
├── DATASET_AUDIT.md              # Initial raw dataset audit report
├── DATASET_RELATIONSHIPS.md      # Cross-dataset relationship analysis
├── DATA_QUALITY_REPORT.md        # Cleaning & standardization audit
├── EDA_REPORT.md                 # Full exploratory data analysis report
├── FEATURE_ENGINEERING_REPORT.md # 83-feature engineering documentation
├── INTELLIGENCE_REPORT.md        # Analytical intelligence & validation report
├── run_dashboard.bat             # Windows batch launcher
├── run_dashboard.ps1             # PowerShell launcher
├── step10_project_inventory.txt  # Deliverable inventory
├── .gitignore
└── README.md
```

---

## 12. Installation and Setup

### Prerequisites
- **Python 3.10+**
- `pip`

### Install Dependencies

```bash
pip install flask requests pandas numpy scikit-learn scipy
```

*(Optionally create and activate a virtual environment first:)*

```bash
python -m venv .venv
# Windows PowerShell
.venv\Scripts\Activate.ps1
# macOS / Linux
source .venv/bin/activate
```

---

## 13. How to Run the Project

### Option 1: Direct Python Command

```bash
python -m api.app
```

### Option 2: Windows Launchers

```powershell
# PowerShell
.\run_dashboard.ps1

# Command Prompt
run_dashboard.bat
```

Once running, open your browser at:
- **BI Dashboard:** `http://127.0.0.1:5000`
- **API Health Check:** `http://127.0.0.1:5000/health`
- **Overview API:** `http://127.0.0.1:5000/api/government/overview`

### Run Automated Verification Suites

```bash
python scripts/verify_step8_dashboard.py
python scripts/verify_step9_demo_engine.py
python scripts/verify_step10_api.py
python scripts/verify_dashboard_frontend.py
```

### Rebuild Derived Analytics Datasets *(Optional)*

```bash
python scripts/build_step7_anomaly_model.py
python scripts/build_step9_demo_engine.py
python scripts/build_trends_dataset.py
python scripts/build_eda_quality_dataset.py
```

---

## 14. Application Screenshots

### Government Overview — KPIs, Multi-Stage Clearance Funnel & Scheme Outlay
![Government Overview Dashboard](screenshots/01_government_overview.png)
*Executive overview displaying 14,432 applications, ₹146.51 Cr entitlements, 80.2% straight-through rate, 1,519 caseworker queue cases, 7 low-reach districts, intake clearance funnel, and dual-axis scheme demand vs fiscal outlay.*

### Fiscal Skew — Entitlement Bands vs Beneficiary Share
![Fiscal Skew Entitlement Bands](screenshots/02_fiscal_skew_bands.png)
*Comparison of applicant share (%) against fiscal outlay (₹ Cr) across Micro, Small, Medium, and Large entitlement bands.*

### Regional Intelligence — 50-District Matrix, Low-Reach Mega-Districts & Census Context
![Regional Intelligence](screenshots/03_regional_intelligence.png)
*Ranked district application intensity per 10,000 population, 7 low-reach mega-district audit, Census 2011 literacy vs application reach scatter, and MGNREGA rural labor comparison.*

### Scheme Intelligence — Demand, Entitlement Curve, Integrity & Demographics
![Scheme Intelligence](screenshots/04_scheme_intelligence.png)
*Welfare program rankings, logarithmic benefit magnitude curve, duplicate vs verification issue rates, gender inclusivity, and age cohort distribution.*

### Financial Intelligence — Budget Concentration & Income Discrepancy
![Financial Intelligence](screenshots/05_financial_intelligence.png)
*Entitlement band budget concentration, state-level outlay totals, top 10 districts by entitlement volume, and declared vs verified income comparison.*

### Verification Intelligence — Gate Pass Rates & Isolation Forest Anomaly Bands
![Verification Intelligence](screenshots/06_verification_intelligence.png)
*Responsible AI non-punitive banner, sequential verification pass rates, unsupervised anomaly score distribution, empirical risk indicator prevalence, and top discrepancy districts.*

### Trend Analysis — 2025–2026 Application Intake & Fiscal Velocity
![Trend Analysis](screenshots/07_trend_analysis.png)
*Monthly application intake velocity with 3-month moving average, monthly entitlement outlay trajectory, clearance vs verification issue rate stability, and quarterly scheme intake dynamics.*

### Explainable Insights — Structured Evidence-Backed Governance Findings
![Explainable Insights](screenshots/08_explainable_insights.png)
*Filterable cards summarizing what was observed, supporting metrics, policy significance, recommended actions, and analytical limitations.*

### Data Quality & Governance — Cleaning Scorecard & EDA Correlation Heatmap
![Data Quality and Governance](screenshots/09_data_quality_governance.png)
*Data quality audit scorecard (4/4 raw datasets preserved, 0 operational nulls, 1,189 outliers cataloged) alongside the Pearson correlation matrix heatmap.*

### Live Citizen Integration — Real-Time Intake Stream & 3-Stage Verification
![Live Citizen Intake](screenshots/10_live_citizen_intake.png)
*Live citizen application intake view separated from historical analytics, showing Stage 1 (Validation), Stage 2 (Consistency), and status badges per submission.*

---

## 15. Future Enhancements

- Replace Census 2011 population baselines with updated decennial/projected district population figures when officially released.
- Add automated `requirements.txt` and Docker containerization for one-command deployment across environments.
- Move local demo officer fallback configuration in `api/routes.py` strictly into environment variables and add full JWT/OIDC verification with audit logging.
- Expand live PostgreSQL support and scheduled model drift monitoring for the Isolation Forest pipeline.
- Add CSV/PDF executive report export directly from each dashboard view and district dossier modal.

---

## 16. Author

**Mahalakshmi Sekar**  
GitHub: [@mahasekar126](https://github.com/mahasekar126)  
Repository: [mahasekar126/XBI](https://github.com/mahasekar126/XBI)

---

*Built with a commitment to transparent, explainable, and human-centered public governance analytics.*
