# XBI-Gov: Government Intelligence API Documentation (Step 10)

**Framework:** Python + Flask  
**Version:** 1.0.0  
**Base URL:** `http://127.0.0.1:5000`  
**Status:** Contract-Ready & Validated ✅  
**Data Sources:** `d:/BI/data/dashboard/` (Step 8 Verified Assets)  

---

## 1. Quickstart & Server Setup

### Prerequisites
* Python 3.10+
* Flask (Installed)

### Start the Local API Server
From the project root:
```powershell
cd D:\BI
python -m api.app
```

The server starts at `http://127.0.0.1:5000` with cached in-memory intelligence assets.

---

## 2. Health & Service Status

### `GET /health`
* **Purpose:** Basic health and uptime check for API consumers and container probes.
* **Sample PowerShell Request:**
```powershell
Invoke-RestMethod -Uri http://127.0.0.1:5000/health
```
* **Sample Response:**
```json
{
  "service": "XBI-Gov Government Intelligence API",
  "status": "healthy",
  "version": "1.0.0"
}
```

---

## 3. The 16 Government Intelligence Endpoints

| Category | HTTP Method & Path | Query Parameters | Description |
|---|---|---|---|
| **Executive** | `GET /api/government/overview` | None | High-level operational summary (intake, clearance, financial outlay) |
| **Executive** | `GET /api/government/kpis` | None | Complete structured KPI indicator tree for metric cards |
| **Regional** | `GET /api/government/regional` | `state`, `status` | 50-district demographic & application reach matrix |
| **Regional** | `GET /api/government/regional/{state}/{district}` | None | Single district dossier with Census 2011 & MGNREGA baselines |
| **Regional** | `GET /api/government/low-reach` | None | 7 mega-districts flagged with low application intensity |
| **Schemes** | `GET /api/government/schemes` | None | 10 flagship welfare programs with demographic shares and rankings |
| **Schemes** | `GET /api/government/schemes/{scheme_id}` | None | Deep-dive profile of a single welfare program (e.g. `SCH001`) |
| **Triage** | `GET /api/government/review-queue` | `priority`, `scheme_id`, `district`, `state`, `limit`, `offset`, `page` | Filterable, paginated case review queue (14,432 cases) |
| **Triage** | `GET /api/government/review-queue/{application_id}` | None | Single case study dossier with priority tier and reason codes |
| **Anomalies** | `GET /api/government/anomalies` | `anomaly_band`, `limit`, `offset` | Filterable list of 1,444 elevated multivariate intake outliers |
| **Anomalies** | `GET /api/government/anomalies/{application_id}` | None | Detailed anomaly explanation with empirical trigger features |
| **Integrity** | `GET /api/government/verification` | None | 7-stage verification funnel and issue rates by district and scheme |
| **Fiscal** | `GET /api/government/financial` | None | Entitlement bands (Micro, Small, Medium, Large) and fiscal outlays |
| **Insights** | `GET /api/government/insights` | `category` | 20 structured evidence-based insights with recommended actions |
| **Fairness** | `GET /api/government/fairness` | None | Demographic parity tracking across gender, age cohorts, and states |
| **Governance** | `GET /api/government/governance` | None | Machine-readable ethics statement, limitations, and policies |

---

## 4. Query Parameters & Usage Guide

### A. Regional Filtering (`/api/government/regional`)
* `state`: Filter by state name (case-insensitive). Example: `?state=Odisha`
* `status`: Filter by status badge (`POTENTIAL_LOW_REACH`, `HIGH_REACH`, `NORMAL_REACH`, `DATA_LIMITED`).
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/government/regional?state=Odisha"
```

### B. Review Queue Triage (`/api/government/review-queue`)
* `priority`: `CRITICAL_REVIEW`, `HIGH_REVIEW`, `STANDARD_REVIEW`, `NORMAL`
* `scheme_id`: Filter by scheme code (e.g. `SCH009` for Kisan Credit Card)
* `district`: Filter by district name (e.g. `Udaipur`)
* `limit`: Page size (default 50, maximum 500)
* `offset`: Row offset (default 0)
* `page`: 1-indexed page number (convenience alternative to `offset`)
```powershell
# Get top 10 Critical Review cases
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/government/review-queue?priority=CRITICAL_REVIEW&limit=10"
```

### C. Anomalies Filtering (`/api/government/anomalies`)
* `anomaly_band`: `HIGH_ANOMALY` (top 5%) or `WATCH` (top 5-10%)
* `limit`, `offset`: Pagination controls
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/government/anomalies?anomaly_band=HIGH_ANOMALY&limit=20"
```

### D. Insights Category (`/api/government/insights`)
* `category`: `DEMAND`, `REGIONAL`, `VERIFICATION`, `LOW_REACH`, `FINANCIAL`
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/government/insights?category=DEMAND"
```

---

## 5. Detail Endpoints & Error Handling

### District Detail Example
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/government/regional/Karnataka/Bengaluru"
```

### Single Case Detail Example
```powershell
Invoke-RestMethod -Uri "http://127.0.0.1:5000/api/government/review-queue/REC003645"
```

### Error Response (HTTP 404)
If an entity is not found, the API returns a structured JSON payload without exposing stack traces:
```json
{
  "status": "error",
  "message": "Application 'REC999999' not found in review queue"
}
```

---

## 6. Cross-Origin Resource Sharing (CORS)

* Enabled for all frontend development servers (`Access-Control-Allow-Origin: *`).
* Safe for local React, Vue, Next.js, and Angular dashboard development.
* Supports standard `GET` and preflight `OPTIONS` requests.

---

## 7. Governance, Ethics & Responsible AI Controls

1. **Mandatory Human-in-the-Loop:** Every prioritized application is queued for authorized human caseworker review. The API contains no endpoints for automated sanction or benefit termination.
2. **Zero Prohibited Terms:** Strictly absent from all JSON responses: *fraudulent, guilty, criminal, automatic rejection, automatically reject, deny benefit*.
3. **Data Lineage Disclosures:** All payloads declare `data_status: "DEMO_SYNTHETIC_DATA"`. Decennial Census 2011 and MGNREGA datasets are clearly labeled as `historical_public_baseline`.
4. **Privacy & Masking:** Identifiers are demonstration keys (e.g. `APP109714`, `REC003645`). No raw account numbers or personal citizen identities are exposed.
