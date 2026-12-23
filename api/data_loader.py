"""
Cached in-memory data loader and indexer for XBI-Gov Step 8 and Step 9 intelligence assets.
"""
import os
import json
from .config import DASHBOARD_DIR, DEMO_DIR

class GovernmentDataLoader:
    """
    Singleton class loading all Step 8 JSON intelligence files once on startup.
    Builds O(1) hash lookups for detail endpoints:
    - (state, district) -> regional record
    - scheme_id -> scheme record
    - application_id -> review queue record
    - application_id -> anomaly explanation record
    """
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(GovernmentDataLoader, cls).__new__(cls)
            cls._instance._load_all_data()
        return cls._instance

    def _load_all_data(self):
        print("[API DataLoader] Loading Step 8 intelligence datasets into memory...")
        self.kpis = self._read_json(os.path.join(DASHBOARD_DIR, "government_kpis.json"))
        self.regional = self._read_json(os.path.join(DASHBOARD_DIR, "regional_dashboard.json"))
        self.schemes = self._read_json(os.path.join(DASHBOARD_DIR, "scheme_dashboard.json"))
        self.review_queue = self._read_json(os.path.join(DASHBOARD_DIR, "review_queue.json"))
        self.anomalies = self._read_json(os.path.join(DASHBOARD_DIR, "anomaly_explanations.json"))
        self.low_reach = self._read_json(os.path.join(DASHBOARD_DIR, "low_reach_regions.json"))
        self.insights = self._read_json(os.path.join(DASHBOARD_DIR, "government_insights.json"))
        self.financial = self._read_json(os.path.join(DASHBOARD_DIR, "financial_intelligence.json"))
        self.verification = self._read_json(os.path.join(DASHBOARD_DIR, "verification_intelligence.json"))
        self.fairness = self._read_json(os.path.join(DASHBOARD_DIR, "fairness_monitoring.json"))
        self.governance = self._read_json(os.path.join(DASHBOARD_DIR, "governance_metadata.json"))

        trends_path = os.path.join(DASHBOARD_DIR, "trends_dashboard.json")
        self.trends = self._read_json(trends_path) if os.path.exists(trends_path) else {}

        eda_path = os.path.join(DASHBOARD_DIR, "eda_indicators.json")
        self.eda = self._read_json(eda_path) if os.path.exists(eda_path) else {}

        quality_path = os.path.join(DASHBOARD_DIR, "data_quality.json")
        self.quality = self._read_json(quality_path) if os.path.exists(quality_path) else {}

        # Build fast lookup indexes
        self._index_regional()
        self._index_schemes()
        self._index_review_queue()
        self._index_anomalies()
        print("[API DataLoader] All intelligence datasets successfully loaded and indexed.")

    def _read_json(self, path):
        if not os.path.exists(path):
            raise FileNotFoundError(f"Required intelligence asset not found: {path}")
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)

    def _index_regional(self):
        self.districts_by_state_district = {}
        for dist in self.regional.get("districts", []):
            st = dist.get("state", "").strip().lower()
            dt = dist.get("district", "").strip().lower()
            self.districts_by_state_district[(st, dt)] = dist

    def _index_schemes(self):
        self.schemes_by_id = {}
        for sch in self.schemes.get("schemes", []):
            sid = sch.get("scheme_id", "").strip().upper()
            self.schemes_by_id[sid] = sch

    def _index_review_queue(self):
        self.applications_by_id = {}
        for app in self.review_queue.get("applications", []):
            aid = app.get("application_id", "").strip().upper()
            self.applications_by_id[aid] = app

    def _index_anomalies(self):
        self.anomalies_by_id = {}
        for anom in self.anomalies.get("explanations", []):
            aid = anom.get("application_id", "").strip().upper()
            self.anomalies_by_id[aid] = anom

# Global singleton
data_loader = GovernmentDataLoader()
