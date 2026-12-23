# XBI-Gov: Dataset Relationships & Integration Guide
**Role:** Member 2 — Data Science / Government Intelligence / Dataset Analysis  
**Date:** September 2026  
**Status:** Audit & Feasibility Phase (Pre-Merge / Pre-Development)

---

## 1. Relational Architecture & Entity-Relationship Map

The XBI-Gov data ecosystem spans four key data sources ranging from macro socioeconomic aggregates to micro operational citizen records. Below is the relational architecture demonstrating how these datasets interact:

```mermaid
erDiagram
    SCHEMES_CATALOG {
        string slug PK "Unique scheme slug"
        string scheme_name "Full policy title"
        string details "Policy objectives"
        string benefits "Entitlements"
        string eligibility "Eligibility criteria text"
        string level "Central / State"
        string schemeCategory "Domain category"
    }

    APPLICATIONS_VERIFICATION {
        string Application_ID PK "Unique Application ID"
        string Applicant_ID FK "Citizen ID"
        string Scheme_ID FK "Standard Scheme ID (SCH001-SCH010)"
        string Scheme_Name "Common Scheme Name"
        string State FK "Applicant State"
        string District FK "Applicant District"
        float Declared_Income "Self-reported income"
        float Verified_Income "Official verified income"
        int Document_Verified "KYC document check"
        int Identity_Verified "Aadhaar / ID check"
        int Income_Verified "Income consistency flag"
        int Bank_Verified "Account check"
        int Duplicate_Application "Duplicate flag"
        string Bank_Account_ID "Bank Account Hash"
        string Address_ID "Address Hash"
        float Fraud_Risk_Score "Continuous Risk Metric"
        int Fraud_Label "Authority Review Flag"
    }

    MGNREGA_DISTRICT {
        string state_name PK,FK "State Name (34 States/UTs)"
        string district_name PK,FK "District Name (708 Districts)"
        int Total_Workers "Total registered workers"
        int Active_Workers "Active worker count"
        float Women_Persondays "Women participation"
        float Average_Wage_Rate "Statutory daily wage"
        float Total_Exp_Lakhs "Total public expenditure"
        int Completed_Works "Total works finished"
    }

    CENSUS_DISTRICT {
        int District_Code PK "Census District Code"
        string State_Name FK "State Name (35 States/UTs)"
        string District_Name FK "District Name (640 Districts)"
        int Population "Total Population"
        int Literate "Literate count"
        int SC "Scheduled Caste count"
        int ST "Scheduled Tribe count"
        int Workers "Total workforce"
        int Agricultural_Workers "Farm labor"
    }

    SCHEME_CROSSWALK {
        string Scheme_ID PK,FK "SCH001 to SCH010"
        string Catalog_Slug FK "Matching slug in updated_data.csv"
        string Catalog_Scheme_Name "Formal catalog scheme name"
    }

    DISTRICT_LOOKUP {
        string App_District PK "District in Applications CSV"
        string App_State "State in Applications CSV"
        string Census_District_Name "District name in Census 2011"
        string NREGA_District_Name "District name in NREGA"
        string Status "Direct Match / Historical Alias / Split / Urban"
    }

    APPLICATIONS_VERIFICATION ||--o| SCHEME_CROSSWALK : "maps via Scheme_ID"
    SCHEME_CROSSWALK ||--|| SCHEMES_CATALOG : "resolves into catalog"
    APPLICATIONS_VERIFICATION }o--|| DISTRICT_LOOKUP : "resolves via District + State"
    DISTRICT_LOOKUP ||--o| MGNREGA_DISTRICT : "links to rural metrics"
    DISTRICT_LOOKUP ||--o| CENSUS_DISTRICT : "links to demographic baseline"
```

---

## 2. Common Fields & Key Compatibility Analysis

