from fastapi import APIRouter, HTTPException, Depends, Header, WebSocket, WebSocketDisconnect
from app.database import get_db
from pydantic import BaseModel
from typing import List, Optional
from app.core.types import UserID
from app.core.validators import validate_user_id
import asyncio
import random
import json
from app.core.socket_manager import manager

router = APIRouter(prefix="/admin", tags=["Admin Panel"])

@router.websocket("/ws/revenue")
async def revenue_websocket(websocket: WebSocket):
    await manager.connect(websocket, "admin_revenue")
    try:
        while True:
            # Simulate real-time revenue updates every 5 seconds
            await asyncio.sleep(5)
            update = {
                "type": "revenue_update",
                "amount": random.randint(50, 500),
                "timestamp": "Just now"
            }
            await manager.broadcast(update, "admin_revenue")
    except WebSocketDisconnect:
        manager.disconnect(websocket, "admin_revenue")

class VerificationAction(BaseModel):
    user_id: UserID
    action: str # approve, reject, block, unblock

# --- RBAC Middleware ---
def require_admin(x_user_id: Optional[str] = Header(None)) -> UserID:
    if not x_user_id:
        raise HTTPException(status_code=401, detail="X-User-Id header required")
    
    user_id = validate_user_id(x_user_id)
    query_id = int(user_id) if user_id.isdigit() else user_id

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT role FROM users WHERE id = ?", (query_id,))
    user = cursor.fetchone()
    conn.close()
    
    if not user or user['role'] != 'admin':
        raise HTTPException(status_code=403, detail="Admin access required")
    return user_id

@router.get("/pending-users", dependencies=[Depends(require_admin)])
def get_pending_users():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, name, email, role, license_number, specialty, address, verification_status, phone 
        FROM users 
        WHERE verification_status = 'pending' AND role IN ('doctor', 'pharmacist')
    """)
    users = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return users

@router.get("/users", dependencies=[Depends(require_admin)])
def get_all_users():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT id, name, email, role, verification_status, created_at
        FROM users
        ORDER BY created_at DESC
    """)
    users = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return users

@router.post("/verify-user", dependencies=[Depends(require_admin)])
def verify_user(action: VerificationAction):
    conn = get_db()
    cursor = conn.cursor()
    
    new_status = 'pending'
    if action.action == 'approve':
        new_status = 'approved'
    elif action.action == 'reject':
        new_status = 'rejected'
    elif action.action == 'block':
        new_status = 'blocked'
    elif action.action == 'unblock':
        # Restore to approved if they were previously blocked? Or pending?
        # Let's default to approved if they are doctor/pharmacy, or just approved.
        new_status = 'approved' 
    
    query_id = int(action.user_id) if action.user_id.isdigit() else action.user_id
    cursor.execute("UPDATE users SET verification_status = ? WHERE id = ?", (new_status, query_id))
    
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="User not found")
        
    conn.commit()
    conn.close()
    return {"message": f"User status updated to {new_status}"}

