from app.database import get_db
from app.auth.sms_service import request_phone_otp, check_phone_otp, request_whatsapp_otp
from app.cosmos_service import cosmos_service, CONTAINER_SESSIONS, CONTAINER_USERS, CONTAINER_OTPS
import sqlite3
import random
import string
import uuid
from datetime import datetime, timedelta
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["pbkdf2_sha256", "bcrypt"], deprecated="auto")

# --- Helper Functions ---

def _get_user_from_cosmos(email=None, phone=None):
    """Retrieve user from Cosmos DB by email or phone."""
    query = None
    params = []
    
    if email:
        email = email.lower().strip()
        query = "SELECT * FROM c WHERE c.email = @email"
        params = [{"name": "@email", "value": email}]
    elif phone:
        phone = phone.strip()
        query = "SELECT * FROM c WHERE c.phone = @phone"
        params = [{"name": "@phone", "value": phone}]
    
    if query:
        items = cosmos_service.query_items(CONTAINER_USERS, query, params)
        if items:
            return items[0]
    return None

def _get_user_from_sqlite(email=None, phone=None):
    """Retrieve user from SQLite by email or phone."""
    conn = get_db()
    cursor = conn.cursor()
    user = None
    try:
        if email:
            cursor.execute("SELECT * FROM users WHERE email = ?", (email.lower().strip(),))
        elif phone:
            cursor.execute("SELECT * FROM users WHERE phone = ?", (phone.strip(),))
        
        row = cursor.fetchone()
        if row:
            user = dict(row)
    except Exception as e:
        print(f"SQLite Read Error: {e}")
    finally:
        conn.close()
    return user

def _save_user_to_cosmos(user_data):
    """Save or update user in Cosmos DB."""
    # Ensure ID exists
    if "id" not in user_data:
        user_data["id"] = str(uuid.uuid4())
    
    # Save to Cosmos
    cosmos_service.save_item(CONTAINER_USERS, user_data)
    
    if not cosmos_service.initialized:
        print("⚠️ WARNING: User saved to ephemeral SQLite only. Data will be lost on Cloud Run restart! Set COSMOS_ENDPOINT/COSMOS_KEY to fix.")
        
    return user_data

