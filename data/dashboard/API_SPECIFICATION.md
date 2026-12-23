# XBI-Gov: Government Intelligence API Specification (Step 8)

**Document Version:** 1.0.0  
**Status:** Approved & Contract-Ready ✅  
**Base URL:** `https://api.xbi-gov.internal/v1` (Proposed)  
**Data Status:** `DEMO_SYNTHETIC_DATA` + `historical_public_baseline` (Census 2011 & MGNREGA)  
**Author:** Member 2 — Data Science / Government Intelligence / Explainable Analytics  

---

## 1. Architectural Principles & Security Boundary

This API specification defines the contract between the **XBI-Gov Government Intelligence Data Layer** and backend/frontend application services.

### Core Governance Constraints
1. **Read-Only Analytical Surface:** All endpoints are read-only (`GET`), delivering aggregated or prioritized intelligence.
2. **Zero Automated Sanctions:** The API returns administrative review priorities and risk signals. It provides no functionality for automated benefit cancellation or denial.
3. **Protected Attribute Isolation:** Demographic indicators (`gender`, `social_category`) are exposed solely on the fairness monitoring endpoint (`/api/government/fairness`) for equity auditing.
4. **Data Lineage Transparency:** Every response payload explicitly includes `data_status: "DEMO_SYNTHETIC_DATA"` and labels structural Census 2011/MGNREGA data as `historical_public_baseline`.

---

## 2. API Endpoints Overview

| Category | Endpoint | Method | Source Dataset | Purpose |
|---|---|---|---|---|
| **Executive** | `/api/government/overview` | `GET` | `government_kpis.json` | High-level summary of intake, integrity, and fiscal impact |
| **Executive** | `/api/government/kpis` | `GET` | `government_kpis.json` | Fine-grained operational KPI indicators |
| **Regional** | `/api/government/regional` | `GET` | `regional_dashboard.json` | 50-district demographic & reach matrix |
| **Regional** | `/api/government/regional/{state}/{district}` | `GET` | `regional_dashboard.json` | Single district profile with Census & MGNREGA context |
| **Regional** | `/api/government/low-reach` | `GET` | `low_reach_regions.json` | Detailed dossiers on 7 potential low-reach mega-districts |
| **Schemes** | `/api/government/schemes` | `GET` | `scheme_dashboard.json` | 10-scheme intake performance, reach, and statutory rules |
| **Schemes** | `/api/government/schemes/{scheme_id}` | `GET` | `scheme_dashboard.json` | Deep-dive profile of a single flagship welfare program |
| **Triage** | `/api/government/review-queue` | `GET` | `review_queue.json` | Filterable, prioritized application review queue (14,432) |
| **Triage** | `/api/government/review-queue/{application_id}` | `GET` | `review_queue.json` | Individual application case dossier with priority & reason codes |
| **Anomalies** | `/api/government/anomalies` | `GET` | `anomaly_explanations.json` | Elevated intake anomaly list (1,444 cases) |
| **Anomalies** | `/api/government/anomalies/{application_id}` | `GET` | `anomaly_explanations.json` | Specific anomaly explanation with empirical trigger features |
| **Integrity** | `/api/government/verification` | `GET` | `verification_intelligence.json` | Verification gate rates, district issues, and 7-stage funnel |
| **Fiscal** | `/api/government/financial` | `GET` | `financial_intelligence.json` | Entitlement bands, scheme averages, and regional outlays |
| **Insights** | `/api/government/insights` | `GET` | `government_insights.json` | 20 structured evidence-based governance insights |
| **Fairness** | `/api/government/fairness` | `GET` | `fairness_monitoring.json` | Demographic parity tracking across gender, age, and states |
| **Governance** | `/api/government/governance` | `GET` | `governance_metadata.json` | Machine-readable ethics statement, limitations & policies |

---

## 3. Detailed Endpoint Specifications

### 3.1. Executive Overview & KPIs
#### `GET /api/government/overview`
* **Purpose:** Delivers high-level operational metrics for the primary executive landing view.
* **Query Parameters:** None.
* **Response:**
```json
{
  "status": "success",
  "data_status": "DEMO_SYNTHETIC_DATA",
  "data": {
    "total_applications": 14432,
    "unique_citizens": 13000,
    "total_benefit_amount": 1465061488,
    "straight_through_clearance_rate": 0.8018,
    "high_priority_cases": 1519,
    "low_reach_districts_identified": 7
  }
}
```

