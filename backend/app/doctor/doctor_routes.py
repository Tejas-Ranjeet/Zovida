from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel
from typing import List, Optional
import os
import logging
from app.database import get_db
from groq import Groq

router = APIRouter(prefix="/doctor", tags=["Doctor"])
logger = logging.getLogger("zovida")

class ReviewNote(BaseModel):
    patient_id: int
    passport_id: str
    note: str
    risk_level: str

class TranscriptRequest(BaseModel):
    text: str

class RiskReviewDecision(BaseModel):
    review_id: str
    decision: str
    justification: Optional[str] = None

# Mock In-Memory DB for Demo Persistence
# NOTE: For production with Cloud Run multiple instances, this in-memory store 
# MUST be replaced with Redis or a persistent database to ensure state consistency.
MOCK_RISK_REVIEWS = [
    {
        "id": "REV-9901",
        "patient": "Vikram Singh",
        "age": 62,
        "medications": ["Warfarin 5mg", "Aspirin 75mg"],
        "interaction": "Major bleeding risk (Severity: High)",
        "clinical_context": "Patient has history of stent placement.",
        "severity": "critical",
        "time": "5 mins ago"
    },
    {
        "id": "REV-9902",
        "patient": "Anita Desai",
        "age": 45,
        "medications": ["Fluoxetine", "Tramadol"],
        "interaction": "Risk of Serotonin Syndrome",
        "clinical_context": "Depression + Chronic Pain management.",
        "severity": "high",
        "time": "15 mins ago"
    }
]

@router.post("/scribe/analyze")
async def analyze_transcript(request: TranscriptRequest):
    try:
        api_key = os.getenv("GROQ_API_KEY")
        if not api_key:
             # Fallback mock if no key
             return {
                 "analysis": {
                    "subjective": "Patient reports severe headache and nausea starting 2 days ago.",
                    "objective": "BP 120/80, Temp 98.6F. No visible distress.",
                    "assessment": "Likely tension headache or migraine.",
                    "plan": "Prescribed Ibuprofen 400mg. Rest and hydration recommended."
                 }
             }
        
        client = Groq(api_key=api_key)
        
        completion = client.chat.completions.create(
            messages=[
                {
                    "role": "system",
                    "content": "You are an expert medical scribe. Convert the following consultation transcript into structured SOAP notes (Subjective, Objective, Assessment, Plan). Return ONLY JSON."
                },
                {
                    "role": "user",
                    "content": request.text
                }
            ],
            model="mixtral-8x7b-32768",
            temperature=0.3,
        )
        
        # In a real app, we'd parse the JSON string from content
        # For simplicity/robustness in demo, we return the raw content text which usually is the notes
        return {"analysis": completion.choices[0].message.content}

    except Exception as e:
        logger.error(f"Scribe error: {e}")
        raise HTTPException(status_code=500, detail="Failed to analyze transcript")

@router.get("/dashboard-stats/{doctor_id}")
def get_stats(doctor_id: int):
    conn = get_db()
    cursor = conn.cursor()
    
    stats = {}
    
    # Real DB Counts
    cursor.execute("SELECT COUNT(*) FROM consultations WHERE doctor_id = ? AND status = 'pending'", (doctor_id,))
    stats['pending_reviews'] = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM consultations WHERE doctor_id = ? AND status = 'completed'", (doctor_id,))
    stats['completed_reviews'] = cursor.fetchone()[0]
    
    # For now, active patients can be those who have had a consultation with this doctor
    cursor.execute("SELECT COUNT(DISTINCT patient_id) FROM consultations WHERE doctor_id = ?", (doctor_id,))
    stats['active_patients'] = cursor.fetchone()[0]
    
    # Calculate earnings (sum of amount for paid/completed consultations)
    cursor.execute("SELECT SUM(amount) FROM consultations WHERE doctor_id = ? AND status IN ('paid', 'completed')", (doctor_id,))
    earnings = cursor.fetchone()[0]
    stats['earnings'] = earnings if earnings else 0
    
    conn.close()
    return stats

@router.get("/patients/{doctor_id}")
def get_patients(doctor_id: int):
    # In a real app, this would join with a 'doctor_patient_access' table
    # For MVP, we'll return all 'patient' users
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, email, age, gender FROM users WHERE role = 'patient'")
    patients = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return patients

@router.post("/review")
def create_review(review: ReviewNote):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "INSERT INTO doctor_reviews (doctor_id, patient_id, passport_id, note, risk_level) VALUES (?, ?, ?, ?, ?)",
        (1, review.patient_id, review.passport_id, review.note, review.risk_level) # Hardcoded doctor_id 1 for MVP
    )
    conn.commit()
    conn.close()
    return {"message": "Review submitted successfully"}

@router.get("/consultations/{doctor_id}")
def get_consultations(doctor_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT c.*, u.name as patient_name 
        FROM consultations c 
        JOIN users u ON c.patient_id = u.id 
        WHERE c.doctor_id = ?
    """, (doctor_id,))
    consultations = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return consultations

@router.get("/risk-reviews/{doctor_id}")
def get_doctor_risk_reviews(doctor_id: int):
    # Return the current in-memory state
    return MOCK_RISK_REVIEWS

@router.post("/risk-reviews/decision")
def submit_risk_review_decision(decision: RiskReviewDecision):
    global MOCK_RISK_REVIEWS
    # Find and remove the review from the mock DB to simulate processing
    initial_len = len(MOCK_RISK_REVIEWS)
    MOCK_RISK_REVIEWS = [r for r in MOCK_RISK_REVIEWS if r['id'] != decision.review_id]
    
    if len(MOCK_RISK_REVIEWS) < initial_len:
        logger.info(f"Doctor decision for {decision.review_id}: {decision.decision} - {decision.justification}")
        return {"status": "success", "message": "Review processed successfully"}
    else:
        # If not found, maybe it was already processed
        raise HTTPException(status_code=404, detail="Review not found or already processed")
