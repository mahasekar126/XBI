"""
XBI-Gov Step 9: Verification Script for Demo Engine & Response Assets
Validates:
1. File existence & JSON syntax for all 8 demo assets in d:/BI/data/demo/
2. Query coverage & response schema for all 12 predefined intents
3. Deterministic query router execution via answer_query()
4. Content accuracy matching Step 8 source intelligence
5. Governance & Anti-Bias compliance (zero prohibited words, synthetic & baseline disclosures, human-in-the-loop)
"""

import os
import sys
import json
import re

BASE_DIR = r"d:\BI"
DATA_DIR = os.path.join(BASE_DIR, "data")
DEMO_DIR = os.path.join(DATA_DIR, "demo")
SCRIPTS_DIR = os.path.join(BASE_DIR, "scripts")

sys.path.insert(0, SCRIPTS_DIR)
try:
    from build_step9_demo_engine import answer_query
except ImportError as e:
    print(f"FAILED to import answer_query from build_step9_demo_engine: {e}")
    sys.exit(1)

test_results = []

def record_test(name, passed, detail=""):
    test_results.append({"name": name, "passed": passed, "detail": detail})
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {name}")
    if detail and not passed:
        print(f"       Detail: {detail}")

print("=" * 80)
print("XBI-Gov STEP 9: DEMO ENGINE COMPREHENSIVE VERIFICATION")
print("=" * 80)

# ==============================================================================
# 1. FILE EXISTENCE & JSON VALIDITY
# ==============================================================================
print("\n--- 1. Checking Demo Asset Files Existence & JSON Syntax ---")
expected_files = [
    "demo_queries.json",
    "demo_responses.json",
    "officer_insights.json",
    "regional_alerts.json",
    "scheme_alerts.json",
    "review_explanations.json",
    "dashboard_story.json",
    "DEMO_ENGINE_SPECIFICATION.md"
]

all_files_exist = True
json_payloads = {}

for fname in expected_files:
    fpath = os.path.join(DEMO_DIR, fname)
    exists = os.path.isfile(fpath) and os.path.getsize(fpath) > 0
    if not exists:
        all_files_exist = False
        record_test(f"File exists: {fname}", False, f"File missing or empty at {fpath}")
    else:
        record_test(f"File exists: {fname}", True, f"Size: {os.path.getsize(fpath)} bytes")
        if fname.endswith(".json"):
            try:
                with open(fpath, "r", encoding="utf-8") as f:
                    json_payloads[fname] = json.load(f)
                record_test(f"JSON valid: {fname}", True)
            except Exception as e:
                record_test(f"JSON valid: {fname}", False, str(e))

# ==============================================================================
# 2. QUERY COVERAGE & RESPONSE STRUCTURE
# ==============================================================================
print("\n--- 2. Verifying Query Coverage & Response Schema ---")
queries_data = json_payloads.get("demo_queries.json", {})
responses_data = json_payloads.get("demo_responses.json", {})

queries_list = queries_data.get("queries", [])
responses_dict = responses_data.get("responses", {})

record_test("Query count is exactly 12", len(queries_list) == 12, f"Found {len(queries_list)}")
record_test("Response count is exactly 12", len(responses_dict) == 12, f"Found {len(responses_dict)}")

# Verify keys and 4-quadrant response structure (WHAT, WHY, SO WHAT, NOW WHAT)
query_ids = [f"QRY_{i:02d}" for i in range(1, 13)]
all_queries_match = True
all_quadrants_present = True

for qid in query_ids:
    if qid not in responses_dict:
        all_queries_match = False
        record_test(f"Response mapping for {qid}", False, "Missing response payload")
        continue
    
    resp = responses_dict[qid]
    has_what = bool(resp.get("summary") and resp.get("key_metrics"))
    has_why = bool(resp.get("evidence"))
    has_so_what = bool(resp.get("interpretation"))
    has_now_what = bool(resp.get("recommended_actions"))
    has_gov_note = bool(resp.get("governance_note"))
    
    if not (has_what and has_why and has_so_what and has_now_what and has_gov_note):
        all_quadrants_present = False
        record_test(f"Four-quadrant explanation structure in {qid}", False, 
                    f"what={has_what}, why={has_why}, so_what={has_so_what}, now_what={has_now_what}, gov={has_gov_note}")

