from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from app.database import get_db
from app.auth.sms_service import send_emergency_sms
from typing import Optional
import sqlite3

router = APIRouter(prefix="/sos", tags=["SOS"])

class SOSTriggerRequest(BaseModel):
    user_id: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    status: str = "active"

@router.post("/trigger")
def trigger_sos(request: SOSTriggerRequest):
    conn = get_db()
    cursor = conn.cursor()
    
    # 1. Log to DB
    try:
        cursor.execute(
            "INSERT INTO sos_alerts (user_id, latitude, longitude, status) VALUES (?, ?, ?, ?)",
            (request.user_id, request.latitude, request.longitude, request.status)
        )
        conn.commit()
    except Exception as e:
        print(f"Error logging SOS: {e}")
        # Continue even if DB fails, priority is notification
        
    # 2. Fetch User & Contacts
    # Hybrid lookup: try direct ID match first
    user_query = cursor.execute("SELECT name, phone, emergency_contact_name, emergency_contact_phone FROM users WHERE id = ?", (request.user_id,)).fetchone()
    
    if not user_query:
        # If user_id is string but DB expects int, or vice versa, this query handles exact matches.
        # If no match, it might be a type mismatch.
        pass
             
    if not user_query:
         raise HTTPException(status_code=404, detail="User not found")
             
    user_name = user_query[0]
    # user_phone = user_query[1]
    e_name = user_query[2]
    e_phone = user_query[3]
    
    family_query = cursor.execute("SELECT name, phone FROM family WHERE user_id = ?", (request.user_id,)).fetchall()
    
    # 3. Send SMS
    contacts_notified = []
    
    message = f"SOS ALERT: {user_name} has triggered an emergency alert."
    if request.latitude and request.longitude:
        message += f" Location: https://maps.google.com/?q={request.latitude},{request.longitude}"
    
    # Notify Primary Emergency Contact
    if e_phone:
        if send_emergency_sms(e_phone, message):
            contacts_notified.append(f"{e_name} ({e_phone})")
            
    # Notify Family
    for member in family_query:
        if send_emergency_sms(member[1], message):
            contacts_notified.append(f"{member[0]} ({member[1]})")
            
    return {
        "status": "success",
        "message": "SOS Alert Broadcasted",
        "contacts_notified": contacts_notified
    }
