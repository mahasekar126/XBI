# XBI-Gov: Dataset Relationship & Key Mapping Report (Step 3)
**Role:** Member 2 — Data Science / Government Intelligence / Dataset Analysis  
**Date:** September 2026  
**Status:** Step 3 (Key Mapping & Integration Readiness) Completed

---

## 1. Dataset Overview & Granularity

Before analyzing relational linkages, each dataset's atomic unit of analysis (granularity) must be established:

| Dataset | Granularity / Grain | Primary Entity Represented | Total Rows | Total Columns | Canonical Grain Definition |
|---|---|---|---|---|---|
| **`government_schemes_clean.csv`** | **Scheme-level** | Welfare Policy / Scheme | 3,397 | 10 | Exactly 1 record per distinct welfare policy scheme. |
| **`mgnrega_clean.csv`** | **District-level** | Rural District Annual Performance | 740 | 30 | Exactly 1 record per administrative district in a reporting financial year. |
| **`census_clean.csv`** | **District-level** | Decennial Socioeconomic Demographics | 640 | 118 | Exactly 1 record per 2011 Census administrative district. |
| **`application_verification_clean.csv`** | **Application-level** | Citizen Scheme Application Filing | 14,432 | 30 | Exactly 1 record per submitted welfare benefit application. |

---

## 2. Column Roles & Candidate Key Inspection Table

Every column across all four cleaned datasets was empirically audited for role, uniqueness, and missingness:

| Dataset | Column | Role | Unique? | Missing? | Structural Notes |
|---|---|---|---|---|---|
| **government_schemes** | `slug` | **Primary Key** | **Yes (3,397/3,397)** | **0** | Unique URL-safe alphanumeric slug; natural candidate key |
| government_schemes | `scheme_name` | Alternate Key | **Yes (3,397/3,397)** | 0 | Policy title; unique across catalog after Step 2 cleaning |
| government_schemes | `level` | Attribute | No (2 unique) | 0 | `State` (2,856) or `Central` (541) |
| government_schemes | `scheme_category` | Attribute | No (210 unique) | 0 | Functional government domain |
| government_schemes | `details` | Attribute | No | 0 | Unstructured narrative policy mandate |
| government_schemes | `benefits` | Attribute | No | 0 | Entitlement text with INR ₹ amounts |
| government_schemes | `eligibility` | Attribute | No | 0 | Statutory criteria (age, income limits, caste) |
| government_schemes | `documents` | Attribute | No | 11 | Required KYC document list (structural nulls allowed) |
| government_schemes | `application` | Attribute | No | 2 | Application procedure instructions |
| government_schemes | `tags` | Attribute | No | 29 | Keyword search tags |
| **mgnrega** | `state_name` + `district_name` | **Primary Key (Composite)**| **Yes (740/740)** | **0** | `district_name` alone repeats (736 unique); composite key is mandatory |
| mgnrega | `state_name` | Geographic Key | No (34 unique) | 0 | Title-cased State/UT |
| mgnrega | `district_name` | Geographic Key | No (736 unique) | 0 | Title-cased District name |
| mgnrega | `total_job_cards_issued` | Measure | No | 0 | Cumulative registration count |
| mgnrega | `total_active_workers` | Measure | No | 0 | Active rural workforce pool |
| mgnrega | `women_persondays` | Measure | No | 0 | Inclusion metric |
| mgnrega | `avg_wage_rate_per_day_inr`| Measure | No | 0 | Statutory daily wage rate (Rs.) |
| mgnrega | `total_exp_lakhs_inr` | Measure | No | 0 | Aggregate public works expenditure (Lakhs) |
| mgnrega | `completed_works` | Measure | No | 0 | Work delivery output |
| mgnrega | `gps_with_nil_exp` | Measure | No | 0 | Inactive Gram Panchayat count |
| **census** | `district_code` | **Primary Key** | **Yes (640/640)** | **0** | Official 2011 Census administrative district integer code |
| census | `state_name` + `district_name` | Alternate Key (Composite) | **Yes (640/640)** | **0** | Natural composite geographic candidate key |
| census | `state_name` | Geographic Key | No (35 unique) | 0 | Title-cased State name (`Odisha` modernized) |
| census | `district_name` | Geographic Key | No (634 unique) | 0 | Title-cased District name |
| census | `population` | Measure | No | 0 | Total resident population denominator |
| census | `male_population` / `female_` | Measure | No | 0 | Gender demographic counts |
| census | `literate` | Measure | No | 0 | Education baseline |
| census | `sc_population` / `st_` | Measure | No | 0 | Social inclusion denominators |
| census | `total_workers` | Measure | No | 0 | Aggregate labor force |
| census | `agricultural_workers` | Measure | No | 0 | Farm wage laborer population |
| **application_verification** | `application_id` | **Primary Key** | **Yes (14,432/14,432)** | **0** | Unique application identifier (`APP000001` to `APP014432`) |
| application_verification | `applicant_id` | **Applicant Key / FK** | No (13,000 unique) | 0 | Citizen ID; 1,432 applications are repeat citizen filings |
| application_verification | `scheme_id` | **Scheme Key / FK** | No (10 unique) | 0 | Standard scheme code (`SCH001` to `SCH010`) |
| application_verification | `scheme_name` | Attribute | No (10 unique) | 0 | Program common name |
| application_verification | `state` | Geographic Key | No (10 unique) | 0 | Applicant State |
| application_verification | `district` | Geographic Key | No (50 unique) | 0 | Applicant District |
| application_verification | `application_date` | **Date Key** | No (707 unique) | 0 | ISO `YYYY-MM-DD` filing date |
| application_verification | `declared_income` | Measure | No | 0 | Self-reported income (INR) |
| application_verification | `verified_income` | Measure | No | 0 | Official verified income (INR) |
| application_verification | `benefit_amount` | Measure | No | 0 | Requested benefit value (INR) |
| application_verification | `document_verified` etc. | Attribute (Boolean) | No (2 unique) | 0 | 11 Verification / Anomaly status flags (`True`/`False`) |
| application_verification | `fraud_risk_score` | Measure | No | 0 | Continuous risk metric (0.0 to 100.0) |
| application_verification | `fraud_label` | Attribute (Target) | No (2 unique) | 0 | Binary review flag (0 = Valid, 1 = Review Required) |

