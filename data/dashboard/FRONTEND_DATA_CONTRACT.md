# XBI-Gov: Frontend Data Contract & UI Component Mapping (Step 8)

**Document Version:** 1.0.0  
**Status:** Approved & Contract-Ready ✅  
**Target Audience:** Frontend Engineers (React / Vue / Next.js / Angular)  
**Source Directory:** [`d:/BI/data/dashboard/`](file:///d:/BI/data/dashboard/)  

---

## 1. Executive Dashboard Cards (8 Primary Metric Cards)

| Card ID | Card Label | Display Metric | Subtitle / Benchmark | Source File | JSON Path | Status Badge / Color |
|---|---|---|---|---|---|---|
| `CARD_01` | **Total Applications** | `14,432` | 13,000 Unique Citizens across 10 States | `government_kpis.json` | `application_metrics.total_applications` | Neutral Blue (`#1E88E5`) |
| `CARD_02` | **Straight-Through Clearance** | `80.18%` | 11,571 applications passed all 4 gates | `government_kpis.json` | `verification_metrics.all_verifications_passed_rate` | Success Green (`#2E7D32`) |
| `CARD_03` | **Critical & High Review Cases** | `1,519` | 20 Critical + 1,499 High Review Triage | `review_queue.json` | `priority_summary` (`CRITICAL` + `HIGH`) | Alert Red (`#C62828`) |
| `CARD_04` | **Standard Review Queue** | `4,375` | 30.31% routed for routine check | `review_queue.json` | `priority_summary.STANDARD_REVIEW` | Warning Amber (`#F57F17`) |
| `CARD_05` | **Unsupervised High Anomalies** | `723` | Top 5% multivariate pre-intake outliers | `government_kpis.json` | `anomaly_metrics.high_anomaly` | Purple Warning (`#6A1B9A`) |
| `CARD_06` | **Potential Low-Reach Districts** | `7` | Pop $\ge 5	ext{M}$ with intensity $< 0.50$ | `government_kpis.json` | `regional_metrics.potential_low_reach_regions` | Orange Audit (`#EF6C00`) |
| `CARD_07` | **Authorized Welfare Entitlement** | `₹146.51 Cr` | ₹1,01,514.79 Average Benefit Entitlement | `government_kpis.json` | `financial_metrics.total_benefit_amount` | Teal Fiscal (`#00695C`) |
| `CARD_08` | **Gender Parity Ratio** | `0.952` | Four-fifths non-discriminatory compliance | `fairness_monitoring.json` | `demographic_monitoring[0].parity_ratio_vs_female` | Success Teal (`#00897B`) |

---

## 2. Visual Charts & Diagrams (8 Interactive Visualizations)

### Chart 1: Verification Integrity Funnel
* **Component Type:** Horizontal Funnel / Waterfall Bar Chart.
* **Source:** `verification_intelligence.json` $ightarrow$ `verification_funnel`.
* **Stages & Values:**
  1. `SUBMITTED`: 14,432 (100.0%)
  2. `IDENTITY_VERIFIED`: 13,746 (95.25%)
  3. `INCOME_VERIFIED`: 13,616 (94.35%)
  4. `BANK_VERIFIED`: 12,968 (89.86%)
  5. `DOCUMENT_VERIFIED`: 12,812 (88.77%)
  6. `ALL_VERIFICATIONS_PASSED`: 11,571 (80.18%)
  7. `REVIEW_QUEUE`: 2,861 (19.82%)

### Chart 2: Dual-Engine Triage Distribution
* **Component Type:** Stacked Bar / Doughnut Chart.
* **Source:** `review_queue.json` $ightarrow$ `priority_summary`.
* **Segments:**
  * `NORMAL`: 8,538 (59.16%, Green)
  * `STANDARD_REVIEW`: 4,375 (30.31%, Yellow/Amber)
  * `HIGH_REVIEW`: 1,499 (10.39%, Orange)
  * `CRITICAL_REVIEW`: 20 (0.14%, Red)

### Chart 3: Regional Application Reach Matrix
* **Component Type:** Scatter Plot ($x = 	ext{Population 2011}$, $y = 	ext{Applications per 10k pop}$).
* **Source:** `regional_dashboard.json` $ightarrow$ `districts`.
* **Visual Callout:** Highlight the 7 points in the bottom-right quadrant with red boundary circles (`potential_low_reach_flag == true`).

### Chart 4: Welfare Program Demand & Benefit Bubble Chart
* **Component Type:** Bubble Chart ($x = 	ext{Applications}$, $y = 	ext{Average Benefit}$, $	ext{Size} = 	ext{Total Benefit Outlay}$).
* **Source:** `scheme_dashboard.json` $ightarrow$ `schemes`.

### Chart 5: Benefit Entitlement Bracket Distribution
* **Component Type:** Donut / Bar Chart.
* **Source:** `financial_intelligence.json` $ightarrow$ `benefit_distribution_bands`.
* **Bands:** Micro ($<5	ext{k}$), Small ($5	ext{k}-25	ext{k}$), Medium ($25	ext{k}-100	ext{k}$), Large ($>100	ext{k}$).

### Chart 6: Anomaly Score Density Distribution
* **Component Type:** Continuous Histogram / Area Chart ($0.0 - 1.0$).
* **Threshold Lines:** 90th Percentile (`WATCH` threshold) and 95th Percentile (`HIGH_ANOMALY` threshold).

### Chart 7: State Verification Issue Heatmap
* **Component Type:** Ranked Horizontal Bar Chart.
* **Source:** `verification_intelligence.json` $ightarrow$ `verification_by_district` (aggregated by State).
* **Highlights:** Tamil Nadu (23.81%), Odisha (21.95%) vs West Bengal (18.02%), UP (17.85%).

### Chart 8: Demographic Fairness Parity Chart
* **Component Type:** Grouped Bar Chart comparing Female, Male, and Non-Binary across Low, Watch, and High Anomaly rates.
* **Source:** `fairness_monitoring.json` $ightarrow$ `demographic_monitoring`.

---

## 3. Interactive Tables (4 Core Data Tables)

### Table 1: Case Review Prioritization Queue
* **Source:** `review_queue.json` $ightarrow$ `applications`.
* **Columns:** `application_id`, `applicant_id`, `scheme_name`, `district`, `state`, `review_band`, `anomaly_band`, `priority`, `reason_codes`, `action_button`.
* **Row Status Colors:**
  * `CRITICAL_REVIEW`: Light Red background (`#FFEBEE`), bold red badge.
  * `HIGH_REVIEW`: Light Orange background (`#FFF3E0`), orange badge.
  * `STANDARD_REVIEW`: Light Yellow background (`#FFFDE7`), amber badge.
  * `NORMAL`: White background, soft green badge.
* **Interactive Features:** Filter by Priority, Filter by Scheme, Filter by District; Click to open Drawer with Anomaly Explanation.

### Table 2: 50-District Regional Intelligence Matrix
* **Source:** `regional_dashboard.json` $ightarrow$ `districts`.
* **Columns:** `regional_rank`, `district`, `state`, `application_count`, `applications_per_10000_population`, `population_2011`, `literacy_rate`, `verification_issue_rate`, `intelligence_status`.
* **Badges:**
  * `POTENTIAL_LOW_REACH`: Warning Badge ("Investigation Required").
  * `HIGH_REACH`: Success Badge ("High Intake Density").
  * `NORMAL_REACH`: Neutral Blue.
  * `DATA_LIMITED`: Grey ("Urban Statutory Exemption").

### Table 3: Flagship Schemes Performance Matrix
* **Source:** `scheme_dashboard.json` $ightarrow$ `schemes`.
* **Columns:** `scheme_id`, `scheme_name`, `application_count`, `average_benefit_amount`, `female_share`, `review_signal_rate`, `duplicate_rate`, `eligibility_rules`.

### Table 4: Structured Government Insights Feed
* **Source:** `government_insights.json` $ightarrow$ `insights`.
* **Columns:** `insight_id`, `category`, `title`, `observation`, `evidence`, `confidence`, `recommended_action`.
* **Badges by Category:** `DEMAND` (Blue), `REGIONAL` (Purple), `VERIFICATION` (Red), `LOW_REACH` (Orange), `FINANCIAL` (Teal).

---

## 4. Global Filters & UI Header Notice

### Global Filters
* **State Dropdown:** All 10 audited states (or 'All States').
* **Scheme Dropdown:** All 10 flagship welfare programs (or 'All Schemes').
* **Priority Filter:** All, Critical Review, High Review, Standard Review, Normal.

### Mandatory Header Disclaimer Banner
Every dashboard view must render a prominent top-level banner:
> **Notice:** *Demo / Synthetic Application Data combined with historical Census 2011 & MGNREGA baselines. XBI-Gov prioritizes applications for authorized human review; it never executes automated benefit denials or criminal accusations.*