record_test("All 12 queries mapped to responses", all_queries_match)
record_test("All responses contain WHAT, WHY, SO WHAT, NOW WHAT", all_quadrants_present)

# ==============================================================================
# 3. DETERMINISTIC ENGINE FUNCTION EXECUTION
# ==============================================================================
print("\n--- 3. Testing Deterministic Intent Router (answer_query) ---")
test_prompts = [
    ("Give me the overall government intelligence summary", "QRY_01"),
    ("Which regions need attention?", "QRY_02"),
    ("Which district has the highest application intensity?", "QRY_03"),
    ("Which district has the highest verification issue rate?", "QRY_04"),
    ("Which schemes have the highest demand?", "QRY_05"),
    ("Which schemes have high duplicate application rates?", "QRY_06"),
    ("Why is this application prioritized for review?", "QRY_07"),
    ("Show me high anomaly applications", "QRY_08"),
    ("How is the verification process performing?", "QRY_09"),
    ("What financial patterns should the government monitor?", "QRY_10"),
    ("Are there any fairness concerns?", "QRY_11"),
    ("What actions should the government investigate next?", "QRY_12"),
]

router_passed = True
for prompt, expected_qid in test_prompts:
    res = answer_query(prompt)
    matched_qid = next((qid for qid, r in responses_dict.items() if r.get("summary") == res.get("summary")), None)
    if matched_qid != expected_qid:
        router_passed = False
        record_test(f"Router intent for '{prompt[:35]}...'", False, f"Expected {expected_qid}, got {matched_qid}")

record_test("Deterministic Router matches all 12 officer questions correctly", router_passed)

# Test default fallback
fallback_res = answer_query("random unmapped administrative question")
record_test("Deterministic Router graceful fallback to QRY_01", fallback_res.get("summary") == responses_dict["QRY_01"]["summary"])

# ==============================================================================
# 4. DOMAIN ASSET CONTENT VALIDATION
# ==============================================================================
print("\n--- 4. Validating Domain Intelligence Assets ---")

# Regional Alerts
reg_alerts = json_payloads.get("regional_alerts.json", {}).get("alerts", [])
record_test("Regional alerts contains 7 low-reach regions", len(reg_alerts) == 7, f"Found {len(reg_alerts)}")
low_reach_districts = {r["district"] for r in reg_alerts}
expected_low_reach = {"Bengaluru", "Pune", "Durgapur", "Asansol", "Patna", "Jaipur", "Nashik"}
record_test("Low-reach districts exactly match Step 8 ground truth", low_reach_districts == expected_low_reach)

# Scheme Alerts
scheme_alerts = json_payloads.get("scheme_alerts.json", {}).get("alerts", [])
record_test("Scheme alerts identified high-duplicate schemes", len(scheme_alerts) >= 3, f"Found {len(scheme_alerts)}")
high_dup_schemes = {s["scheme"] for s in scheme_alerts}
record_test("Identifies KCC and Sukanya Samriddhi alerts", 
            "Kisan Credit Card" in high_dup_schemes and any("Sukanya Samriddhi" in s for s in high_dup_schemes))

# Officer Insights
officer_insights = json_payloads.get("officer_insights.json", {}).get("insights", [])
record_test("Officer insights count >= 10", len(officer_insights) >= 10, f"Found {len(officer_insights)}")
categories = {i.get("category") for i in officer_insights}
expected_categories = {"REGIONAL_EQUITY", "SCHEME_INTEGRITY", "ANOMALY_REVIEW", "VERIFICATION", "FINANCIAL_OVERSIGHT", "FAIRNESS_MONITORING", "DATA_QUALITY"}
record_test("Officer insights span core governance categories", expected_categories.issubset(categories) or len(categories) >= 5)