---

## 3. Confirmed Conceptual & Empirical Relationships

The empirical relationship types between pairs of datasets are defined as follows:

### A. Government Schemes $\rightarrow$ Applications
* **Relationship Type:** **One-to-Many ($1:N$)**
* **Empirical Behavior:** One policy scheme in the catalog receives multiple applications. In the operational dataset, each of the 10 represented schemes receives between 1,379 and 1,526 applications.
* **Join Key:**
  * Direct key join (`scheme_id` $\leftrightarrow$ `slug`) is currently **0%** because `government_schemes` uses URL slugs while `applications` uses `SCH001`–`SCH010`.
  * Direct exact title match (`scheme_name` $\leftrightarrow$ `scheme_name`) yields **10.36%** (1,495 applications for *Kisan Credit Card*).
  * With `scheme_mapping.csv`, all 10 schemes map with 100% semantic coverage to catalog entries.

### B. Citizen $\rightarrow$ Applications
* **Relationship Type:** **One-to-Many ($1:N$)**
* **Empirical Behavior:** 13,000 unique applicants generate 14,432 applications:
  * 12,249 citizens submitted exactly 1 application.
  * 294 citizens submitted 2 applications across *different* schemes (`valid_repeat_record`).
  * 457 citizens submitted multiple applications for the *same* scheme (totalling 2,183 applications, perfectly matching `duplicate_application = True`).

### C. District Dimension $\rightarrow$ Applications
* **Relationship Type:** **One-to-Many ($1:N$)**
* **Empirical Behavior:** Exactly 50 geographic districts (5 per state across 10 states) host the 14,432 applications (averaging ~288 applications per district).

