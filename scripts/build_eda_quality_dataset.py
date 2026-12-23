"""
Build EDA Visualizations and Data Quality Intelligence Datasets (Step 11 Extension)
Extracts verified empirical metrics from processed datasets and EDA reports.
"""
import os
import json
import pandas as pd

BASE_DIR = r"D:\BI"
APP_PATH = os.path.join(BASE_DIR, "data", "processed", "application_verification_clean.csv")
MGN_PATH = os.path.join(BASE_DIR, "data", "processed", "mgnrega_clean.csv")
CORR_PATH = os.path.join(BASE_DIR, "data", "eda", "reports", "correlation_analysis.csv")
CLEANING_PATH = os.path.join(BASE_DIR, "data", "cleaning_log.csv")
OUTLIER_PATH = os.path.join(BASE_DIR, "data", "outlier_report.csv")

OUTPUT_EDA = os.path.join(BASE_DIR, "data", "dashboard", "eda_indicators.json")
OUTPUT_QUALITY = os.path.join(BASE_DIR, "data", "dashboard", "data_quality.json")

def build_datasets():
    print(f"Reading application dataset from: {APP_PATH}")
    df_app = pd.read_csv(APP_PATH)

    # 1. Verification Anomaly Indicators (Plot 06)
    indicators = [
        ('duplicate_application', 'Duplicate Applications'),
        ('bank_account_shared', 'Bank Account Shared'),
        ('document_mismatch', 'Document Mismatch'),
        ('identity_mismatch', 'Identity Mismatch'),
        ('address_shared', 'Address Shared'),
        ('transaction_anomaly', 'Transaction Anomaly'),
        ('eligibility_mismatch', 'Eligibility Mismatch')
    ]
    ind_data = []
    total_records = len(df_app)
    for col, label in indicators:
        cnt = int(df_app[col].sum())
        rate = round(cnt / total_records * 100, 2)
        ind_data.append({
            "key": col,
            "label": label,
            "count": cnt,
            "rate_pct": rate
        })
    # Sort descending by frequency
    ind_data.sort(key=lambda x: x["count"], reverse=True)

    # 2. Age Distribution & Cohorts (Plot 03)
    bins = [17, 25, 35, 50, 65, 100]
    cohort_labels = ['18-25 (Youth)', '26-35 (Young Adults)', '36-50 (Core Workforce)', '51-65 (Mature Adults)', '65+ (Senior Citizens)']
    df_app['age_cohort'] = pd.cut(df_app['age'], bins=bins, labels=cohort_labels)
    cohort_counts = df_app['age_cohort'].value_counts()[cohort_labels].to_dict()

    age_cohort_list = []
    for lbl in cohort_labels:
        c = int(cohort_counts.get(lbl, 0))
        pct = round(c / total_records * 100, 2)
        age_cohort_list.append({"cohort": lbl, "count": c, "share_pct": pct})

    age_stats = {
        "mean": round(float(df_app['age'].mean()), 1),
        "median": round(float(df_app['age'].median()), 1),
        "min": int(df_app['age'].min()),
        "max": int(df_app['age'].max()),
        "std": round(float(df_app['age'].std()), 1),
        "cohorts": age_cohort_list
    }

    # 3. Employment & Income Discrepancy (Plot 04)
    emp_inc = df_app.groupby('employment_status').agg(
        count=('application_id', 'count'),
        mean_declared=('declared_income', 'mean'),
        mean_verified=('verified_income', 'mean'),
        median_declared=('declared_income', 'median'),
        median_verified=('verified_income', 'median')
    ).reset_index()

    emp_inc['mean_declared'] = emp_inc['mean_declared'].round(2)
    emp_inc['mean_verified'] = emp_inc['mean_verified'].round(2)
    emp_inc['mean_gap'] = (emp_inc['mean_verified'] - emp_inc['mean_declared']).round(2)
    emp_inc_list = emp_inc.sort_values(by='count', ascending=False).to_dict(orient='records')

    # 4. State Intake vs MGNREGA Public Works Performance (Plots 01 & 08)
    df_mgn = pd.read_csv(MGN_PATH)
    app_state = df_app.groupby('state').agg(
        applications=('application_id', 'count'),
        total_benefit=('benefit_amount', 'sum'),
        mean_benefit=('benefit_amount', 'mean')
    ).reset_index()

    mgn_state = df_mgn.groupby('state_name').agg(
        mgnrega_expenditure_lakhs=('total_exp_lakhs_inr', 'sum'),
        mgnrega_persondays=('persondays_central_liability', 'sum'),
        mgnrega_workers=('total_workers', 'sum')
    ).reset_index()

    merged_state = pd.merge(app_state, mgn_state, left_on='state', right_on='state_name', how='inner')
    merged_state['mgnrega_expenditure_lakhs'] = merged_state['mgnrega_expenditure_lakhs'].round(2)
    state_perf_list = merged_state.sort_values(by='applications', ascending=False).to_dict(orient='records')

    # 5. Correlation Matrix Heatmap (Plot 12)
    df_corr = pd.read_csv(CORR_PATH)
    piv = df_corr.pivot(index='variable_1', columns='variable_2', values='pearson_r').round(3)
    for c in piv.columns:
        for idx in piv.index:
            if pd.isna(piv.loc[idx, c]):
                piv.loc[idx, c] = piv.loc[c, idx]

    var_labels = {
        'age': 'Age',
        'declared_income': 'Declared Income',
        'verified_income': 'Verified Income',
        'benefit_amount': 'Benefit Amount',
        'previous_applications': 'Prev Applications',
        'previous_benefits': 'Prev Benefits',
        'fraud_risk_score': 'Risk Score'
    }
    cols = ['age', 'declared_income', 'verified_income', 'benefit_amount', 'previous_applications', 'previous_benefits', 'fraud_risk_score']
    readable_cols = [var_labels.get(c, c) for c in cols]

    matrix_points = []
    for i, r in enumerate(cols):
        for j, c in enumerate(cols):
            val = float(piv.loc[r, c])
            matrix_points.append([j, i, val]) # [x, y, value] for ECharts heatmap

    eda_payload = {
        "data_status": "VERIFIED_EMPIRICAL_EDA_ASSETS",
        "verification_indicator_rates": ind_data,
        "age_distribution": age_stats,
        "income_by_employment": emp_inc_list,
        "state_mgnrega_performance": state_perf_list,
        "correlation_heatmap": {
            "variables": readable_cols,
            "matrix": matrix_points
        }
    }

    with open(OUTPUT_EDA, "w", encoding="utf-8") as f:
        json.dump(eda_payload, f, indent=2)
    print(f"Saved EDA indicators to {OUTPUT_EDA}")

    # 6. Data Quality & Standardization Scorecard
    df_clean = pd.read_csv(CLEANING_PATH)
    df_outlier = pd.read_csv(OUTLIER_PATH)

    quality_payload = {
        "data_status": "VERIFIED_DATA_QUALITY_ASSETS",
        "summary": {
            "total_raw_datasets": 4,
            "total_processed_datasets": 4,
            "total_cleaning_actions": len(df_clean),
            "total_outliers_logged": len(df_outlier),
            "zero_missing_in_operational_data": True
        },
        "validation_scorecard": [
            {
                "dataset_name": "Indian Government Schemes",
                "source_file": "updated_data.csv",
                "clean_file": "government_schemes_clean.csv",
                "raw_rows": 3400,
                "clean_rows": 3397,
                "raw_cols": 11,
                "clean_cols": 10,
                "missing_before": 3442,
                "missing_after": 42,
                "duplicates_before": 3,
                "duplicates_after": 0,
                "cleaning_actions": "Dropped 100% empty column 'Unnamed: 9' (3,400 nulls), removed 3 duplicate schemes, normalized Title Case, retained 42 legitimate structural nulls."
            },
            {
                "dataset_name": "MGNREGA Rural Labor Baseline",
                "source_file": "NREGA (1).csv",
                "clean_file": "mgnrega_clean.csv",
                "raw_rows": 740,
                "clean_rows": 740,
                "raw_cols": 30,
                "clean_cols": 30,
                "missing_before": 0,
                "missing_after": 0,
                "duplicates_before": 0,
                "duplicates_after": 0,
                "cleaning_actions": "Standardized all 30 uppercase column headers to snake_case, standardized state and district names to Title Case, validated 28 metric columns."
            },
            {
                "dataset_name": "India District Census 2011",
                "source_file": "india-districts-census-2011.csv",
                "clean_file": "census_clean.csv",
                "raw_rows": 640,
                "clean_rows": 640,
                "raw_cols": 118,
                "clean_cols": 118,
                "missing_before": 0,
                "missing_after": 0,
                "duplicates_before": 0,
                "duplicates_after": 0,
                "cleaning_actions": "Standardized 118 columns to snake_case, modernized constitutional spelling 'ORISSA' -> 'Odisha', validated 115 integer demographic denominators."
            },
            {
                "dataset_name": "Welfare Applications & Verification",
                "source_file": "XBI_Gov_Applications_Fraud.csv",
                "clean_file": "application_verification_clean.csv",
                "raw_rows": 14432,
                "clean_rows": 14432,
                "raw_cols": 30,
                "clean_cols": 30,
                "missing_before": 0,
                "missing_after": 0,
                "duplicates_before": 0,
                "duplicates_after": 0,
                "cleaning_actions": "Standardized 30 operational attributes, verified 0 missing cells, masked financial identifiers, verified sequential verification gate flags."
            }
        ],
        "cleaning_log_sample": df_clean.head(8).to_dict(orient='records'),
        "outlier_summary_by_dataset": df_outlier['dataset'].value_counts().to_dict()
    }

    with open(OUTPUT_QUALITY, "w", encoding="utf-8") as f:
        json.dump(quality_payload, f, indent=2)
    print(f"Saved Data Quality intelligence to {OUTPUT_QUALITY}")

if __name__ == "__main__":
    build_datasets()

