import os
from pathlib import Path
BASE_DIR = Path(__file__).resolve().parent
SECRET_KEY = os.environ["DJANGO_SECRET_KEY"]
DEBUG = False
ALLOWED_HOSTS = [v.strip() for v in os.environ.get("DJANGO_ALLOWED_HOSTS","localhost,127.0.0.1").split(",") if v.strip()]
ROOT_URLCONF = "demo_urls"
INSTALLED_APPS = ["django.contrib.contenttypes", "django.contrib.auth", "portfolio_catalog"]
DEFAULT_AUTO_FIELD = "django.db.models.AutoField"
DATA = Path(os.environ.get("TM_DEMO_DB", BASE_DIR / "demo.sqlite3")).resolve()
DATABASES = {"default":{"ENGINE":"django.db.backends.sqlite3","NAME":str(DATA) if os.environ.get("TM_DEMO_BUILD") == "1" else DATA.as_uri() + "?mode=ro"}}
MIDDLEWARE=["django.middleware.security.SecurityMiddleware","django.middleware.clickjacking.XFrameOptionsMiddleware"]
SECURE_REFERRER_POLICY="no-referrer"
X_FRAME_OPTIONS="DENY"
USE_TZ=True