| Key Candidate | Present in Schemes (`updated_data.csv`) | Present in MGNREGA (`NREGA (1).csv`) | Present in Census (`india-districts-2011`) | Present in Applications (`XBI_Gov_Applications_Fraud`) | Join Feasibility |
|---|---|---|---|---|---|
| **State** | Implicit in text/tags | `state_name` (34 states) | `State Name` (35 states) | `State` (10 states) | **High (Direct join after 1 alias)** |
| **District** | Absent | `district_name` (708 dists) | `District name` (640 dists) | `District` (50 dists) | **High with District Lookup Table** |
| **Scheme_ID** | Absent (uses `slug`) | N/A (MGNREGA only) | Absent | `Scheme_ID` (`SCH001`–`SCH010`) | **Requires 10-row Scheme Crosswalk** |
| **Scheme_Name** | `scheme_name` (3,397) | Implicit (MGNREGA) | Absent | `Scheme_Name` (10 schemes) | **Requires Name Normalization** |
| **Applicant_ID** | Absent | Absent | Absent | `Applicant_ID` (`CIT000001`+) | **Internal to Dataset D** |
| **Application_ID**| Absent | Absent | Absent | `Application_ID` (`APP000001`+) | **Internal to Dataset D** |

---

## 3. Detailed Cross-Dataset Join Audit

### A. State-Level Compatibility (Dataset D $\leftrightarrow$ Datasets B & C)
* **Dataset D State List (10 States):** Andhra Pradesh, Bihar, Karnataka, Madhya Pradesh, Maharashtra, Odisha, Rajasthan, Tamil Nadu, Uttar Pradesh, West Bengal.
* **Match with Dataset B (MGNREGA):**
  * 10 out of 10 match directly (100% join success).
  * Syntax note: Ensure both sides are trimmed and converted to uppercase.
* **Match with Dataset C (Census 2011):**
  * 9 out of 10 match directly.
  * **Naming Inconsistency:** In the 2011 Census, the state of Odisha is cataloged under its former official spelling `ORISSA`.
  * **Required Rule:** When joining Census on State, apply:
    $$\text{Census State} = \begin{cases} \text{'ORISSA'}, & \text{if State} = \text{'ODISHA'} \\ \text{UPPER}(\text{State}), & \text{otherwise} \end{cases}$$

---

### B. District-Level Compatibility (Dataset D $\leftrightarrow$ Datasets B & C)
Dataset D samples citizens across 50 districts (5 representative districts per state).

#### Direct Match Baseline
* **To MGNREGA (`NREGA (1).csv`):** 36 out of 50 match directly (72%).
* **To Census 2011 (`india-districts-census-2011.csv`):** 34 out of 50 match directly (68%).

#### Root Causes of Mismatches & Required Mappings
1. **Linguistic & Administrative Spelling Updates (Modernized Post-2011):**
   * `Bengaluru` (App) $\leftrightarrow$ `Bangalore` (Census 2011) $\leftrightarrow$ `BENGALURU` (NREGA)
   * `Belagavi` (App) $\leftrightarrow$ `Belgaum` (Census 2011) $\leftrightarrow$ `BELAGAVI` (NREGA)
   * `Mysuru` (App) $\leftrightarrow$ `Mysore` (Census 2011) $\leftrightarrow$ `MYSURU` (NREGA)
   * `Howrah` (App) $\leftrightarrow$ `Haora` (Census 2011) $\leftrightarrow$ `HOWRAH` (NREGA)
   * `Trichy` (App) $\leftrightarrow$ `Tiruchirappalli` (Census 2011) $\leftrightarrow$ `TIRUCHIRAPPALLI` (NREGA)
   * `Visakhapatnam` (App) $\leftrightarrow$ `Visakhapatnam` (Census 2011) $\leftrightarrow$ `VISAKHAPATANAM` (NREGA typo in administrative portal)
2. **Urban Agglomerations vs. Rural MGNREGA Mandates:**
   * `Mumbai` (Maharashtra) and `Kolkata` (West Bengal) are 100% municipal urban districts.
   * *Status:* By statutory design, MGNREGA is restricted to rural areas. These districts correctly have **zero** rows in `NREGA (1).csv`. Any join with NREGA must use a `LEFT JOIN` where urban districts result in `NULL` (or 0) for rural employment metrics.
3. **District Splits and Urban/Rural Bifurcations:**
   * `Kanpur` (App) corresponds to two Census/NREGA districts: `Kanpur Nagar` (Urban) and `Kanpur Dehat` (Rural).
   * `Hubli` (App) is part of the `Dharwad` administrative district in Census and NREGA.
   * `Mangaluru` (App) is the headquarters of `Dakshina Kannada` district.
   * `Bhubaneswar` (App) is situated in `Khordha` district.
   * `Rourkela` (App) is situated in `Sundargarh` district.
   * `Asansol` and `Durgapur` (App) were historically in `Bardhaman` (now `Paschim Bardhaman`).
   * `Siliguri` (App) is administered as `Siliguri Mahakuma Parisad` in NREGA / Darjeeling in Census.
   * `Tirupati` (App) was bifurcated in 2022 from `Chittoor` district.
   * `Vijayawada` (App) was bifurcated in 2022 from `Krishna` district.

