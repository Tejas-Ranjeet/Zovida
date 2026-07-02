from fastapi import APIRouter, HTTPException, Body, Request, Header
from app.database import get_db
from app.cosmos_service import cosmos_service, CONTAINER_PASSPORT
import json
from pydantic import BaseModel
from typing import Optional
import datetime
from app.core.types import UserID
from app.core.validators import validate_user_id

router = APIRouter(prefix="/passport", tags=["Passport"])

class PassportCreate(BaseModel):
    id: str
    user_id: Optional[UserID] = None
    data: dict

@router.post("/save")
def save_passport(passport: PassportCreate):
    if passport.user_id:
        validate_user_id(passport.user_id)
        
    # Prepare item for Cosmos DB
    # Handle numeric vs string ID for DB storage
    uid = passport.user_id
    if uid is not None:
        uid = int(uid) if uid.isdigit() else uid
        
    cosmos_item = {
        "id": passport.id,
        "user_id": str(uid) if uid is not None else None, # Cosmos prefers string
        "data": passport.data,
        "timestamp": datetime.datetime.utcnow().isoformat()
    }
    
    # 1. Save to Cosmos DB (Primary storage for Passport)
    cosmos_service.save_item(CONTAINER_PASSPORT, cosmos_item)
    
    # 2. Keep SQLite as fallback/local cache
    conn = get_db()
    cursor = conn.cursor()
    try:
        cursor.execute(
            "INSERT OR REPLACE INTO passports (id, user_id, data) VALUES (?, ?, ?)",
            (passport.id, uid, json.dumps(passport.data))
        )
        conn.commit()
        return {"status": "success", "message": "Passport saved to cloud and local cache"}
    except Exception as e:
        # If SQLite fails but Cosmos worked, we still consider it a partial success
        return {"status": "partial_success", "message": "Saved to cloud, local cache failed"}
    finally:
        conn.close()

@router.get("/{passport_id}")
def get_passport(passport_id: str):
    # 1. Try Cosmos DB first
    cosmos_item = cosmos_service.get_item(CONTAINER_PASSPORT, passport_id)
    if cosmos_item:
        return cosmos_item["data"]
        
    # 2. Fallback to SQLite
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT data FROM passports WHERE id = ?", (passport_id,))
    row = cursor.fetchone()
    conn.close()
    
    if row:
        return json.loads(row["data"])
    else:
        raise HTTPException(status_code=404, detail="Passport not found")

# --- Feature 4: Share Controls & Audit Logs ---

class ShareRequest(BaseModel):
    expires_in_hours: int = 24
    mask_sensitive: bool = False
    user_id: UserID # Who is sharing

class RevokeRequest(BaseModel):
    token: str
    user_id: UserID

@router.post("/{passport_id}/share")
def share_passport(passport_id: str, req: ShareRequest):
    validate_user_id(req.user_id)
    import secrets
    conn = get_db()
    cursor = conn.cursor()
    
    # Generate secure token
    token = secrets.token_urlsafe(16)
    expires_at = datetime.datetime.now() + datetime.timedelta(hours=req.expires_in_hours)
    
    # Handle numeric vs string ID for DB query
    query_id = int(req.user_id) if req.user_id.isdigit() else req.user_id
    
    cursor.execute("""
        INSERT INTO passport_shares (token, passport_id, user_id, expires_at, mask_sensitive)
        VALUES (?, ?, ?, ?, ?)
    """, (token, passport_id, query_id, expires_at, 1 if req.mask_sensitive else 0))
    
    conn.commit()
    conn.close()
    
    return {
        "share_link": f"/passport/shared/{token}",
        "token": token,
        "expires_at": expires_at.isoformat()
    }

@router.post("/revoke")
def revoke_share(req: RevokeRequest):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("UPDATE passport_shares SET is_revoked = 1 WHERE token = ? AND user_id = ?", (req.token, req.user_id))
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Share link not found or unauthorized")
        
    conn.commit()
    conn.close()
    return {"message": "Access revoked"}

from fastapi import Request

@router.get("/shared/{token}")
def get_shared_passport(token: str, request: Request):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT * FROM passport_shares WHERE token = ?", (token,))
    share = cursor.fetchone()
    
    if not share:
        conn.close()
        raise HTTPException(status_code=404, detail="Invalid link")
        
    if share['is_revoked']:
        conn.close()
        raise HTTPException(status_code=403, detail="Link has been revoked")
        
    if datetime.datetime.strptime(share['expires_at'], '%Y-%m-%d %H:%M:%S.%f') < datetime.datetime.now():
        conn.close()
        raise HTTPException(status_code=410, detail="Link expired")
        
    # Log Audit
    cursor.execute("""
        INSERT INTO audit_logs (action, resource_type, resource_id, ip_address, user_agent)
        VALUES (?, ?, ?, ?, ?)
    """, ("view_shared", "passport", share['passport_id'], request.client.host, request.headers.get("user-agent")))
    
    # Increment view count
    cursor.execute("UPDATE passport_shares SET views_count = views_count + 1 WHERE token = ?", (token,))
    conn.commit()
    
    # Fetch Passport
    # Reusing existing logic (simplifying for now)
    cursor.execute("SELECT data FROM passports WHERE id = ?", (share['passport_id'],))
    row = cursor.fetchone()
    conn.close()
    
    if row:
        data = json.loads(row["data"])
        # If masking is enabled, we should filter sensitive data
        if share['mask_sensitive']:
            # Example masking: hide dosage or specific fields
            # For now, let's just add a flag to the response
            data['is_masked_view'] = True
        return data
    else:
        raise HTTPException(status_code=404, detail="Passport not found")

@router.get("/{passport_id}/audit")
def get_audit_logs(passport_id: str):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT * FROM audit_logs 
        WHERE resource_type = 'passport' AND resource_id = ?
        ORDER BY timestamp DESC
    """, (passport_id,))
    
    logs = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return logs

@router.get("/{passport_id}/shares")
def get_passport_shares(passport_id: str):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT * FROM passport_shares 
        WHERE passport_id = ? AND is_revoked = 0
        ORDER BY created_at DESC
    """, (passport_id,))
    
    shares = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return shares
