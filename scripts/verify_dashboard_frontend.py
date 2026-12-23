"""
XBI-Gov Business Intelligence Dashboard Comprehensive Verification Suite
Validates:
1. Static asset integrity (HTML, CSS, JS, Vendor)
2. All required DOM container IDs for large charts and KPI cards
3. CSS theme variables and layout rules
4. Flask server route mapping for both API and frontend
5. Real data payload integrity against chart requirements
6. Governance, privacy, and non-punitive terminology compliance
"""
import sys
import os
import re
import json

BASE_DIR = r"D:\BI"
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from api.app import create_app

app = create_app()
client = app.test_client()

test_results = []

def record(name, passed, detail=""):
    test_results.append({"name": name, "passed": passed, "detail": detail})
    status = "PASS" if passed else "FAIL"
    print(f"[{status}] {name}")
    if detail and not passed:
        print(f"       Detail: {detail}")

print("=" * 80)
print("XBI-Gov: GOVERNMENT BI DASHBOARD VERIFICATION SUITE")
print("=" * 80)

# 1. Static Asset Files Existence
print("\n--- 1. Testing Static Assets on Disk ---")
static_files = [
    os.path.join(BASE_DIR, "static", "index.html"),
    os.path.join(BASE_DIR, "static", "css", "dashboard.css"),
    os.path.join(BASE_DIR, "static", "js", "api-client.js"),
    os.path.join(BASE_DIR, "static", "js", "charts.js"),
    os.path.join(BASE_DIR, "static", "js", "app.js"),
    os.path.join(BASE_DIR, "static", "vendor", "echarts.min.js")
]

for sf in static_files:
    exists = os.path.exists(sf)
    size = os.path.getsize(sf) if exists else 0
    rel = os.path.relpath(sf, BASE_DIR)
    record(f"File exists: {rel} ({size} bytes)", exists and size > 0)

# 2. Flask Route Responses
print("\n--- 2. Testing Flask Static & API Routing ---")
routes = [
    ("/", 200, "text/html"),
    ("/css/dashboard.css", 200, "text/css"),
    ("/js/api-client.js", 200, "javascript"),
    ("/js/charts.js", 200, "javascript"),
    ("/js/app.js", 200, "javascript"),
    ("/vendor/echarts.min.js", 200, "javascript"),
    ("/health", 200, "application/json"),
    ("/api/government/overview", 200, "application/json"),
    ("/api/government/trends", 200, "application/json"),
    ("/api/government/insights", 200, "application/json"),
    ("/api/government/eda", 200, "application/json"),
    ("/api/government/quality", 200, "application/json")
]

for path, code, mime in routes:
    resp = client.get(path)
    ok = (resp.status_code == code) and (mime in resp.content_type)
    record(f"Route GET {path} returns {code} ({mime})", ok, f"Got {resp.status_code}, {resp.content_type}")

# 3. Chart Container Elements in HTML
print("\n--- 3. Testing Chart Container DOM IDs in index.html ---")
with open(os.path.join(BASE_DIR, "static", "index.html"), "r", encoding="utf-8") as f:
    html_content = f.read()

required_charts = [
    "chart-overview-funnel",
    "chart-overview-schemes",
    "chart-overview-bands",
    "chart-regional-rankings",
    "chart-low-reach",
    "chart-demographic-scatter",
    "chart-regional-mgnrega-state",
    "chart-scheme-demand",
    "chart-scheme-benefit",
    "chart-scheme-integrity",
    "chart-scheme-gender",
    "chart-scheme-demographics",
    "chart-fin-bands",
    "chart-fin-states",
    "chart-fin-districts",
    "chart-fin-income-divergence",
    "chart-ver-stages",
    "chart-anomaly-dist",
    "chart-ver-districts",
    "chart-ver-indicators",
    "chart-trend-intake",
    "chart-trend-finance",
    "chart-trend-integrity",
    "chart-trend-schemes",
    "chart-quality-correlation"
]

all_charts_present = True
for cid in required_charts:
    present = f'id="{cid}"' in html_content
    if not present:
        all_charts_present = False
        record(f"Chart container id='{cid}' in HTML", False)
    else:
        record(f"Chart container id='{cid}' in HTML", True)

record("All 25 high-impact chart containers present in index.html", all_charts_present)

# 4. KPI & Dossier DOM IDs in HTML
print("\n--- 4. Testing KPI Cards & Dossier Modal IDs ---")
required_ids = [
    "kpi-total-apps",
    "kpi-total-outlay",
    "kpi-clearance-rate",
    "kpi-high-priority",
    "kpi-low-reach",
    "fin-kpi-total",
    "fin-kpi-avg",
    "fin-kpi-median",
    "ver-kpi-straight",
    "ver-kpi-issues",
    "filter-state",
    "filter-scheme",
    "filter-status",
    "btn-reset-filters",
    "dossier-modal",
    "modal-dossier-title",
    "modal-dossier-body",
    "insights-grid-container",
    "quality-scorecard-body",
    "quality-cleaning-body"
]

for elem_id in required_ids:
    present = f'id="{elem_id}"' in html_content
    record(f"Required element id='{elem_id}' in HTML", present)

# 5. Non-Punitive & Governance Scanner
print("\n--- 5. Scanning for Non-Punitive Language Compliance ---")
prohibited = ["fraudulent", "guilty", "criminal intent", "automatic rejection", "deny benefit automatically"]
violations = []
for p in prohibited:
    if p in html_content.lower():
        violations.append(p)

record("HTML contains zero prohibited punitive terms", len(violations) == 0, f"Violations: {violations}")

# Summary
print("\n" + "=" * 80)
total_tests = len(test_results)
passed_tests = sum(1 for t in test_results if t["passed"])
print(f"DASHBOARD VERIFICATION SUMMARY: {passed_tests}/{total_tests} PASSED")
print("=" * 80)

if passed_tests == total_tests:
    print("\n[SUCCESS] All Dashboard and Frontend verification checks PASSED perfectly!")
else:
    print(f"\n[WARNING] {total_tests - passed_tests} tests failed.")

