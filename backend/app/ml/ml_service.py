from app.database import get_db
from app.ml.model_utils import predict_interaction
from app.core.types import UserID
import joblib
import os

BASE_DIR = os.path.dirname(__file__)
MODEL_DIR = os.path.join(BASE_DIR, "saved_models")

# Global variables for lazy loading
model = None
vectorizer = None
label_encoder = None

def load_models():
    global model, vectorizer, label_encoder
    if model is None:
        try:
            print("Loading ML models...", flush=True)
            model = joblib.load(os.path.join(MODEL_DIR, "interaction_model.pkl"))
            vectorizer = joblib.load(os.path.join(MODEL_DIR, "vectorizer.pkl"))
            label_encoder = joblib.load(os.path.join(MODEL_DIR, "label_encoder.pkl"))
            print("ML models loaded successfully.", flush=True)
        except Exception as e:
            print(f"Error loading ML models: {e}", flush=True)
            # Don't crash, just log. The prediction will fail later if called.

def check_interaction(drug1: str, drug2: str, user_id: UserID = None):
    # Ensure models are loaded
    load_models()
    
    if model is None or vectorizer is None:
        return "Error: Models not loaded", 0.0

    level, confidence = predict_interaction(
        drug1, drug2, model, vectorizer, label_encoder
    )

    # ✅ SAVE TO HISTORY IF USER PROVIDED
    if user_id is not None:
        conn = get_db()
        cursor = conn.cursor()

        query_id = int(user_id) if user_id.isdigit() else user_id
        cursor.execute("""
        INSERT INTO history (user_id, drug1, drug2, level, confidence)
        VALUES (?, ?, ?, ?, ?)
        """, (query_id, drug1, drug2, level, confidence))

        conn.commit()
        conn.close()

    return level, confidence