### D. Census 2011 $\leftrightarrow$ MGNREGA
* **Relationship Type:** **Many-to-Many ($M:N$) / Historical Administrative Asymmetry**
* **Empirical Behavior:**
  * 499 districts match directly on `state_name + district_name` (77.97% of Census, 67.43% of MGNREGA).
  * 141 Census districts do not match directly because of district renaming (e.g. Allahabad $\rightarrow$ Prayagraj) or municipal aggregation.
  * 241 MGNREGA districts do not match directly because of new districts created between 2011 and 2024 (e.g., NTR district in AP, Amroha in UP).
  * Therefore, joining Census and MGNREGA directly on raw string equality leads to massive data loss. They must connect through a **Canonical District Dimension**.

---

## 4. Geographic Relationships & Matchability Metrics

Pairwise geographic matchability using raw composite keys (`state + district`):

```
┌───────────────────────────────┐
│     Census 2011 (640 dists)   │
└──────────────┬────────────────┘
               │
       499 Direct Matches (77.97% of Census, 67.43% of MGNREGA)
               │
┌──────────────┴────────────────┐
│      MGNREGA (740 dists)      │
└───────────────────────────────┘
```

```
┌────────────────────────────────────────────────────────┐
│         Applications Dataset (50 dists, 14,432 apps)   │
└──────────────┬──────────────────────────┬──────────────┘
               │                          │
      34 / 50 Districts          36 / 50 Districts
     (9,881 / 14,432 apps)      (10,464 / 14,432 apps)
       Match Rate: 68.47%         Match Rate: 72.51%
               │                          │
               ↓                          ↓
    ┌──────────────────────┐   ┌──────────────────────┐
    │     Census 2011      │   │       MGNREGA        │
    └──────────────────────┘   └──────────────────────┘
```

### Detailed Breakdown of Unmatched Application Records
* **Census Unmatched (16 districts / 4,551 applications, 31.53%):**
  1. *Linguistic / Historical Renaming (3 districts):* `Belagavi` (Belgaum), `Bengaluru` (Bangalore), `Mysuru` (Mysore).
  2. *Spelling / Honorifics (2 districts):* `Nellore` (Sri Potti Sriramulu Nellore), `Howrah` (Haora), `Trichy` (Tiruchirappalli).
  3. *Urban Centers / Post-2011 Bifurcations (11 districts):* `Tirupati`, `Vijayawada`, `Hubli`, `Mangaluru`, `Bhubaneswar`, `Rourkela`, `Kanpur`, `Asansol`, `Durgapur`, `Siliguri`.
* **MGNREGA Unmatched (14 districts / 3,968 applications, 27.49%):**
  1. *Statutory Urban Exceptions (3 districts / 864 applications):* `Mumbai`, `Kolkata`, `Chennai` are 100% municipal corporations with zero rural areas and zero MGNREGA operations.
  2. *Portal Typo (1 district):* `Visakhapatnam` is recorded as `VISAKHAPATANAM` in MGNREGA.
  3. *Urban Centers / Subdivisions (10 districts):* `Vijayawada`, `Hubli`, `Mangaluru`, `Bhubaneswar`, `Rourkela`, `Trichy`, `Kanpur`, `Asansol`, `Durgapur`, `Siliguri`.

