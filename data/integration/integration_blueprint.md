# XBI-Gov: Analytical Integration Blueprint (Step 3)
**Role:** Member 2 — Data Science / Government Intelligence / Dataset Analysis  
**Date:** September 2026  
**Status:** Integration Architecture Approved (Pre-Modeling)

---

## 1. Architectural Vision: Modular Star-Schema Integration

Rather than forcibly flattening four disparate datasets into a bloated, redundant, single master CSV (which would result in catastrophic join data loss and massive storage bloat), XBI-Gov adopts a **Modular Star-Schema Dimensional Lakehouse Architecture**.

This architecture keeps operational records, policy rules, and geographic context loosely coupled through lightweight, deterministic lookup dimensions.

```mermaid
flowchart TD
    subgraph Dimensions["Lookup & Dimension Tables"]
        SCH["Government Schemes Catalog\n(dim_schemes)\nPK: slug\n3,397 Policies"]
        GEO["Geographic Bridge\n(district_mapping.csv)\nPK: source_state + source_district\n50 Districts"]
        CEN["Census Demographics\n(dim_census)\nPK: state_name + district_name\n640 Districts"]
        NRG["MGNREGA Rural Performance\n(dim_mgnrega)\nPK: state_name + district_name\n740 Districts"]
    end

    subgraph FactTable["Operational Fact Table"]
        APP["Application & Verification\n(fact_applications)\nPK: application_id\n14,432 Records"]
    end

    APP -->|scheme_id (via scheme_mapping)| SCH
    APP -->|state + district| GEO
    GEO -.->|canonical_district (LEFT JOIN)| CEN
    GEO -.->|canonical_district (LEFT JOIN)| NRG

    classDef fact fill:#e1f5fe,stroke:#0288d1,stroke-width:2px;
    classDef dim fill:#f1f8e9,stroke:#558b2f,stroke-width:1.5px;
    class APP fact;
    class SCH,GEO,CEN,NRG dim;
```

---

## 2. Table-by-Table Architectural Role & Contract

### 1. Central Fact Table: `fact_applications`
* **Source:** `d:\BI\data\processed\application_verification_clean.csv`
* **Granularity:** 1 row per citizen application (14,432 rows).
* **Primary Key:** `application_id`.
* **Foreign Keys:**
  * `applicant_id` $\rightarrow$ Citizen entity.
  * `scheme_id` $\rightarrow$ Standard Scheme Code (`SCH001`–`SCH010`).
  * `state`, `district` $\rightarrow$ Geographic dimension.
* **Degenerate Dimensions / Flags:** 11 boolean integrity flags (`document_verified`, `income_verified`, `bank_verified`, `duplicate_application`, etc.).
* **Target Variables:** `fraud_risk_score` (continuous metric), `fraud_label` (review triage flag).

---

### 2. Scheme Policy Dimension: `dim_schemes`
* **Source:** `d:\BI\data\processed\government_schemes_clean.csv` + `d:\BI\data\mappings\scheme_mapping.csv`
* **Granularity:** 1 row per welfare scheme (3,397 schemes).
* **Primary Key:** `slug`.
* **Attributes:** `scheme_name`, `level` (Central/State), `scheme_category`, `eligibility`, `benefits`, `documents`.
* **Bridging Contract:** When application analysis requires policy metadata (e.g. verifying statutory income ceilings against `verified_income`), join using `scheme_mapping.csv`:
  $$\text{fact\_applications.scheme\_id} \xrightarrow{\text{scheme\_crosswalk}} \text{dim\_schemes.slug}$$

---

### 3. Geographic Dimension Bridge: `dim_geography`
* **Source:** `d:\BI\data\mappings\district_mapping.csv`
* **Granularity:** 1 row per application district (50 distinct districts).
* **Primary Key:** `source_state` + `source_district`.
* **Role:** Acts as the deterministic translation layer between modern municipal names and historical decennial/administrative registries:
  * Resolves post-2014 state renaming (`Belgaum` $\rightarrow$ `Belagavi`, `Bangalore` $\rightarrow$ `Bengaluru`, `Mysore` $\rightarrow$ `Mysuru`).
  * Resolves administrative portal typos (`VISAKHAPATANAM` $\rightarrow$ `Visakhapatnam`).
  * Flags statutory urban municipal exemptions (`Mumbai`, `Kolkata`, `Chennai`).

