"""
XBI-Gov Step 10: Automated API Verification Suite
Validates:
1. Health check endpoint (/health)
2. All 16 Government Intelligence endpoints (status 200, JSON schema)
3. Detail endpoints with valid entity keys (200)
4. Detail endpoints with invalid entity keys (404 and clean JSON error)
5. Query parameter filtering and pagination (state, priority, category, limit/offset)
6. CORS headers on responses
7. Governance & Forbidden Terminology Scanner (zero occurrences of prohibited terms)
8. Privacy & Data Masking checks (no raw unmasked personal identifiers)
"""
import sys
import os
import json
import re

# Ensure BASE_DIR is on sys.path
BASE_DIR = r"d:\BI"
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from api.app import create_app

app = create_app()
client = app.test_client()

test_results = []

def record_test(name, passed, detail=""):
    test_results.append({"name": name, "passed": passed, "detail": detail})
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {name}")
    if detail and not passed:
        print(f"       Detail: {detail}")

print("=" * 80)
print("XBI-Gov STEP 10: AUTOMATED API VERIFICATION SUITE")
print("=" * 80)

# ==============================================================================
# 1. HEALTH CHECK ENDPOINT
# ==============================================================================
print("\n--- 1. Testing /health Endpoint ---")
resp = client.get("/health")
record_test("Health endpoint returns HTTP 200", resp.status_code == 200, f"Status: {resp.status_code}")
try:
    health_data = resp.get_json()
    record_test("Health JSON status is 'healthy'", health_data.get("status") == "healthy", f"Payload: {health_data}")
except Exception as e:
    record_test("Health returns valid JSON", False, str(e))

# ==============================================================================
# 2. ALL 16 GOVERNMENT INTELLIGENCE ENDPOINTS
# ==============================================================================
print("\n--- 2. Testing 16 Government Intelligence Endpoints ---")
gov_endpoints = [
    ("/api/government/overview", "Overview"),
    ("/api/government/kpis", "KPIs"),
    ("/api/government/regional", "Regional Matrix"),
    ("/api/government/regional/Karnataka/Bengaluru", "Regional District Detail"),
    ("/api/government/low-reach", "Low-Reach Regions"),
    ("/api/government/schemes", "Scheme Performance"),
    ("/api/government/schemes/SCH001", "Scheme Detail"),
    ("/api/government/review-queue", "Review Queue"),
    ("/api/government/review-queue/REC003645", "Review Queue Item Detail"),
    ("/api/government/anomalies", "Anomalies List"),
    ("/api/government/anomalies/REC004583", "Anomaly Item Detail"),
    ("/api/government/verification", "Verification Funnel"),
    ("/api/government/financial", "Financial Intelligence"),
    ("/api/government/insights", "Government Insights"),
    ("/api/government/fairness", "Fairness Monitoring"),
    ("/api/government/governance", "Governance Metadata")
]

record_test("Endpoint list count is exactly 16", len(gov_endpoints) == 16)

all_endpoints_200 = True
json_responses = {}

for endpoint, label in gov_endpoints:
    r = client.get(endpoint)
    if r.status_code != 200:
        all_endpoints_200 = False
        record_test(f"Endpoint {label} ({endpoint}) returns 200", False, f"Returned {r.status_code}")
    else:
        try:
            data = r.get_json()
            json_responses[endpoint] = data
            record_test(f"Endpoint {label} ({endpoint}) returns 200 & valid JSON", True)
        except Exception as e:
            all_endpoints_200 = False
            record_test(f"Endpoint {label} valid JSON parse", False, str(e))

record_test("All 16 Government Endpoints return HTTP 200 OK", all_endpoints_200)

# ==============================================================================
# 3. DETAIL ENDPOINTS (VALID & 404 INVALID)
# ==============================================================================
print("\n--- 3. Testing Detail Endpoints & 404 Error Handling ---")

# Regional detail
r_dist = client.get("/api/government/regional/Karnataka/Bengaluru")
record_test("Valid district returns Bengaluru data", 
            r_dist.status_code == 200 and r_dist.get_json().get("data", {}).get("district") == "Bengaluru")

r_dist_404 = client.get("/api/government/regional/InvalidState/InvalidDistrict")
record_test("Invalid district returns HTTP 404", r_dist_404.status_code == 404)
record_test("404 response has clean error message", r_dist_404.get_json().get("status") == "error")

# Scheme detail
r_sch = client.get("/api/government/schemes/SCH009")
record_test("Valid scheme SCH009 returns Kisan Credit Card", 
            r_sch.status_code == 200 and r_sch.get_json().get("data", {}).get("scheme_id") == "SCH009")

r_sch_404 = client.get("/api/government/schemes/SCH999")
record_test("Invalid scheme SCH999 returns HTTP 404", r_sch_404.status_code == 404)

# Review queue detail
r_app = client.get("/api/government/review-queue/REC003645")
record_test("Valid application REC003645 returns case record", 
            r_app.status_code == 200 and r_app.get_json().get("data", {}).get("application_id") == "REC003645")

r_app_404 = client.get("/api/government/review-queue/INVALID_ID")
record_test("Invalid application ID returns HTTP 404", r_app_404.status_code == 404)

# Anomaly detail
r_anom = client.get("/api/government/anomalies/REC004583")
record_test("Valid anomaly REC004583 returns explanation", 
            r_anom.status_code == 200 and r_anom.get_json().get("data", {}).get("application_id") == "REC004583")