#### Complete 50-District Integration Reference Table

| State | App District | Census 2011 Equivalent | MGNREGA Equivalent | Join Status |
|---|---|---|---|---|
| **Andhra Pradesh** | Guntur | Guntur | GUNTUR | Exact Match |
| Andhra Pradesh | Nellore | Sri Potti Sriramulu Nellore | NELLORE | Alias Match |
| Andhra Pradesh | Tirupati | Chittoor (pre-2022 parent) | TIRUPATI | Modernized Match |
| Andhra Pradesh | Vijayawada | Krishna (pre-2022 parent) | KRISHNA | Parent Taluk Match |
| Andhra Pradesh | Visakhapatnam | Visakhapatnam | VISAKHAPATANAM | Spelling Match |
| **Bihar** | Bhagalpur | Bhagalpur | BHAGALPUR | Exact Match |
| Bihar | Darbhanga | Darbhanga | DARBHANGA | Exact Match |
| Bihar | Gaya | Gaya | GAYA | Exact Match |
| Bihar | Muzaffarpur | Muzaffarpur | MUZAFFARPUR | Exact Match |
| Bihar | Patna | Patna | PATNA | Exact Match |
| **Karnataka** | Belagavi | Belgaum | BELAGAVI | Linguistic Alias |
| Karnataka | Bengaluru | Bangalore | BENGALURU | Linguistic Alias |
| Karnataka | Hubli | Dharwad | DHARWAD | Parent District |
| Karnataka | Mangaluru | Dakshina Kannada | DAKSHINA KANNADA | Parent District |
| Karnataka | Mysuru | Mysore | MYSURU | Linguistic Alias |
| **Madhya Pradesh** | Bhopal | Bhopal | BHOPAL | Exact Match |
| Madhya Pradesh | Gwalior | Gwalior | GWALIOR | Exact Match |
| Madhya Pradesh | Indore | Indore | INDORE | Exact Match |
| Madhya Pradesh | Jabalpur | Jabalpur | JABALPUR | Exact Match |
| Madhya Pradesh | Ujjain | Ujjain | UJJAIN | Exact Match |
| **Maharashtra** | Aurangabad | Aurangabad | AURANGABAD | Exact Match |
| Maharashtra | Mumbai | Mumbai / Mumbai Suburban | *None (100% Urban)* | Urban Exception |
| Maharashtra | Nagpur | Nagpur | NAGPUR | Exact Match |
| Maharashtra | Nashik | Nashik | NASHIK | Exact Match |
| Maharashtra | Pune | Pune | PUNE | Exact Match |
| **Odisha** | Bhubaneswar | Khordha | KHORDHA | Parent District |
| Odisha | Cuttack | Cuttack | CUTTACK | Exact Match |
| Odisha | Puri | Puri | PURI | Exact Match |
| Odisha | Rourkela | Sundargarh | SUNDARGARH | Parent District |
| Odisha | Sambalpur | Sambalpur | SAMBALPUR | Exact Match |
| **Rajasthan** | Ajmer | Ajmer | AJMER | Exact Match |
| Rajasthan | Jaipur | Jaipur | JAIPUR | Exact Match |
| Rajasthan | Jodhpur | Jodhpur | JODHPUR | Exact Match |
| Rajasthan | Kota | Kota | KOTA | Exact Match |
| Rajasthan | Udaipur | Udaipur | UDAIPUR | Exact Match |
| **Tamil Nadu** | Chennai | Chennai | *None (100% Urban)* | Urban Exception |
| Tamil Nadu | Coimbatore | Coimbatore | COIMBATORE | Exact Match |
| Tamil Nadu | Madurai | Madurai | MADURAI | Exact Match |
| Tamil Nadu | Salem | Salem | SALEM | Exact Match |
| Tamil Nadu | Trichy | Tiruchirappalli | TIRUCHIRAPPALLI | Common Abbreviation |
| **Uttar Pradesh** | Agra | Agra | AGRA | Exact Match |
| Uttar Pradesh | Kanpur | Kanpur Nagar | KANPUR NAGAR | Split City Unit |
| Uttar Pradesh | Lucknow | Lucknow | LUCKNOW | Exact Match |
| Uttar Pradesh | Meerut | Meerut | MEERUT | Exact Match |
| Uttar Pradesh | Varanasi | Varanasi | VARANASI | Exact Match |
| **West Bengal** | Asansol | Bardhaman | PASCHIM BARDHAMAN | Parent Sub-division |
| West Bengal | Durgapur | Bardhaman | PASCHIM BARDHAMAN | Parent Sub-division |
| West Bengal | Howrah | Haora | HOWRAH | Phonetic Alias |
| West Bengal | Kolkata | Kolkata | *None (100% Urban)* | Urban Exception |
| West Bengal | Siliguri | Darjeeling | SILIGURI MAHAKUMA PARISAD| Administrative Unit |

