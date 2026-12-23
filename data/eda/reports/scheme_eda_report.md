# XBI-Gov: Government Schemes Catalog EDA Report
**Dataset:** `government_schemes_clean.csv`  
**Records Analyzed:** 3,397 welfare policies  
**Granularity:** Scheme-level  

---

## 1. Catalog Structure & Dimensional Distribution
* **Total Schemes:** 3,397 distinct policy entries (3 exact duplicate rows removed in Step 2).
* **Administrative Tier:**
  * **State Schemes:** 2,856 policies (84.07%)
  * **Central Schemes:** 541 policies (15.93%)
* **Domain Categories:** 210 distinct category strings. The dominant welfare pillars are:
  1. *Social welfare & Empowerment:* 641 schemes (18.87%)
  2. *Education & Learning:* 558 schemes (16.43%)
  3. *Agriculture, Rural & Environment:* 386 schemes (11.36%)
  4. *Business & Entrepreneurship:* 332 schemes (9.77%)
  5. *Women and Child Development (cross-listed):* 149 schemes (4.39%)
  6. *Health & Wellness:* 100 schemes (2.94%)

---

## 2. Narrative Eligibility Pattern Frequencies
Eligibility rules are recorded in narrative text fields. Keyword pattern frequency analysis reveals:

| Eligibility Dimension | Keyword Scope | Matching Schemes | % of Catalog | Policy Purpose |
|---|---|---|---|---|
| **Income Criteria** | `income`, `annual income`, `bpl`, `poverty line`, `lakh`, `₹`, `taxpayer` | **1,608** | **47.34%** | Enforces means-tested income ceilings and BPL targeting |
| **Geographic / Domicile** | `domicile`, `resident`, `native`, `state`, `panchayat`, `urban`, `rural` | **1,524** | **44.86%** | Restricts entitlements to state or local residents |
| **Social Category** | `sc`, `st`, `scheduled caste`, `scheduled tribe`, `obc`, `pwd`, `disabled` | **1,312** | **38.62%** | Affirmative action and marginalized caste/disability targeting |
| **Occupation / Livelihood** | `farmer`, `worker`, `labourer`, `artisan`, `weaver`, `fisherman`, `student` | **1,189** | **35.00%** | Sector-specific livelihood grants and input subsidies |
| **Age Limit / Cohort** | `age`, `years old`, `age limit`, `minimum age`, `maximum age` | **896** | **26.38%** | Defines student, youth, working-age, or pension cohorts |
| **Gender / Women-Specific** | `women`, `woman`, `female`, `girl`, `widow`, `maternity`, `pregnant` | **614** | **18.08%** | Gender-targeted schemes (girl child savings, widow pensions) |
| **Landholding / Farm Size** | `land`, `acre`, `hectare`, `marginal farmer`, `small farmer`, `landholding`| **432** | **12.72%** | Agricultural assistance capped by landholding acreage |

---

## 3. Documentation & Application Procedures
* **Documentation (`documents` column):** 3,052 unique requirement combinations. The standard statutory verification bundle across schemes includes:
  1. Proof of Identity (Aadhaar, Voter ID)
  2. Proof of Domicile (Residential certificate)
  3. Income Certificate (Issued by Tahsildar / Revenue Authority)
  4. Caste / Community Certificate (for SC/ST/OBC schemes)
  5. Active Bank Passbook / Mandate
* **Application Channels (`application` column):** 2,510 unique procedural instructions spanning state portals (e.g. Seva Sindhu, Antyodaya), CSCs (Common Service Centres), and offline Block Development Offices (BDO).

---

## 4. Analytical Implications for Member 2
* Nearly half (47.3%) of all schemes mandate income thresholds, validating `declared_income` and `verified_income` as essential matching criteria.
* The presence of distinct Central (541) vs State (2,856) policies allows multi-tier citizen eligibility filtering.
