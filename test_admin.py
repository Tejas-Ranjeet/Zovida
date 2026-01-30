import requests
import json

BASE_URL = "http://localhost:8000"

def test_admin_flow():
    print("\n=== Testing Admin Flow ===")
    
    # 1. Register a pending Doctor
    doc_email = "pending.doc@test.com"
    doc_data = {
        "email": doc_email,
        "password": "password123",
        "name": "Dr. Pending",
        "role": "doctor",
        "license_number": "PENDING123",
        "verification_status": "pending" # Frontend shouldn't send this, but backend sets default
    }
    
    # Try register
    print("Registering new pending doctor...")
    requests.post(f"{BASE_URL}/auth/register", json=doc_data)
    
    # Get user ID by login (or finding in DB via admin endpoint)
    # Login might work even if pending depending on logic, but let's check admin panel
    
    # 2. Get Pending Users (Admin)
    print("Fetching pending users...")
    pending_res = requests.get(f"{BASE_URL}/admin/pending-users")
    pending_users = pending_res.json()
    print(f"Pending Users: {len(pending_users)}")
    
    target_user = next((u for u in pending_users if u['email'] == doc_email), None)
    
    if target_user:
        print(f"Found target user ID: {target_user['id']}")
        
        # 3. Approve User
        print("Approving user...")
        verify_res = requests.post(f"{BASE_URL}/admin/verify-user", json={
            "user_id": target_user['id'],
            "action": "approve"
        })
        print(f"Verify Response: {verify_res.json()}")
        
        # 4. Verify status changed
        pending_res_2 = requests.get(f"{BASE_URL}/admin/pending-users")
        still_pending = any(u['id'] == target_user['id'] for u in pending_res_2.json())
        print(f"User still in pending list: {still_pending}")
    else:
        print("Target user not found in pending list (maybe already approved?)")

    # 5. Check Admin Stats
    stats_res = requests.get(f"{BASE_URL}/admin/stats")
    print(f"Admin Stats: {stats_res.json()}")

if __name__ == "__main__":
    try:
        test_admin_flow()
    except Exception as e:
        print(f"Test failed: {e}")
