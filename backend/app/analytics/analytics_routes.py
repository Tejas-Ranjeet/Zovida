from fastapi import APIRouter, HTTPException, Depends, Header
from app.database import get_db
from app.core.types import UserID
from app.core.validators import validate_user_id
from typing import Optional
from datetime import datetime, timedelta

router = APIRouter(prefix="/analytics", tags=["Analytics"])

def get_current_user_id(x_user_id: Optional[str] = Header(None)) -> UserID:
    if not x_user_id:
        raise HTTPException(status_code=401, detail="X-User-Id header required")
    return validate_user_id(x_user_id)

@router.get("/admin/overview")
def get_admin_overview(user_id: UserID = Depends(get_current_user_id)):
    conn = get_db()
    cursor = conn.cursor()
    
    # Handle numeric vs string ID for DB query
    query_id = int(user_id) if user_id.isdigit() else user_id
    
    # Verify admin
    cursor.execute("SELECT role FROM users WHERE id = ?", (query_id,))
    user = cursor.fetchone()
    if not user or user['role'] != 'admin':
        conn.close()
        raise HTTPException(status_code=403, detail="Admin access required")

    stats = {}
    
    # Real DB Queries
    cursor.execute("SELECT COUNT(*) FROM passports")
    stats['total_passports'] = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM prescriptions")
    stats['total_prescriptions'] = cursor.fetchone()[0] # Assuming prescriptions table exists or we count from history
    
    # If prescriptions table doesn't exist (it might be in history or new table), we'll handle it.
    # Checking `history` table for now as a proxy if `prescriptions` isn't fully populated yet
    cursor.execute("SELECT COUNT(*) FROM history") 
    stats['total_scans'] = cursor.fetchone()[0]

    cursor.execute("SELECT COUNT(*) FROM consultations")
    stats['consult_requests'] = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM orders")
    stats['marketplace_orders'] = cursor.fetchone()[0]
    
    # WAU: Users active in last 7 days (based on login/creation/interaction)
    seven_days_ago = (datetime.now() - timedelta(days=7)).strftime('%Y-%m-%d %H:%M:%S')
    cursor.execute("""
        SELECT COUNT(DISTINCT user_id) FROM (
            SELECT user_id FROM history WHERE timestamp > ?
            UNION 
            SELECT user_id FROM orders WHERE created_at > ?
            UNION
            SELECT patient_id as user_id FROM consultations WHERE created_at > ?
        )
    """, (seven_days_ago, seven_days_ago, seven_days_ago))
    stats['wau'] = cursor.fetchone()[0]

    # Retention (Basic): Users who registered > 7 days ago and were active in last 7 days
    # This is a simplification
    cursor.execute("SELECT COUNT(*) FROM users WHERE created_at < ?", (seven_days_ago,)) # Assuming created_at exists, if not we skip
    # stats['retention_rate'] = ... (Implementing simple retention is hard without robust tracking)
    
    conn.close()
    return stats

@router.get("/doctor/me")
def get_doctor_analytics(user_id: UserID = Depends(get_current_user_id)):
    conn = get_db()
    cursor = conn.cursor()
    
    # Handle numeric vs string ID for DB query
    query_id = int(user_id) if user_id.isdigit() else user_id
    
    stats = {}
    cursor.execute("SELECT COUNT(*) FROM doctor_reviews WHERE doctor_id = ?", (query_id,))
    stats['reviews_submitted'] = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM consultations WHERE doctor_id = ?", (query_id,))
    stats['consultations'] = cursor.fetchone()[0]
    
    conn.close()
    return stats

@router.get("/pharmacy/me")
def get_pharmacy_analytics(user_id: UserID = Depends(get_current_user_id)):
    conn = get_db()
    cursor = conn.cursor()
    
    # Handle numeric vs string ID for DB query
    query_id = int(user_id) if user_id.isdigit() else user_id
    
    stats = {}
    cursor.execute("SELECT COUNT(*) FROM orders WHERE pharmacy_id = ?", (query_id,))
    stats['orders_received'] = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM orders WHERE pharmacy_id = ? AND status = 'accepted'", (query_id,))
    stats['accepted_orders'] = cursor.fetchone()[0]
    
    cursor.execute("SELECT SUM(total_amount) FROM orders WHERE pharmacy_id = ? AND payment_status = 'paid'", (query_id,))
    revenue = cursor.fetchone()[0]
    stats['revenue'] = revenue if revenue else 0
    
    conn.close()
    return stats