---

### 4. Regional Demographics Dimension: `dim_census`
* **Source:** `d:\BI\data\processed\census_clean.csv`
* **Granularity:** 1 row per Census district (640 districts).
* **Composite Key:** `state_name` + `district_name`.
* **Key Contextual Metrics:** Total population, adult literacy rate, SC/ST share, agricultural worker ratio, marginal worker percentage.
* **Analytical Purpose:** Provides the macro denominator to calculate district-level scheme penetration and vulnerability indices (SEVI).

---

### 5. Rural Labor & Economic Distress Dimension: `dim_mgnrega`
* **Source:** `d:\BI\data\processed\mgnrega_clean.csv`
* **Granularity:** 1 row per rural district (740 districts).
* **Composite Key:** `state_name` + `district_name`.
* **Key Contextual Metrics:** Average statutory daily wage rate (`avg_wage_rate_per_day_inr`), women participation rate, public works expenditure (`total_exp_lakhs_inr`), Gram Panchayats with zero spend (`gps_with_nil_exp`).
* **Analytical Purpose:** Serves as a baseline proxy for rural wage rates and local administrative capacity.

---

## 3. Reference Implementation: Safe Join Pipeline

To prevent silent data loss in future exploratory data analysis and model feature pipelines, integration joins must follow this standardized pandas recipe:

```python
import pandas as pd

def load_integrated_feature_view():
    # 1. Load Clean Datasets
    app = pd.read_csv("d:/BI/data/processed/application_verification_clean.csv")
    geo_map = pd.read_csv("d:/BI/data/mappings/district_mapping.csv")
    census = pd.read_csv("d:/BI/data/processed/census_clean.csv")
    nrega = pd.read_csv("d:/BI/data/processed/mgnrega_clean.csv")
    
    # 2. Step 1: Bridge Applications to Canonical Geography (100% Retained)
    app_geo = app.merge(
        geo_map[['source_state', 'source_district', 'canonical_state', 'canonical_district', 'mapping_type']],
        left_on=['state', 'district'],
        right_on=['source_state', 'source_district'],
        how='left'
    )
    
    # 3. Step 2: Attach Census Baseline Metrics via Canonical Keys (LEFT JOIN)
    app_census = app_geo.merge(
        census[['state_name', 'district_name', 'population', 'literate', 'sc_population', 'st_population', 'agricultural_workers']],
        left_on=['canonical_state', 'canonical_district'],
        right_on=['state_name', 'district_name'],
        how='left'
    )
    
    # 4. Step 3: Attach MGNREGA Rural Benchmarks (LEFT JOIN - Handles Urban Exceptions)
    final_view = app_census.merge(
        nrega[['state_name', 'district_name', 'avg_wage_rate_per_day_inr', 'women_persondays', 'total_exp_lakhs_inr']],
        left_on=['canonical_state', 'canonical_district'],
        right_on=['state_name', 'district_name'],
        how='left',
        suffixes=('_census', '_nrega')
    )
    
    # Verification: Zero application rows lost
    assert len(final_view) == len(app), "Integration pipeline resulted in row loss!"
    return final_view
```

---

## 4. Architectural Rules for Member 2

1. **No Data Deletion:** Never delete an application or census record simply because it lacks an immediate direct string match.
2. **Handle Urban Municipalities via Outer / Left Joins:** When merging with `mgnrega`, urban districts (`Mumbai`, `Kolkata`, `Chennai`) will legitimately produce `NaN`. Treat these as `is_urban_exempt = True` rather than imputing zero wages.
3. **Preserve Raw and Clean Baseline:** Keep `data/raw/` and `data/processed/` intact. Feature engineering scripts will read from `data/processed/` and output model training matrices to a future `data/features/` directory.
4. **Auditability:** Any feature joining must log the match rate and retain confidence levels from `district_mapping.csv`.
