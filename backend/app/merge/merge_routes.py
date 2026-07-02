from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends
from app.database import get_db
from app.prescriptions.ocr_service import extract_text
from app.prescriptions.prescription_service import extract_drugs
from app.ml.ai_service import analyze_medications
from app.core.types import UserID
from app.core.validators import validate_user_id
import uuid
import json
import logging
from typing import List

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/merge-sessions", tags=["Multi-Prescription Merge"])

@router.post("")
def create_session(user_id: str = Form(...)):
    try:
        conn = get_db()
        cursor = conn.cursor()
        
        session_id = str(uuid.uuid4())
        
        # Validate and convert user_id
        valid_user_id = validate_user_id(user_id)
        query_id = int(valid_user_id) if isinstance(valid_user_id, int) else str(valid_user_id)
        
        cursor.execute("INSERT INTO merge_sessions (id, user_id) VALUES (?, ?)", (session_id, query_id))
        conn.commit()
        conn.close()
        
        return {"session_id": session_id, "status": "active"}
    except Exception as e:
        logger.error(f"🔥 ERROR creating session: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to create session: {str(e)}")

@router.post("/{session_id}/add-prescription")
async def add_prescription(session_id: str, file: UploadFile = File(...)):
    conn = get_db()
    cursor = conn.cursor()
    
    # Check session exists
    cursor.execute("SELECT id FROM merge_sessions WHERE id = ?", (session_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Extract text
    text = extract_text(file)
    if not text or text.startswith("ERROR"):
        # Allow fallback to dummy text if OCR fails for demo? 
        # For now, let's return error if strictly required, but for resilience:
        if not text: text = "Error extracting text"
    
    # Save item
    # Mock image URL for now since we don't have real blob storage upload here yet 
    # (User mentioned Azure Blob Storage, but I don't have keys/setup code for it in snippet).
    # I'll store a placeholder URL.
    image_url = f"https://placeholder.com/prescription_{uuid.uuid4()}"
    
    cursor.execute("""
        INSERT INTO merge_session_items (session_id, prescription_text, prescription_image_url) 
        VALUES (?, ?, ?)
    """, (session_id, text, image_url))
    
    conn.commit()
    conn.close()
    
    return {"message": "Prescription added", "extracted_text": text}

@router.get("/{session_id}")
def get_session(session_id: str):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM merge_sessions WHERE id = ?", (session_id,))
    session = cursor.fetchone()
    if not session:
        conn.close()
        raise HTTPException(status_code=404, detail="Session not found")
        
    cursor.execute("SELECT * FROM merge_session_items WHERE session_id = ?", (session_id,))
    items = [dict(row) for row in cursor.fetchall()]
    
    conn.close()
    return {**dict(session), "items": items}

@router.post("/{session_id}/compute-risk")
def compute_risk(session_id: str):
    conn = get_db()
    cursor = conn.cursor()
    
    # Get all texts
    cursor.execute("SELECT prescription_text FROM merge_session_items WHERE session_id = ?", (session_id,))
    rows = cursor.fetchall()
    if not rows:
        conn.close()
        raise HTTPException(status_code=400, detail="No prescriptions in session")
    
    all_text = " ".join([row[0] for row in rows])
    
    # 1. Extract Drug Names
    drugs = extract_drugs(all_text)
    
    # 2. Analyze with AI (Normalization, Interactions, Safety Passport)
    # This returns the structured JSON user wants
    analysis_result = analyze_medications(drugs)
    
    if "error" in analysis_result:
        conn.close()
        raise HTTPException(status_code=500, detail=analysis_result["error"])
    
    # 3. Store Result
    risk_score = analysis_result.get("overallRisk", "Unknown").title()
    risk_report = json.dumps(analysis_result)
    
    # Get user_id from session
    cursor.execute("SELECT user_id FROM merge_sessions WHERE id = ?", (session_id,))
    user_id = cursor.fetchone()[0]
    
    cursor.execute("""
        INSERT INTO merged_med_lists (session_id, user_id, risk_score, risk_report)
        VALUES (?, ?, ?, ?)
    """, (session_id, user_id, risk_score, risk_report))
    list_id = cursor.lastrowid
    
    # 4. Store Individual Items
    medicines = analysis_result.get("medicines", [])
    for med in medicines:
        cursor.execute("""
            INSERT INTO merged_med_items (list_id, medicine_name, dosage, generic_name, is_brand)
            VALUES (?, ?, ?, ?, ?)
        """, (
            list_id, 
            med.get("name"), 
            med.get("dosage"), 
            ", ".join(med.get("components", [])), # Store generic/components 
            1 # Assuming extracted names are brands/trade names mostly
        ))
        
    # Mark session completed
    cursor.execute("UPDATE merge_sessions SET status = 'completed' WHERE id = ?", (session_id,))
    
    conn.commit()
    conn.close()
    
    return {
        "list_id": list_id,
        "risk_score": risk_score,
        "report": analysis_result
    }
