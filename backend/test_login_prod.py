import requests
import json
import uuid
import time

# Production URL
BASE_URL = "https://zovida-backend-1-1065154586628.asia-south1.run.app"

def test_full_flow():
    # 1. Test Seeded User Login
    print("\n--- Testing Seeded User Login ---")
    email = "harshitarora1065@gmail.com"
    password = "harshit23"
    
    try:
        resp = requests.post(f"{BASE_URL}/auth/login", json={"email": email, "password": password})
        if resp.status_code == 200:
            print("✅ Seeded user login SUCCESS")
        else:
            print(f"❌ Seeded user login FAILED: {resp.status_code} - {resp.text}")
    except Exception as e:
        print(f"Connection error: {e}")

    # 2. Test New User Registration & Login
    print("\n--- Testing New User Registration & Login ---")
    random_id = str(uuid.uuid4())[:8]
    new_email = f"test_{random_id}@example.com"
    new_password = "TestPassword123"
    new_name = f"Test User {random_id}"
    
    # Register
    try:
        print(f"Registering {new_email}...")
        reg_resp = requests.post(f"{BASE_URL}/auth/register", json={
            "email": new_email,
            "password": new_password,
            "name": new_name,
            "role": "patient"
        })
        
        if reg_resp.status_code == 200:
            print("✅ Registration SUCCESS")
            
            # Login immediately
            print(f"Logging in as {new_email}...")
            login_resp = requests.post(f"{BASE_URL}/auth/login", json={
                "email": new_email,
                "password": new_password
            })
            
            if login_resp.status_code == 200:
                print("✅ New user login SUCCESS")
                print(f"User ID: {login_resp.json().get('user_id')}")
            else:
                print(f"❌ New user login FAILED: {login_resp.status_code} - {login_resp.text}")
                
        else:
            print(f"❌ Registration FAILED: {reg_resp.status_code} - {reg_resp.text}")
            
    except Exception as e:
        print(f"Connection error: {e}")

if __name__ == "__main__":
    test_full_flow()