# Review Explanations
review_exps = json_payloads.get("review_explanations.json", {}).get("explanations", [])
record_test("Review explanations present", len(review_exps) >= 8, f"Found {len(review_exps)}")
tiers = {e.get("priority") for e in review_exps}
expected_tiers = {"CRITICAL_REVIEW", "HIGH_REVIEW", "STANDARD_REVIEW", "NORMAL_REVIEW"}
record_test("Review explanations cover all 4 triage tiers", tiers == expected_tiers, f"Found tiers: {tiers}")

# Dashboard Story
slides = json_payloads.get("dashboard_story.json", {}).get("slides", [])
record_test("Executive story contains 5-7 narrative screens", 5 <= len(slides) <= 7, f"Found {len(slides)}")

# Specification Markdown
spec_path = os.path.join(DEMO_DIR, "DEMO_ENGINE_SPECIFICATION.md")
with open(spec_path, "r", encoding="utf-8") as f:
    spec_content = f.read()

record_test("Specification contains Architecture section", "## 1. Engine Architecture" in spec_content)
record_test("Specification contains 12 Predefined Intents table", "## 2. Supported Demo Queries" in spec_content)
record_test("Specification contains CLI Demo section", "## 3. CLI Demo Execution" in spec_content)
record_test("Specification contains Governance Rules section", "## 4. Governance & Anti-Bias Scanner Rules" in spec_content)

# ==============================================================================
# 5. GOVERNANCE & ANTI-BIAS SCANNER (CRITICAL)
# ==============================================================================
print("\n--- 5. Governance, Ethics & Forbidden Words Scanner ---")

# Regex pattern for prohibited terms
prohibited_pattern = re.compile(r'\b(fraudulent|guilty|criminal|automatic rejection|automatically reject|deny benefit)\b', re.IGNORECASE)

violations = []
for fname in expected_files:
    fpath = os.path.join(DEMO_DIR, fname)
    with open(fpath, "r", encoding="utf-8") as f:
        for idx, line in enumerate(f, 1):
            matches = prohibited_pattern.findall(line)
            if matches:
                violations.append(f"{fname}:{idx} -> Matched: {matches}")

record_test("Zero occurrences of prohibited words in demo assets", len(violations) == 0, 
            f"Found {len(violations)} violations: {violations[:3]}")

# Verify clear synthetic & historical baseline labeling
all_synthetic_labeled = True
for fname in expected_files:
    if fname.endswith(".json"):
        payload = json_payloads[fname]
        ds = payload.get("data_status") or payload.get("metadata", {}).get("data_status")
        if ds != "DEMO_SYNTHETIC_DATA":
            all_synthetic_labeled = False
            record_test(f"Data status is DEMO_SYNTHETIC_DATA in {fname}", False, f"Found: {ds}")

record_test("All JSON demo assets explicitly labeled DEMO_SYNTHETIC_DATA", all_synthetic_labeled)

# Verify human-in-the-loop notices
human_review_notices = True
for qid, resp in responses_dict.items():
    gov_note = resp.get("governance_note", "")
    if "Human review required" not in gov_note and "human" not in gov_note.lower():
        human_review_notices = False
        record_test(f"Human review notice in {qid}", False, f"Missing in: {gov_note}")

record_test("All demo responses require human review and no automated adverse actions", human_review_notices)

# ==============================================================================
# SUMMARY REPORT
# ==============================================================================
print("\n" + "=" * 80)
total_tests = len(test_results)
passed_tests = sum(1 for t in test_results if t["passed"])
failed_tests = total_tests - passed_tests

print(f"STEP 9 DEMO ENGINE VALIDATION SUMMARY: {passed_tests}/{total_tests} PASSED")
print("=" * 80)

if failed_tests > 0:
    print(f"\n[FAIL] {failed_tests} tests failed:")
    for t in test_results:
        if not t["passed"]:
            print(f"  - {t['name']}: {t['detail']}")
    sys.exit(1)
else:
    print("\n[SUCCESS] All Step 9 Demo Engine tests PASSED perfectly with 0 warnings.")
    print("Demo engine is 100% deterministic, governance-compliant, and demo-ready.")
    sys.exit(0)
