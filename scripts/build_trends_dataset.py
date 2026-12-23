"""
Build Trends Dashboard Dataset from Verified Application Features (Step 8 Extension)
Extracts empirical time-series trends without modifying any source datasets.
"""
import os
import json
import pandas as pd

BASE_DIR = r"D:\BI"
FEATURES_PATH = os.path.join(BASE_DIR, "data", "features", "application_features.csv")
OUTPUT_PATH = os.path.join(BASE_DIR, "data", "dashboard", "trends_dashboard.json")

def generate_trends():
    print(f"Reading application features from: {FEATURES_PATH}")
    df = pd.read_csv(FEATURES_PATH)

    # Historical empirical dataset (excludes future test simulations from default charts)
    df_hist = df[df['future_simulated_record_flag'] == False].copy()
    df_sim = df[df['future_simulated_record_flag'] == True].copy()

    # 1. Monthly Intake & Verification Rates
    monthly_stats = []
    month_names = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

    for (year, month), grp in df.groupby(['application_year', 'application_month']):
        m_name = month_names[month - 1]
        period = f"{m_name} {year}"
        total_apps = int(len(grp))
        total_ben = float(grp['benefit_amount'].sum())
        avg_ben = float(grp['benefit_amount'].mean())
        pass_cnt = int(grp['all_verifications_passed'].sum())
        issue_cnt = int(grp['any_verification_issue'].sum())
        pass_rate = round((pass_cnt / total_apps * 100), 2) if total_apps > 0 else 0.0
        issue_rate = round((issue_cnt / total_apps * 100), 2) if total_apps > 0 else 0.0
        is_sim = bool(grp['future_simulated_record_flag'].all())

        monthly_stats.append({
            "period": period,
            "year": int(year),
            "month": int(month),
            "month_name": m_name,
            "application_count": total_apps,
            "total_benefit_amount": round(total_ben, 2),
            "average_benefit_amount": round(avg_ben, 2),
            "passed_verifications": pass_cnt,
            "verification_issues": issue_cnt,
            "straight_through_rate": pass_rate,
            "verification_issue_rate": issue_rate,
            "is_simulation": is_sim
        })

    # Sort chronologically
    monthly_stats.sort(key=lambda x: (x["year"], x["month"]))

    # 2. Scheme Quarterly Intake Trends
    df_hist['quarter_label'] = df_hist['application_year'].astype(str) + " " + df_hist['application_quarter'].astype(str)
    quarters_ordered = sorted(df_hist['quarter_label'].unique())

    scheme_quarterly = {}
    for scheme_name, sgrp in df_hist.groupby('scheme_name'):
        q_counts = sgrp.groupby('quarter_label')['application_id'].count().to_dict()
        scheme_quarterly[scheme_name] = [
            {"quarter": q, "applications": int(q_counts.get(q, 0))}
            for q in quarters_ordered
        ]

    # 3. State Quarterly Intake Trends
    state_quarterly = {}
    for state_name, stgrp in df_hist.groupby('state'):
        q_counts = stgrp.groupby('quarter_label')['application_id'].count().to_dict()
        state_quarterly[state_name] = [
            {"quarter": q, "applications": int(q_counts.get(q, 0))}
            for q in quarters_ordered
        ]

    # 4. Monthly Moving Averages (3-Month Window)
    hist_monthly = [m for m in monthly_stats if not m["is_simulation"]]
    for i in range(len(hist_monthly)):
        start_idx = max(0, i - 2)
        window = hist_monthly[start_idx : i + 1]
        ma_apps = sum(w["application_count"] for w in window) / len(window)
        hist_monthly[i]["moving_avg_3m_applications"] = round(ma_apps, 1)

    trends_payload = {
        "data_status": "EMPIRICAL_HISTORICAL_AND_SIMULATED",
        "description": "Empirical application intake, fiscal trends, and verification integrity patterns across 2025-2026",
        "total_historical_applications": len(df_hist),
        "total_simulated_applications": len(df_sim),
        "time_range": {
            "start": str(df['application_date'].min()),
            "end": str(df['application_date'].max()),
            "empirical_end": str(df_hist['application_date'].max())
        },
        "monthly_intake_trends": monthly_stats,
        "scheme_quarterly_trends": scheme_quarterly,
        "state_quarterly_trends": state_quarterly,
        "quarters": quarters_ordered
    }

    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(trends_payload, f, indent=2)

    print(f"Trends intelligence successfully saved to {OUTPUT_PATH}")
    print(f"Generated {len(monthly_stats)} monthly periods and {len(quarters_ordered)} quarters.")

if __name__ == "__main__":
    generate_trends()
