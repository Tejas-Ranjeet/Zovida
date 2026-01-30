from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.auth.auth_service import register_user, login_user, generate_otp, verify_otp
from app.auth.jwt_utils import create_access_token, verify_token
import httpx
from app.database import get_db
from typing import Optional
from fastapi import Header
from datetime import datetime, timedelta

router = APIRouter(prefix="/auth", tags=["Auth"])

async def get_current_user_optional(authorization: Optional[str] = Header(None)):
    if not authorization:
        return None
    
    try:
        scheme, token = authorization.split()
        if scheme.lower() != 'bearer':
            return None
        payload = verify_token(token)
        return payload
    except:
        return None

class AuthRequest(BaseModel):
    name: str = None
    email: str = None
    phone: str = None
    password: str = None
    otp_code: str = None
    role: str = "patient"
    license_number: str = None
    specialty: str = None
    address: str = None

class GoogleAuthRequest(BaseModel):
    access_token: str

@router.post("/google")
async def google_auth(data: GoogleAuthRequest):
    async with httpx.AsyncClient() as client:
        resp = await client.get(
            "https://www.googleapis.com/oauth2/v3/userinfo",
            headers={"Authorization": f"Bearer {data.access_token}"}
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid Google token")
        
        user_info = resp.json()
        
    if not user_info.get("email_verified"):
        raise HTTPException(status_code=400, detail="Google email not verified")
        
    email = user_info["email"]
    name = user_info.get("name", "")
    google_sub = user_info["sub"]
    
    conn = get_db()
    cursor = conn.cursor()
    
    # Check if user exists
    cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
    user = cursor.fetchone()
    
    is_new_user = False
    
    if user:
        user = dict(user)
        # Update google_sub if missing (linking accounts)
        if not user.get("google_sub"):
             cursor.execute("UPDATE users SET google_sub = ?, auth_provider = 'google' WHERE id = ?", (google_sub, user["id"]))
             conn.commit()
             # Refresh user data
             cursor.execute("SELECT * FROM users WHERE id = ?", (user["id"],))
             user = dict(cursor.fetchone())
    else:
        # Create new user
        cursor.execute("""
            INSERT INTO users (name, email, role, auth_provider, google_sub, verification_status)
            VALUES (?, ?, 'patient', 'google', ?, 'approved')
        """, (name, email, google_sub))
        conn.commit()
        user_id = cursor.lastrowid
        cursor.execute("SELECT * FROM users WHERE id = ?", (user_id,))
        user = dict(cursor.fetchone())
        is_new_user = True
        
    conn.close()
    
    # Issue Zovida JWT
    access_token = create_access_token(
        data={"sub": str(user["id"]), "role": user["role"], "email": user["email"]}
    )

    return {
        "access_token": access_token,
        "user": {
            "id": user["id"],
            "email": user["email"],
            "name": user["name"],
            "role": user["role"]
        },
        "is_new_user": is_new_user,
        "user_id": user["id"], # Maintain compatibility
        "role": user["role"],  # Maintain compatibility
        "verification_status": user["verification_status"],
        "message": "Google login successful"
    }

@router.post("/request-otp")
def request_otp(data: AuthRequest):
    if not data.email and not data.phone:
        raise HTTPException(status_code=400, detail="Email or Phone is required")
    
    # Simple rate limiting per identifier (5 requests per 10 minutes)
    identifier = (data.email or data.phone).strip().lower()
    now = datetime.utcnow()
    window = timedelta(minutes=10)
    max_requests = 5
    if not hasattr(request_otp, "_rate"):
        request_otp._rate = {}
    entry = request_otp._rate.get(identifier)
    if entry:
        start, count = entry
        if now - start < window and count >= max_requests:
            raise HTTPException(status_code=429, detail="Too many OTP requests. Please try later.")
        if now - start < window:
            request_otp._rate[identifier] = (start, count + 1)
        else:
            request_otp._rate[identifier] = (now, 1)
    else:
        request_otp._rate[identifier] = (now, 1)

    code = generate_otp(email=data.email, phone=data.phone)
    if code:
        identifier = data.email if data.email else data.phone
        print(f"DEBUG: OTP for {identifier} is {code}")
        return {"message": "OTP sent successfully", "code": code}
    raise HTTPException(status_code=500, detail="Failed to generate OTP")

@router.post("/login-otp")
def login_otp(data: AuthRequest):
    if not data.otp_code:
        raise HTTPException(status_code=400, detail="OTP code is required")
    
    user = verify_otp(email=data.email, phone=data.phone, code=data.otp_code)
    if user:
        return {
            "message": "Login successful",
            "user_id": user["id"] if isinstance(user, dict) else user[0]
        }
    return {"error": "Invalid or expired OTP"}

@router.post("/register")
def register(data: AuthRequest):
    success = register_user(
        email=data.email, 
        password=data.password, 
        name=data.name, 
        phone=data.phone,
        role=data.role,
        license_number=data.license_number,
        specialty=data.specialty,
        address=data.address
    )
    if not success:
        return {"error": "Email/Phone already registered or registration failed"}
    return {"message": "User registered successfully", "status": "approved" if data.role == "patient" else "pending"}

@router.post("/login")
def login(data: AuthRequest):
    user = login_user(data.email, data.password)
    if user:
        return {
            "message": "Login successful",
            "user_id": user["id"],
            "role": user.get("role", "patient"),
            "name": user.get("name"),
            "verification_status": user.get("verification_status", "approved")
        }
    raise HTTPException(status_code=401, detail="Invalid email or password")