def _save_user_to_sqlite(user_data):
    """Save or update user in SQLite (Best Effort)."""
    conn = get_db()
    cursor = conn.cursor()
    try:
        # Check if exists to decide INSERT or UPDATE
        email = user_data.get("email")
        existing = None
        if email:
            cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
            existing = cursor.fetchone()
        
        if existing:
            # Update (Simplified for common fields)
            cursor.execute("""
                UPDATE users SET name=?, google_sub=?, auth_provider=?, verification_status=? 
                WHERE email=?
            """, (user_data.get("name"), user_data.get("google_sub"), user_data.get("auth_provider"), 
                  user_data.get("verification_status"), email))
            # Ensure we return the SQLite numeric id
            user_data["id"] = existing["id"]
        else:
            # Insert
            cursor.execute("""
                INSERT INTO users (email, phone, password, name, role, verification_status, license_number, specialty, address, google_sub, auth_provider) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, (
                user_data.get("email"), user_data.get("phone"), user_data.get("password"), 
                user_data.get("name"), user_data.get("role", "patient"), 
                user_data.get("verification_status", "approved"),
                user_data.get("license_number"), user_data.get("specialty"), user_data.get("address"),
                user_data.get("google_sub"), user_data.get("auth_provider")
            ))
            # Retrieve the newly assigned SQLite numeric id
            cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
            row = cursor.fetchone()
            if row:
                user_data["id"] = row["id"]
        conn.commit()
    except Exception as e:
        print(f"SQLite Save Error: {e}")
    finally:
        conn.close()

def get_user(email=None, phone=None):
    """Get user from Cosmos (primary) or SQLite (fallback)."""
    user = _get_user_from_cosmos(email, phone)
    if not user:
        user = _get_user_from_sqlite(email, phone)
        # If found in SQLite but not Cosmos, sync to Cosmos?
        # For now, just return what we found.
    return user

def create_or_update_user(user_data):
    """Save to Cosmos and SQLite."""
    # 1. Save to Cosmos
    saved_user = _save_user_to_cosmos(user_data)
    
    # 2. Sync to SQLite (for local dev/hybrid)
    _save_user_to_sqlite(saved_user)
    
    return saved_user

# --- Public Service Functions ---

def generate_otp(email=None, phone=None):
    # Generate 6-digit numeric OTP
    code = ''.join(random.choices(string.digits, k=6))
    expires_at = (datetime.utcnow() + timedelta(minutes=10)).isoformat()
    
    try:
        if email:
            email = email.lower().strip()
            # Save to Cosmos
            otp_item = {
                "id": f"otp_email_{email}", # Deterministic ID for overwriting
                "email": email,
                "code": code,
                "expires_at": expires_at,
                "type": "email"
            }
            cosmos_service.save_item(CONTAINER_OTPS, otp_item)
            return code
            
        elif phone:
            phone = phone.strip()
            # Use Twilio Verify API via WhatsApp
            success = request_whatsapp_otp(phone)
            if success:
                return "SENT"
            return None
        
        return None
    except Exception as e:
        print(f"OTP generation error: {e}")
        return None

def verify_otp(email=None, phone=None, code=None):
    now = datetime.utcnow().isoformat()
    is_valid = False
    
    try:
        if email:
            email = email.lower().strip()
            # Check Cosmos
            otp_item = cosmos_service.get_item(CONTAINER_OTPS, f"otp_email_{email}")
            if otp_item and otp_item["code"] == code and otp_item["expires_at"] > now:
                is_valid = True
                # Delete used OTP? Or let it expire. Ideally delete.
                # cosmos_service.delete_item... (Not implemented in service yet)
                
        elif phone:
            phone = phone.strip()
            # Use Twilio Verify API
            is_valid = check_phone_otp(phone, code)
            
        if is_valid:
            # Check/Create User
            user = get_user(email=email, phone=phone)
            
            if not user:
                # Create new user
                new_user = {
                    "email": email,
                    "phone": phone,
                    "password": pwd_context.hash("otp_login"),
                    "name": email.split('@')[0] if email else f"User_{phone[-4:]}",
                    "role": "patient",
                    "verification_status": "approved",
                    "auth_provider": "otp"
                }
                user = create_or_update_user(new_user)
            
            # Log session
            session_id = str(uuid.uuid4())
            cosmos_item = {
                "id": session_id,
                "user_identifier": email if email else f"phone_{phone[-4:]}",
                "login_time": datetime.utcnow().isoformat(),
                "auth_type": "otp",
                "is_pii_scrubbed": True
            }
            cosmos_service.save_item(CONTAINER_SESSIONS, cosmos_item)

            return user
        return None
    except Exception as e:
        print(f"OTP verification error: {e}")
        return None

def register_user(email, password, name=None, phone=None, role="patient", license_number=None, specialty=None, address=None):
    # Normalize
    email = email.lower().strip() if email else None
    phone = phone.strip() if phone else None
    
    # Check if exists
    if get_user(email=email, phone=phone):
        return False # Already registered

    verification_status = "approved" if role == "patient" else "pending"
    hashed = pwd_context.hash(password) if password else None

    user_data = {
        "email": email,
        "phone": phone,
        "password": hashed,
        "name": name,
        "role": role,
        "verification_status": verification_status,
        "license_number": license_number,
        "specialty": specialty,
        "address": address,
        "auth_provider": "local",
        "created_at": datetime.utcnow().isoformat()
    }
    
    try:
        create_or_update_user(user_data)
        return True
    except Exception as e:
        print(f"Registration error: {e}")
        return False

def login_user(email, password):
    email = email.lower().strip()
    print(f"🔐 [LOGIN DEBUG] Attempting login for: {email}")
    
    user = get_user(email=email)
    
    if user:
        print(f"🔐 [LOGIN DEBUG] User found: {user.get('id')}")

        hashed = user.get("password")
        if hashed:
            print(f"🔐 [LOGIN DEBUG] Hash prefix: {hashed[:20]}...")
            print(f"🔐 [LOGIN DEBUG] Password received length: {len(password)}")
            print(f"🔐 [LOGIN DEBUG] Password received repr: {repr(password)}")
            
            # Ensure password is a string and strip whitespace just in case
            clean_password = str(password).strip()
            
            is_valid = pwd_context.verify(clean_password, hashed)
            print(f"🔐 [LOGIN DEBUG] Password valid: {is_valid}")
            
            if is_valid:
                return user
            else:
                # Debug info for hash mismatch
                try:
                    hash_type = hashed.split('$')[0] if '$' in hashed else 'unknown'
                except:
                    hash_type = 'error'
                return {"error": "invalid_password", "debug": f"Hash mismatch. Stored hash type: {hash_type}"}
        
        # No password set for this account (likely Google/OTP only)
        print("🔐 [LOGIN DEBUG] No password set for this user (might be OAuth-only)")
        return {"error": "no_password"}
    
    # User not found - Detailed Debugging
    debug_info = []
    # Check SQLite explicitly
    sqlite_user = _get_user_from_sqlite(email=email)
    debug_info.append(f"SQLite: {'Found' if sqlite_user else 'Not Found'}")
    
    # Check Cosmos explicitly
    cosmos_user = _get_user_from_cosmos(email=email)
    debug_info.append(f"Cosmos: {'Found' if cosmos_user else 'Not Found'}")
    
    print(f"🔐 [LOGIN DEBUG] User not found. {'; '.join(debug_info)}")
    return {"error": "not_found", "debug": '; '.join(debug_info)}

def google_login_or_register(email, name, google_sub):
    """Handle Google Login logic (Find or Create)."""
    email = email.lower().strip()
    user = get_user(email=email)
    is_new_user = False
    
    if user:
        # Update google_sub if missing
        if not user.get("google_sub"):
            user["google_sub"] = google_sub
            user["auth_provider"] = "google" # Link account
            create_or_update_user(user)
    else:
        # Create new user
        user = {
            "email": email,
            "name": name,
            "google_sub": google_sub,
            "role": "patient",
            "verification_status": "approved",
            "auth_provider": "google",
            "created_at": datetime.utcnow().isoformat()
        }
        user = create_or_update_user(user)
        is_new_user = True
        
    return user, is_new_user
