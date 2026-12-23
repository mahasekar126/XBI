"""
XBI-Gov API Configuration Settings
"""
import os

BASE_DIR = r"d:\BI"
DATA_DIR = os.path.join(BASE_DIR, "data")
DASHBOARD_DIR = os.path.join(DATA_DIR, "dashboard")
DEMO_DIR = os.path.join(DATA_DIR, "demo")

CORS_ORIGINS = "*"
DEFAULT_PAGE_LIMIT = 50
MAX_PAGE_LIMIT = 500