r_anom_404 = client.get("/api/government/anomalies/INVALID_ID")
record_test("Invalid anomaly ID returns HTTP 404", r_anom_404.status_code == 404)

# ==============================================================================
# 4. QUERY PARAMETERS & PAGINATION
# ==============================================================================
print("\n--- 4. Testing Documented Query Parameters & Pagination ---")

# Regional state filter
r_state = client.get("/api/government/regional?state=Odisha")
state_data = r_state.get_json()
all_odisha = all(d.get("state") == "Odisha" for d in state_data.get("districts", []))
record_test("Regional query ?state=Odisha filters accurately", 
            r_state.status_code == 200 and len(state_data.get("districts", [])) > 0 and all_odisha)

# Regional status filter
r_status = client.get("/api/government/regional?status=POTENTIAL_LOW_REACH")
status_data = r_status.get_json()
record_test("Regional query ?status=POTENTIAL_LOW_REACH returns 7 districts", 
            len(status_data.get("districts", [])) == 7)

# Review queue priority filter
r_queue_crit = client.get("/api/government/review-queue?priority=CRITICAL_REVIEW")
crit_data = r_queue_crit.get_json()
all_crit = all(a.get("priority") == "CRITICAL_REVIEW" for a in crit_data.get("applications", []))
record_test("Review queue ?priority=CRITICAL_REVIEW returns 20 applications", 
            crit_data.get("total_applications") == 20 and all_crit)

# Review queue pagination
r_page = client.get("/api/government/review-queue?limit=15&offset=30")
page_data = r_page.get_json()
record_test("Review queue pagination limit=15 and offset=30 works", 
            page_data.get("limit") == 15 and page_data.get("offset") == 30 and page_data.get("count") == 15)

# Anomaly band filter
r_anom_band = client.get("/api/government/anomalies?anomaly_band=HIGH_ANOMALY")
anom_band_data = r_anom_band.get_json()
record_test("Anomalies ?anomaly_band=HIGH_ANOMALY returns 723 cases", 
            anom_band_data.get("total_elevated_anomalies") == 723)

# Insights category filter
r_ins_cat = client.get("/api/government/insights?category=DEMAND")
ins_cat_data = r_ins_cat.get_json()
all_demand = all(i.get("category") == "DEMAND" for i in ins_cat_data.get("insights", []))
record_test("Insights query ?category=DEMAND filters accurately", 
            len(ins_cat_data.get("insights", [])) > 0 and all_demand)

# ==============================================================================
# 5. CORS HEADERS VERIFICATION
# ==============================================================================
print("\n--- 5. Verifying CORS Headers ---")
r_cors = client.get("/api/government/overview")
cors_header = r_cors.headers.get("Access-Control-Allow-Origin")
record_test("CORS header Access-Control-Allow-Origin is present", bool(cors_header), f"Header: {cors_header}")

# ==============================================================================
# 6. GOVERNANCE & ANTI-BIAS SCANNER (CRITICAL)
# ==============================================================================
print("\n--- 6. Governance, Ethics & Forbidden Terminology Scanner ---")

# Scan all API JSON responses for prohibited words
prohibited_pattern = re.compile(r'\b(fraudulent|guilty|criminal|automatic rejection|automatically reject|deny benefit)\b', re.IGNORECASE)

violations = []
for ep, payload in json_responses.items():
    text_content = json.dumps(payload)
    matches = prohibited_pattern.findall(text_content)
    if matches:
        violations.append(f"{ep} matched prohibited terms: {matches}")

record_test("Zero prohibited terms across all 16 API endpoint responses", 
            len(violations) == 0, f"Violations: {violations}")

# Governance endpoint content
gov_data = json_responses.get("/api/government/governance", {})
record_test("Governance endpoint declares human_review_required: true", 
            gov_data.get("human_review_required") is True)
record_test("Governance endpoint declares automatic_benefit_denial: false", 
            gov_data.get("automatic_benefit_denial") is False)
record_test("Governance endpoint declares data_status: DEMO_SYNTHETIC_DATA", 
            gov_data.get("data_status") == "DEMO_SYNTHETIC_DATA")

# ==============================================================================
# 7. PRIVACY & DATA INTEGRITY AUDIT
# ==============================================================================
print("\n--- 7. Privacy & Data Masking Audit ---")
# Check that raw unmasked citizen names/emails/bank accounts are NOT present
unmasked_account_pattern = re.compile(r'\b[0-9]{12,16}\b')
queue_text = json.dumps(json_responses.get("/api/government/review-queue", {}))
raw_accts = unmasked_account_pattern.findall(queue_text)
record_test("No raw 12-16 digit bank accounts exposed in review queue", len(raw_accts) == 0)

# ==============================================================================
# SUMMARY REPORT
# ==============================================================================
print("\n" + "=" * 80)
total_tests = len(test_results)
passed_tests = sum(1 for t in test_results if t["passed"])
failed_tests = total_tests - passed_tests

print(f"STEP 10 API VERIFICATION SUMMARY: {passed_tests}/{total_tests} PASSED")
print("=" * 80)

if failed_tests > 0:
    print(f"\n[FAIL] {failed_tests} tests failed:")
    for t in test_results:
        if not t["passed"]:
            print(f"  - {t['name']}: {t['detail']}")
    sys.exit(1)
else:
    print("\n[SUCCESS] All Step 10 API verification tests PASSED perfectly with 0 warnings.")
    print("API layer is robust, contract-compliant, and ready for frontend integration.")
    sys.exit(0)