All 50 districts have been mapped with verified canonical equivalents in [district_mapping.csv](file:///d:/BI/data/mappings/district_mapping.csv).

---

## 5. Scheme Relationships & Matchability Metrics

| Metric | Measured Value | Analysis & Resolution |
|---|---|---|
| **Total Applications** | 14,432 | Evaluates citizen applications across 10 schemes |
| **Unique App Scheme IDs** | 10 (`SCH001`–`SCH010`) | Standardized administrative codes |
| **Unique Catalog Scheme Slugs** | 3,397 | Scraped web portal slugs (e.g. `ira-wrflsncs`) |
| **Direct Scheme ID Matches** | **0 (0.00%)** | `SCH001` does not exist literally in `slug` column |
| **Direct Scheme Name Matches** | **1,495 (10.36%)** | Only `Kisan Credit Card` matches letter-for-letter |
| **Semantic Catalog Coverage** | **10 / 10 (100.00%)** | All 10 schemes exist under formal gazetted titles |

### Formal Catalog Title Crosswalk

| App Scheme ID | App Scheme Name | Formal Catalog Scheme Name | Catalog Slug | Category |
|---|---|---|---|---|
| `SCH001` | PM-KISAN | Pradhan Mantri Kisan Samman Nidhi | `pm-kisan` | Agriculture, Rural & Environment |
| `SCH002` | MGNREGA Wage Support | Mahatma Gandhi National Rural Employment Guarantee Act | `mgnrega` | Skills & Employment |
| `SCH003` | PMAY-Gramin | Pradhan Mantri Awaas Yojana - Gramin | `pmay-g` | Housing & Shelter |
| `SCH004` | Ujjwala Yojana | Pradhan Mantri Ujjwala Yojana | `pmuy` | Utility & Sanitation |
| `SCH005` | PM-JAY (Ayushman Bharat) | Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana | `pm-jay` | Health & Wellness |
| `SCH006` | National Old Age Pension | Indira Gandhi National Old Age Pension Scheme | `ignoaps` | Social welfare & Empowerment |
| `SCH007` | Sukanya Samriddhi | Sukanya Samriddhi Yojana | `ssy` | Banking, Financial Services |
| `SCH008` | PM Awas Urban | Pradhan Mantri Awas Yojana - Urban (PMAY-U) | `pmay-u` | Housing & Shelter |
| `SCH009` | Kisan Credit Card | Kisan Credit Card | `kcc` | Agriculture, Banking & Financial |
| `SCH010` | National Scholarship | National Scholarship Portal - Central Sector Schemes | `nsp-css` | Education & Learning |

---

## 6. Integration Risks & Analytical Caveats

1. **Risk of Silent Data Loss via Direct Joins:**
   Running an inner join between `applications` and `census` on raw state/district strings drops **31.5% of applications**. An inner join with `mgnrega` drops **27.5% of applications**. All integration queries must use the `district_mapping` crosswalk.
2. **False Assumptions Regarding Urban MGNREGA:**
   Treating missing MGNREGA records for `Mumbai`, `Kolkata`, or `Chennai` as zero-performance or failure is an analytical error. These are statutorily exempt municipal corporations.
3. **Historical Demographic Drift (2011 vs. 2026):**
   Census 2011 provides valuable structural denominators (literacy rate, SC/ST proportion, agricultural worker ratios), but does not represent real-time 2026 population counts.
4. **Parent vs. Bifurcated District Equivalence:**
   Attributing 2011 Chittoor demographics to 2026 Tirupati district is an approximation (`parent_district` mapping). It must be flagged with `medium` or `high` confidence tags in analytical outputs.

---

## 7. Integration Recommendation

* **Do NOT Create a Single Giant Merged Flat CSV:**
  Merging 118 Census columns, 30 MGNREGA columns, 10 Scheme columns, and 30 Application columns into a single table produces a bloated table (>180 columns) with severe redundancy, duplicate demographic rows across 14,432 applications, and null values for urban districts.
* **Adopt a Star-Schema Analytical Lakehouse Architecture:**
  1. Keep `application_verification_clean.csv` as the central **Fact Table**.
  2. Maintain `government_schemes_clean.csv` as the **Scheme Dimension Table** (joined on-demand via `scheme_mapping.csv`).
  3. Maintain a centralized **Geographic Bridge Dimension** (`district_mapping.csv`) connecting the Fact Table to:
     * `census_clean.csv` (Regional Demographic Context Dimension)
     * `mgnrega_clean.csv` (Rural Labor & Distress Dimension)