#### `GET /api/government/kpis`
* **Purpose:** Returns the complete structured KPI object for all dashboard cards.
* **Source:** `d:/BI/data/dashboard/government_kpis.json`.

---

### 3.2. Regional Intelligence
#### `GET /api/government/regional`
* **Purpose:** Retrieves application intensity, verification rates, and structural baselines for all 50 audited districts.
* **Query Parameters:**
  * `state` *(optional, string)*: Filter by state (e.g. `?state=Odisha`).
  * `status` *(optional, string)*: Filter by `intelligence_status` (`POTENTIAL_LOW_REACH`, `HIGH_REACH`, `NORMAL_REACH`, `DATA_LIMITED`).
* **Source:** `d:/BI/data/dashboard/regional_dashboard.json`.

#### `GET /api/government/regional/{state}/{district}`
* **Purpose:** Fetches a comprehensive district intelligence dossier combining application intake with Census 2011 and MGNREGA context.
* **Path Parameters:**
  * `state` *(string)*: State name (e.g. `Karnataka`).
  * `district` *(string)*: District name (e.g. `Bengaluru`).
* **Response Fields:** `application_count`, `applications_per_10000_population`, `population_2011`, `literacy_rate`, `workforce_indicator`, `mgnrega_context`, `intelligence_status`.
* **Governance Limitation:** For urban municipal corporations (`Mumbai`, `Kolkata`, `Chennai`), `mgnrega_data_available` is `false` and rural metrics are `null`. This reflects statutory exclusion, not poor performance.

#### `GET /api/government/low-reach`
* **Purpose:** Dossiers for the 7 mega-districts flagged with unusually low application intensity relative to population.
* **Source:** `d:/BI/data/dashboard/low_reach_regions.json`.
* **Governance Note:** Returns potential outreach hypotheses (kiosk availability, digital awareness); never concludes that citizens are deprived of benefits.

---

### 3.3. Scheme Intelligence
#### `GET /api/government/schemes`
* **Purpose:** Comprehensive profile of all 10 welfare programs, demographic shares, and rankings.
* **Source:** `d:/BI/data/dashboard/scheme_dashboard.json`.

#### `GET /api/government/schemes/{scheme_id}`
* **Purpose:** Single scheme deep-dive (e.g. `GET /api/government/schemes/SCH001`).
* **Response Fields:** Entitlement averages, gender shares, duplicate rates, review signal rates, and statutory rule presence.

---

### 3.4. Review Queue & Anomaly Triage
#### `GET /api/government/review-queue`
* **Purpose:** The primary operational queue for welfare administrative officers to review flagged intake cases.
* **Query Parameters:**
  * `priority` *(optional, string)*: `CRITICAL_REVIEW`, `HIGH_REVIEW`, `STANDARD_REVIEW`, `NORMAL`.
  * `scheme_id` *(optional, string)*: Filter by scheme code.
  * `district` *(optional, string)*: Filter by district name.
  * `limit` *(optional, integer, default 50)*: Pagination limit.
  * `offset` *(optional, integer, default 0)*: Pagination offset.
* **Example Response Item:**
```json
{
  "application_id": "REC004077",
  "applicant_id": "APP106294",
  "scheme_id": "SCH003",
  "scheme_name": "PMAY-Gramin",
  "state": "Maharashtra",
  "district": "Pune",
  "review_band": "HIGH",
  "anomaly_band": "HIGH_ANOMALY",
  "anomaly_score": 0.8124,
  "anomaly_percentile": 96.84,
  "reason_codes": "INCOME_VERIFICATION_GAP | DUPLICATE_APPLICATION_SIGNAL",
  "priority": "CRITICAL_REVIEW"
}
```

#### `GET /api/government/anomalies/{application_id}`
* **Purpose:** Explainability endpoint delivering empirical triggers for an individual anomaly case.
* **Source:** `d:/BI/data/dashboard/anomaly_explanations.json`.

---

### 3.5. Verification, Financial, Insights, Fairness & Governance
* `GET /api/government/verification`: Returns the 7-stage verification funnel and issue rates by district/scheme.
* `GET /api/government/financial`: Returns entitlement bracket distributions (Micro, Small, Medium, Large) and fiscal outlays.
* `GET /api/government/insights`: Returns 20 evidence-backed insights with explicit confidence and recommended actions.
* `GET /api/government/fairness`: Returns demographic equity metrics across gender cohorts (80% four-fifths rule), age brackets, and states.
* `GET /api/government/governance`: Returns the official system ethics statement, data limitations, and human-in-the-loop policies.
