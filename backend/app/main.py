from fastapi import FastAPI
import os
import sys
import time

# 🔥 FAST STARTUP LOG - CRITICAL FOR CLOUD RUN DEBUGGING
def log_startup(msg):
    print(f"🔥 [{time.strftime('%X')}] {msg}", file=sys.stderr)

log_startup("FastAPI starting...")
log_startup(f"Current working directory: {os.getcwd()}")
try:
    log_startup(f"Directory content: {os.listdir('.')}")
except:
    pass

from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import logging

# Load environment variables from .env file
load_dotenv()

log_startup("Importing database module...")
try:
    from app.database import init_db
except Exception as e:
    log_startup(f"❌ Failed to import database: {e}")
    def init_db():
        log_startup("⚠️ Dummy init_db called because database import failed.")

import importlib

# Map of (module_path, internal_variable_name)
route_modules = [
    ("app.auth.auth_routes", "auth_router"),
    ("app.ml.ml_routes", "ml_router"),
    ("app.prescriptions.prescription_routes", "prescription_router"),
    ("app.history.history_routes", "history_router"),
    ("app.users.user_routes", "user_router"),
    ("app.reminders.reminders_routes", "reminders_router"),
    ("app.family.family_routes", "family_router"),
    ("app.passport.passport_routes", "passport_router"),
    ("app.community.community_routes", "community_router"),
    ("app.alerts.alerts_routes", "alerts_router"),
    ("app.sos.sos_routes", "sos_router"),
    ("app.translate_routes", "translate_router"),
    ("app.payments.payment_routes", "payment_router"),
    ("app.doctor.doctor_routes", "doctor_router"),
    ("app.pharmacist.pharmacist_routes", "pharmacist_router"),
    ("app.admin.admin_routes", "admin_router"),
    ("app.marketplace.marketplace_routes", "marketplace_router"),
    ("app.merge.merge_routes", "merge_router"),
    ("app.analytics.analytics_routes", "analytics_router"),
    ("app.refill.refill_routes", "refill_router"),
    ("app.location.location_routes", "location_router"),
    ("app.consultation.consultation_routes", "consultation_router"),
]

loaded_routers = {}

for module_path, name in route_modules:
    try:
        log_startup(f"Importing {name} from {module_path}...")
        mod = importlib.import_module(module_path)
        loaded_routers[name] = mod.router
    except Exception as e:
        log_startup(f"❌ Failed to import {module_path}: {e}")
        loaded_routers[name] = None

log_startup("All routes import attempts finished. Initializing FastAPI app...")
app = FastAPI(title="Zovida Backend")

# ⚠️ CLOUD RUN FIX: Use /tmp/uploads because the container filesystem is read-only.
if os.getenv("K_SERVICE"):
    UPLOAD_DIR = "/tmp/uploads"
else:
    UPLOAD_DIR = "uploads"

# Ensure uploads directory exists
os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# ✅ Configure CORS
# Allow Vercel apps and localhost by default
origins_str = os.getenv("ALLOWED_ORIGINS", "")
origins = [origin.strip() for origin in origins_str.split(",")] if origins_str else []

# Add default development origins
origins.extend([
    "http://localhost:5173",
    "http://localhost:8080",
    "http://localhost:3000",
])

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_origin_regex=r"https://.*\.vercel\.app",  # Allow all Vercel deployments
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Health Check Endpoint (Critical for Cloud Run)
@app.get("/")
def health_check():
    return {"status": "ok", "service": "zovida-backend", "time": time.time()}

# ✅ Initialize database on startup
@app.on_event("startup")
async def startup():
    try:
        start_time = time.time()
        print(f"🔥 [{time.strftime('%X')}] Executing startup routine...", file=sys.stderr)
        
        # Initialize DB (might block, so we log before and after)
        print("🔥 Initializing database...", file=sys.stderr)
        try:
            init_db()
            print(f"🔥 [{time.strftime('%X')}] Database initialized successfully.", file=sys.stderr)
        except Exception as db_e:
            print(f"🔥 ERROR initializing database: {db_e}", file=sys.stderr)
        
        logging.basicConfig(level=logging.INFO)
        logger = logging.getLogger("zovida")
        logger.info("="*50)
        logger.info("ZOVIDA BACKEND STARTUP CONFIGURATION CHECK")
        logger.info("="*50)
        services = {
            "Azure AI Vision (OCR)": "AZURE_VISION_KEY",
            "Groq AI (Analysis)": "GROQ_API_KEY",
            "Gemini AI (Fallback)": "GOOGLE_API_KEY",
            "Twilio (SMS)": "TWILIO_ACCOUNT_SID",
            "Azure Cosmos DB": "COSMOS_KEY",
            "Azure Translator": "AZURE_TRANSLATOR_KEY"
        }
        
        for name, var in services.items():
            status = "CONFIGURED" if os.getenv(var) else "MISSING"
            logger.info(f"{name:25}: {status}")
        
        logger.info("="*50)
        print(f"🔥 [{time.strftime('%X')}] Startup routine completed in {time.time() - start_time:.2f}s.", file=sys.stderr)
    except Exception as e:
        print(f"🔥 FATAL STARTUP ERROR: {e}", file=sys.stderr)
        # We don't raise here to allow the container to start and log the error, 
        # otherwise Cloud Run just says "failed to start" without details.


# ✅ Register routers safely
for name, router in loaded_routers.items():
    if router:
        try:
            app.include_router(router, prefix="/api")
            log_startup(f"✅ Registered {name} with prefix /api")
        except Exception as e:
            log_startup(f"❌ Failed to register {name}: {e}")
    else:
        log_startup(f"⚠️ Skipping registration of {name} due to import failure.")


@app.get("/")
def root():
    return {"status": "Zovida backend running"}
