# XBI-Gov: Government Intelligence Demo Engine Specification (Step 9)

**Document Version:** 1.0.0  
**Status:** Validated & Demo-Ready ✅  
**Engine Architecture:** Deterministic Multi-Asset Intent Engine (No LLM / No External APIs)  
**Author:** Member 2 — Data Science / Government Intelligence / Explainable Analytics  

---

## 1. Engine Architecture & Philosophy

The **XBI-Gov Demo Engine** provides interactive, explainable intelligence to senior government officers, evaluators, and caseworkers without relying on generative LLMs or external cloud APIs.

```
Officer Query (CLI / UI / REST)
               │
               ▼
┌────────────────────────────────────────┐
│   Deterministic Intent Router          │
│   (Keyword, Entity & Pattern Matching) │
└──────────────┬─────────────────────────┘
               │
 ┌─────────────┼─────────────┬─────────────┐
 ▼             ▼             ▼             ▼
Executive    Regional      Scheme       Triage &
Metrics      Dossiers      Alerts       Anomalies
(KPI JSON)   (50 Dists)    (10 Schemes) (Review Queue)
 └─────────────┼─────────────┴─────────────┘
               │
               ▼
┌────────────────────────────────────────┐
│   Structured Response Formatter        │
│   - WHAT?  (Direct empirical data)     │
│   - WHY?   (Underlying evidence)       │
│   - SO WHAT? (Policy implication)      │
│   - NOW WHAT? (Caseworker action)      │
│   - Governance & Ethics Disclaimer     │
└────────────────────────────────────────┘
```

---

## 2. Supported Demo Queries (12 Predefined Intents)

| Query ID | Representative Officer Question | Response Type | Primary Source File |
|---|---|---|---|
| `QRY_01` | *"Give me the overall government intelligence summary."* | `EXECUTIVE_SUMMARY` | `government_kpis.json` |
| `QRY_02` | *"Which regions need attention?"* | `REGIONAL_INTELLIGENCE` | `low_reach_regions.json` |
| `QRY_03` | *"Which district has the highest application intensity?"* | `REGIONAL_RANKING` | `regional_dashboard.json` |
| `QRY_04` | *"Which district has the highest verification issue rate?"* | `VERIFICATION_INTELLIGENCE` | `regional_dashboard.json` |
| `QRY_05` | *"Which schemes have the highest demand?"* | `SCHEME_INTELLIGENCE` | `scheme_dashboard.json` |
| `QRY_06` | *"Which schemes have high duplicate application rates?"* | `SCHEME_INTELLIGENCE` | `scheme_alerts.json` |
| `QRY_07` | *"Why is this application prioritized for review?"* | `CASE_REVIEW_EXPLANATION` | `review_explanations.json` |
| `QRY_08` | *"Show me high anomaly applications."* | `ANOMALY_INTELLIGENCE` | `anomaly_explanations.json` |
| `QRY_09` | *"How is the verification process performing?"* | `VERIFICATION_INTELLIGENCE` | `verification_intelligence.json` |
| `QRY_10` | *"What financial patterns should the government monitor?"* | `FINANCIAL_INTELLIGENCE` | `financial_intelligence.json` |
| `QRY_11` | *"Are there any fairness concerns?"* | `FAIRNESS_MONITORING` | `fairness_monitoring.json` |
| `QRY_12` | *"What actions should the government investigate next?"* | `GOVERNANCE_ROADMAP` | `officer_insights.json` |

---

## 3. CLI Demo Execution

The demo engine can be executed directly from Python via `answer_query(query_text)`:

```python
from build_step9_demo_engine import answer_query

# Interactive query example
response = answer_query("which regions need attention")
print(response["summary"])
print(response["evidence"])
print(response["recommended_actions"])
```

---

## 4. Governance & Anti-Bias Scanner Rules

The engine enforces strict natural language compliance:
1. **Forbidden Terminology Scanner:** Automated tests assert that pejorative terms, guilt assumptions, and automated adverse rejection terminology are **100% absent** from all responses.
2. **Neutrality Safeguards:** All low-reach signals are explicitly framed as *outreach and accessibility audit hypotheses*, avoiding pejorative labels like "failed" or "underdeveloped".
3. **Mandatory Human-in-the-Loop Notice:** Every prioritized response reiterates that XBI-Gov prioritizes applications for authorized caseworkers; it never executes automated adverse decisions.
