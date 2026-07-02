from fastapi import APIRouter, UploadFile, File, Form, Request
from pydantic import BaseModel
from app.prescriptions.prescription_service import process_prescription
from app.prescriptions.ocr_service import extract_text
from app.database import get_db
from app.core.types import UserID
from app.core.validators import validate_user_id
from typing import List, Optional
import shutil
import os
import uuid

router = APIRouter(prefix="/prescriptions", tags=["Prescriptions"])

class ManualEntryRequest(BaseModel):
    user_id: UserID
    drugs: List[str]
    add_to_existing: Optional[bool] = False

@router.post("/upload")
async def upload_prescription(request: Request, file: UploadFile = File(...)):
    # ⚠️ CLOUD RUN FIX: Use /tmp/uploads because the container filesystem is read-only.
    if os.getenv("K_SERVICE"):
        upload_dir = "/tmp/uploads/prescriptions"
    else:
        upload_dir = "uploads/prescriptions"

    # Create uploads directory if not exists
    os.makedirs(upload_dir, exist_ok=True)
    
    # Generate unique filename
    file_ext = file.filename.split(".")[-1] if "." in file.filename else "jpg"
    filename = f"{uuid.uuid4()}.{file_ext}"
    file_path = os.path.join(upload_dir, filename)
    
    # Save file
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    # Return URL (dynamically constructed)
    base_url = str(request.base_url).rstrip("/")
    return {"url": f"{base_url}/uploads/prescriptions/{filename}", "filename": filename}

@router.post("/scan")
async def scan_prescription(
    user_id: str = Form(...), # Keep as str for Form, then validate/convert
    file: UploadFile = File(...),
    add_to_existing: bool = Form(False)
):
    # Use the centralized validator
    from app.core.validators import validate_user_id
    valid_user_id = validate_user_id(user_id)

    text = extract_text(file)
    analysis = process_prescription(valid_user_id, text, add_to_existing)

    return {
        "extracted_text": text,
        "analysis": analysis
    }

@router.post("/manual")
async def manual_entry(data: ManualEntryRequest):
    validate_user_id(data.user_id)
    # For manual entry, we already have the drugs, so we join them to simulate text 
    # or we can modify process_prescription to take a list of drugs.
    # Let's just join them for now to reuse process_prescription.
    text = " ".join(data.drugs)
    analysis = process_prescription(data.user_id, text, data.add_to_existing)
    
    return {
        "drugs": data.drugs,
        "analysis": analysis
    }

@router.get("/timeline/{user_id}")
async def get_medication_timeline(user_id: UserID):
    validate_user_id(user_id)
    conn = get_db()
    cursor = conn.cursor()
    
    # Handle numeric vs string ID for DB query
    query_id = int(user_id) if user_id.isdigit() else user_id
    
    # Get all medication visits with their medications
    cursor.execute("""
        SELECT mv.id, mv.visit_date, mv.visit_number, um.drug_name
        FROM medication_visits mv
        LEFT JOIN user_medications um ON mv.id = um.visit_id
        WHERE mv.user_id = ?
        ORDER BY mv.visit_date DESC
    """, (query_id,))
    
    rows = cursor.fetchall()
    conn.close()
    
    # Group medications by visit
    timeline = {}
    for row in rows:
        visit_id = row["id"]
        if visit_id not in timeline:
            timeline[visit_id] = {
                "visit_id": visit_id,
                "visit_date": row["visit_date"],
                "visit_number": row["visit_number"],
                "medicines": []
            }
        if row["drug_name"]:
            timeline[visit_id]["medicines"].append(row["drug_name"])
    
    # Convert to list and return
    return {
        "timeline": list(timeline.values())
    }
