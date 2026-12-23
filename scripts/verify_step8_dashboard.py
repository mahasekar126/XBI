"""
XBI-Gov Step 8: Automated Verification Script
Validates all JSON datasets, API specs, counts, schemas, and ethical constraints.
"""

import os
import json
import pandas as pd

BASE_DIR = r"d:\BI"
DATA_DIR = os.path.join(BASE_DIR, "data")
DASHBOARD_DIR = os.path.join(DATA_DIR, "dashboard")
MODELING_DIR = os.path.join(DATA_DIR, "modeling")

expected_json_files = [
    "government_kpis.json",
    "regional_dashboard.json",
    "scheme_dashboard.json",
    "review_queue.json",
    "anomaly_explanations.json",
    "low_reach_regions.json",
    "government_insights.json",
    "financial_intelligence.json",
    "verification_intelligence.json",
    "fairness_monitoring.json",
    "governance_metadata.json"
]

expected_md_files = [
    "API_SPECIFICATION.md",
    "FRONTEND_DATA_CONTRACT.md"
]

print("=" * 80)
print("XBI-Gov STEP 8: AUTOMATED DASHBOARD DATA & API VERIFICATION")
print("=" * 80)

# 1. Verify File Existence
print("\n[1/7] Verifying File Existence...")
for f in expected_json_files:
    p = os.path.join(DASHBOARD_DIR, f)
    assert os.path.exists(p), f"Missing JSON file: {f}"
    print(f"  [PASS] {f} exists ({os.path.getsize(p)} bytes)")

for f in expected_md_files:
    p = os.path.join(DASHBOARD_DIR, f)
    assert os.path.exists(p), f"Missing Markdown file: {f}"
    print(f"  [PASS] {f} exists ({os.path.getsize(p)} bytes)")

# 2. Verify Valid JSON Syntax & Load Payloads
print("\n[2/7] Verifying JSON Syntax...")
payloads = {}
for f in expected_json_files:
    p = os.path.join(DASHBOARD_DIR, f)
    with open(p, "r", encoding="utf-8") as fp:
        payloads[f] = json.load(fp)
    print(f"  [PASS] {f} has valid JSON syntax.")

# 3. Verify Key System Metrics & Counts
print("\n[3/7] Asserting Invariant Metrics & Counts...")
kpis = payloads["government_kpis.json"]

assert kpis["application_metrics"]["total_applications"] == 14432, "Total applications must be 14,432"
assert kpis["application_metrics"]["unique_applicants"] == 13000, "Unique applicants must be 13,000"
assert kpis["application_metrics"]["schemes_analyzed"] == 10, "Schemes must be 10"
assert kpis["application_metrics"]["districts_analyzed"] == 50, "Districts must be 50"
assert kpis["regional_metrics"]["potential_low_reach_regions"] == 7, "Low-reach regions must be 7"

assert kpis["anomaly_metrics"]["high_anomaly"] == 723, "High anomaly count must be 723"
assert kpis["anomaly_metrics"]["watch"] == 721, "Watch anomaly count must be 721"
assert kpis["anomaly_metrics"]["normal"] == 12988, "Normal count must be 12,988"

assert kpis["review_metrics"]["high_review_signals"] == 816, "High review signals must be 816"
assert kpis["review_metrics"]["medium_review_signals"] == 4137, "Medium review signals must be 4,137"
assert kpis["review_metrics"]["low_review_signals"] == 9479, "Low review signals must be 9,479"

print("  [PASS] All executive KPI numbers match verified Step 1-7 baselines.")

# 4. Verify Regional & Low-Reach Data
print("\n[4/7] Asserting Regional & Low-Reach Dossiers...")
reg = payloads["regional_dashboard.json"]
assert reg["total_districts"] == 50, "Regional dashboard must contain 50 districts"
assert len(reg["districts"]) == 50

low_reach = payloads["low_reach_regions.json"]
assert low_reach["total_low_reach_regions"] == 7, "Low reach payload must contain 7 regions"
assert len(low_reach["regions"]) == 7
expected_low_reach = {"Bengaluru", "Pune", "Durgapur", "Asansol", "Patna", "Jaipur", "Nashik"}
actual_low_reach = {r["district"] for r in low_reach["regions"]}
assert expected_low_reach == actual_low_reach, f"Low-reach mismatch: {expected_low_reach ^ actual_low_reach}"
print("  [PASS] 50 districts and 7 low-reach regions perfectly preserved.")

# 5. Verify Scheme Dashboard & Review Queue
print("\n[5/7] Asserting Scheme & Review Queue Schemas...")
sch = payloads["scheme_dashboard.json"]
assert sch["total_schemes"] == 10, "Scheme dashboard must contain 10 schemes"

queue = payloads["review_queue.json"]
assert queue["total_applications"] == 14432, "Review queue must contain 14,432 applications"
assert queue["priority_summary"]["CRITICAL_REVIEW"] == 20, "Critical review cases must be 20"
assert queue["priority_summary"]["HIGH_REVIEW"] == 1499, "High review cases must be 1,499"
assert queue["priority_summary"]["STANDARD_REVIEW"] == 4375, "Standard review cases must be 4,375"
assert queue["priority_summary"]["NORMAL"] == 8538, "Normal cases must be 8,538"
print("  [PASS] Review queue priority tiers match dual-engine cross-tabulation.")

# 6. Verify Ethical Boundaries & Governance
print("\n[6/7] Auditing Governance & Responsible AI Controls...")
gov = payloads["governance_metadata.json"]
assert gov["fraud_classifier"] is False, "Fraud classifier must be False"
assert gov["automatic_benefit_denial"] is False, "Automatic benefit denial must be False"
assert gov["human_review_required"] is True, "Human review required must be True"
assert gov["protected_attributes_used_for_scoring"] is False, "Protected attributes for scoring must be False"
assert gov["post_verification_leakage_blocked"] is True, "Post-verification leakage must be blocked"
assert "Mumbai" in gov["urban_mgnrega_exceptions"]
assert "Kolkata" in gov["urban_mgnrega_exceptions"]
assert "Chennai" in gov["urban_mgnrega_exceptions"]

# Check model dataset features
model_df = pd.read_csv(os.path.join(MODELING_DIR, "anomaly_model_dataset.csv"))
assert "fraud_label" not in model_df.columns, "fraud_label must not be in model dataset"
assert "fraud_risk_score" not in model_df.columns, "fraud_risk_score must not be in model dataset"
assert "gender" not in model_df.columns, "gender must not be in model dataset"
assert "social_category" not in model_df.columns, "social_category must not be in model dataset"
assert "document_verified" not in model_df.columns, "document_verified must not be in model dataset"
print("  [PASS] Governance constraints and leakage blocks verified.")

# 7. Print Final Verification Status
print("\n[7/7] All Step 8 Dashboard and API Specifications Validated!")
print("=" * 80)