---

### C. Scheme-Level Compatibility (Dataset D $\leftrightarrow$ Dataset A)
Dataset D features applications submitted across 10 major social welfare and livelihood schemes:

| Scheme ID in App | Scheme Name in App | Matching Scheme Name in `updated_data.csv` | Catalog Slug | Level | Catalog Category |
|---|---|---|---|---|---|
| `SCH001` | PM-KISAN | Pradhan Mantri Kisan Samman Nidhi / CM Shasakt Kisan | `pm-kisan` | Central | Agriculture, Rural & Environment |
| `SCH002` | MGNREGA Wage Support | Mahatma Gandhi National Rural Employment Guarantee Act | `mgnrega` | Central | Skills & Employment, Social welfare |
| `SCH003` | PMAY-Gramin | Pradhan Mantri Awaas Yojana - Gramin | `pmay-g` | Central | Housing & Shelter |
| `SCH004` | Ujjwala Yojana | Pradhan Mantri Ujjwala Yojana | `pmuy` | Central | Utility & Sanitation, Women and Child |
| `SCH005` | PM-JAY (Ayushman Bharat) | Ayushman Bharat - Pradhan Mantri Jan Arogya Yojana | `pm-jay` | Central | Health & Wellness |
| `SCH006` | National Old Age Pension | Indira Gandhi National Old Age Pension Scheme | `ignoaps` | Central | Social welfare & Empowerment |
| `SCH007` | Sukanya Samriddhi | Sukanya Samriddhi Yojana | `ssy` | Central | Banking & Financial, Women and Child |
| `SCH008` | PM Awas Urban | Pradhan Mantri Awas Yojana - Urban (PMAY-U) | `pmay-u` | Central | Housing & Shelter |
| `SCH009` | Kisan Credit Card | Kisan Credit Card (KCC) | `kcc` | Central | Agriculture, Banking & Financial |
| `SCH010` | National Scholarship | National Scholarship Portal / Central Sector Scholarship | `nsp-css` | Central | Education & Learning |

---

## 4. Required Mapping Tables & Artifacts for Development

To ensure clean, reproducible data science pipelines without altering original CSV files, Member 2 will define the following lightweight bridging structures during the feature engineering phase:

1. **`district_mapping.json`**:
   * A bidirectional dictionary mapping each of the 50 `District` names in Dataset D to its exact canonical name in Census 2011 and MGNREGA.
2. **`scheme_catalog_crosswalk.json`**:
   * A lookup table connecting `Scheme_ID` (`SCH001`–`SCH010`) to its corresponding record, structured eligibility criteria, and benefit entitlements in Dataset A.
3. **`state_alias_map.json`**:
   * A single-entry dictionary handling historical state name variations (`{"ODISHA": "ORISSA"}`).

---

## 5. Summary of Join Feasibility

* **Can we merge all 4 datasets right now?**  
  No. Merging them unconditionally would lead to data loss and unmapped district names.
* **Can they be connected through clean lookup pipelines?**  
  **Yes, 100% feasible.** With the lightweight lookup tables documented above, every application can be enriched with:
  1. Policy rules and statutory criteria from Dataset A.
  2. Local rural distress and wage metrics from Dataset B.
  3. District demographic and marginalization baselines from Dataset C.
