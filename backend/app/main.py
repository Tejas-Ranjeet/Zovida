from fastapi import FastAPI
import os
import sys

# 🔥 FAST STARTUP LOG - CRITICAL FOR CLOUD RUN DEBUGGING
print("🔥 FastAPI starting...", file=sys.stderr)
print(f"🔥 Current working directory: {os.getcwd()}", file=sys.stderr)
print(f"🔥 Directory content: {os.listdir('.')}", file=sys.stderr)

from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import logging

# Load environment variables from .env file
load_dotenv()

from app.database import init_db
from app.auth.auth_routes import router as auth_router
from app.ml.ml_routes import router as ml_router
from app.prescriptions.prescription_routes import router as prescription_router
from app.history.history_routes import router as history_router
from app.users.user_routes import router as user_router
from app.reminders.reminders_routes import router as reminders_router
from app.family.family_routes import router as family_router
from app.passport.passport_routes import router as passport_router
from app.community.community_routes import router as community_router
from app.alerts.alerts_routes import router as alerts_router
from app.translate_routes import router as translate_router
from app.payments.payment_routes import router as payment_router
from app.doctor.doctor_routes import router as doctor_router
from app.pharmacist.pharmacist_routes import router as pharmacist_router
from app.admin.admin_routes import router as admin_router
from app.marketplace.marketplace_routes import router as marketplace_router
from app.merge.merge_routes import router as merge_router
from app.analytics.analytics_routes import router as analytics_router
from app.refill.refill_routes import router as refill_router
from app.location.location_routes import router as location_router
from app.consultation.consultation_routes import router as consultation_router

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
# Allow all origins by default for Vercel deployment unless restricted by env var
origins_str = os.getenv("ALLOWED_ORIGINS", "*")
origins = [origin.strip() for origin in origins_str.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Initialize database on startup
@app.on_event("startup")
def startup():
    try:
        import time
        start_time = time.time()
        print(f"🔥 [{time.strftime('%X')}] Executing startup routine...", file=sys.stderr)
        
        init_db()
        print(f"🔥 [{time.strftime('%X')}] Database initialized successfully ({time.time() - start_time:.2f}s).", file=sys.stderr)
        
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


# ✅ Register routers
app.include_router(auth_router)
app.include_router(ml_router)
app.include_router(prescription_router)
app.include_router(history_router)
app.include_router(user_router)
app.include_router(reminders_router)
app.include_router(family_router)
app.include_router(passport_router)
app.include_router(community_router)
app.include_router(alerts_router)
app.include_router(translate_router)
app.include_router(payment_router)
app.include_router(doctor_router)
app.include_router(pharmacist_router)
app.include_router(admin_router)
app.include_router(marketplace_router)
app.include_router(merge_router)
app.include_router(analytics_router)
app.include_router(refill_router)
app.include_router(location_router)
app.include_router(consultation_router)


@app.get("/")
def root():
    return {"status": "Zovida backend running"}