@router.get("/stats", dependencies=[Depends(require_admin)])
def get_admin_stats():
    conn = get_db()
    cursor = conn.cursor()
    
    stats = {}
    
    # User Counts
    cursor.execute("SELECT COUNT(*) FROM users WHERE role='patient'")
    stats['total_patients'] = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM users WHERE role='doctor'")
    stats['total_doctors'] = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM users WHERE role='pharmacist'")
    stats['total_pharmacists'] = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM users WHERE verification_status='pending'")
    stats['pending_approvals'] = cursor.fetchone()[0]

    # Analytics
    # 1. Total Prescriptions Scanned (Approximation: History entries + Merge Items)
    cursor.execute("SELECT COUNT(*) FROM history")
    history_count = cursor.fetchone()[0]
    cursor.execute("SELECT COUNT(*) FROM merge_session_items")
    scan_count = cursor.fetchone()[0]
    stats['total_prescriptions_scanned'] = history_count + scan_count

    # 2. Total Safety Passports Generated
    cursor.execute("SELECT COUNT(*) FROM passports")
    stats['total_passports_generated'] = cursor.fetchone()[0]

    # 3. Critical Interactions Detected
    # Checking history for 'Critical' or 'High' level
    cursor.execute("SELECT COUNT(*) FROM history WHERE level IN ('Critical', 'High Risk', 'danger')")
    critical_history = cursor.fetchone()[0]
    # Checking merged lists for High risk
    cursor.execute("SELECT COUNT(*) FROM merged_med_lists WHERE risk_score = 'High'")
    critical_merged = cursor.fetchone()[0]
    stats['critical_interactions_detected'] = critical_history + critical_merged

    # 4. Consult Requests Count
    cursor.execute("SELECT COUNT(*) FROM consultations")
    stats['consult_requests_count'] = cursor.fetchone()[0]

    # 5. Refill/Marketplace Orders Count
    cursor.execute("SELECT COUNT(*) FROM orders")
    stats['total_orders'] = cursor.fetchone()[0]

    # 6. Weekly Active Users (WAU)
    # Users active in last 7 days. We check multiple tables for activity.
    # Note: SQLite 'now' is UTC usually.
    seven_days_ago = "datetime('now', '-7 days')"
    
    cursor.execute(f"""
        SELECT COUNT(DISTINCT user_id) FROM (
            SELECT user_id FROM history WHERE timestamp > {seven_days_ago}
            UNION
            SELECT user_id FROM passports WHERE timestamp > {seven_days_ago}
            UNION
            SELECT patient_id as user_id FROM orders WHERE created_at > {seven_days_ago}
            UNION
            SELECT patient_id as user_id FROM consultations WHERE created_at > {seven_days_ago}
            UNION
            SELECT user_id FROM merge_sessions WHERE created_at > {seven_days_ago}
        )
    """)
    stats['wau'] = cursor.fetchone()[0]

    # 7. 7-day Retention Estimate (Basic)
    # Users who joined > 7 days ago AND were active in last 7 days
    # / Total users who joined > 7 days ago
    
    cursor.execute(f"SELECT id FROM users WHERE created_at <= {seven_days_ago}")
    old_users = [row[0] for row in cursor.fetchall()]
    total_old_users = len(old_users)
    
    if total_old_users > 0:
        old_users_str = ",".join(map(str, old_users))
        cursor.execute(f"""
            SELECT COUNT(DISTINCT user_id) FROM (
                SELECT user_id FROM history WHERE timestamp > {seven_days_ago} AND user_id IN ({old_users_str})
                UNION
                SELECT user_id FROM passports WHERE timestamp > {seven_days_ago} AND user_id IN ({old_users_str})
                UNION
                SELECT patient_id as user_id FROM orders WHERE created_at > {seven_days_ago} AND patient_id IN ({old_users_str})
                UNION
                SELECT patient_id as user_id FROM consultations WHERE created_at > {seven_days_ago} AND patient_id IN ({old_users_str})
            )
        """)
        retained_users = cursor.fetchone()[0]
        stats['retention_rate_7d'] = round((retained_users / total_old_users) * 100, 1)
    else:
        stats['retention_rate_7d'] = 0.0

    # 8. Revenue Metrics
    cursor.execute("SELECT SUM(total_amount) FROM orders WHERE status != 'cancelled'")
    revenue = cursor.fetchone()[0]
    stats['total_revenue'] = revenue if revenue else 0

    # 9. Low Stock Alerts (Global) - Products with stock < 10 in any pharmacy? 
    # Actually, inventory is pharmacy-specific (pharmacy_inventory table).
    # Let's count pharmacy_inventory items with stock < 10
    cursor.execute("SELECT COUNT(*) FROM pharmacy_inventory WHERE stock < 10")
    stats['low_stock_alerts'] = cursor.fetchone()[0]

    # 10. Recent Orders (Last 5)
    cursor.execute("""
        SELECT o.id, o.total_amount, o.status, o.created_at, u.name as patient_name 
        FROM orders o
        JOIN users u ON o.patient_id = u.id
        ORDER BY o.created_at DESC LIMIT 5
    """)
    stats['recent_orders'] = [dict(row) for row in cursor.fetchall()]

    conn.close()
    return stats
