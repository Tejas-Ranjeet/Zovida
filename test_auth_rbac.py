import requests
import json

BASE_URL = "http://localhost:8000"

def test_doctor_flow():
    print("\n=== Testing Doctor Flow ===")
    
    # 1. Register Doctor
    doctor_email = "dr.test@zovida.com"
    doctor_data = {
        "email": doctor_email,
        "password": "password123",
        "name": "Dr. Test",
        "phone": "+15555555555",
        "role": "doctor",
        "license_number": "MD99999",
        "specialty": "General Practice",
        "address": "123 Clinic Rd"
    }
    
    # Try login first to get ID if exists, or register
    print("Attempting login...")
    login_res = requests.post(f"{BASE_URL}/auth/login", json={"email": doctor_email, "password": "password123"})
    
    if login_res.status_code == 200:
        print("Doctor already exists, logging in.")
        print(f"Login Response: {login_res.json()}")
        user_id = login_res.json()["user_id"]
    else:
        print("Registering new doctor...")
        reg_res = requests.post(f"{BASE_URL}/auth/register", json=doctor_data)
        print(f"Register Status: {reg_res.status_code}")
        print(f"Register Response: {reg_res.text}")
        
        # Login to get ID
        login_res = requests.post(f"{BASE_URL}/auth/login", json={"email": doctor_email, "password": "password123"})
        user_id = login_res.json()["user_id"]

    print(f"Logged in as Doctor ID: {user_id}")
    
    # 2. Get Doctor Dashboard Stats
    stats_res = requests.get(f"{BASE_URL}/doctor/dashboard-stats/{user_id}")
    print(f"Dashboard Stats: {stats_res.json()}")
    
    # 3. Create Review Note (Mock)
    review_data = {
        "patient_id": 999, # Mock patient
        "passport_id": "PASSPORT_123",
        "note": "Patient shows signs of improvement.",
        "risk_level": "low"
    }
    review_res = requests.post(f"{BASE_URL}/doctor/review", json=review_data)
    print(f"Review Submission: {review_res.json()}")

def test_pharmacist_flow():
    print("\n=== Testing Pharmacist Flow ===")
    
    # 1. Register Pharmacist
    pharm_email = "rx.test@zovida.com"
    pharm_data = {
        "email": pharm_email,
        "password": "password123",
        "name": "Test Pharmacy",
        "phone": "+15555555556",
        "role": "pharmacist",
        "license_number": "RX88888",
        "address": "456 Drugstore Ln"
    }
    
    # Try login first
    login_res = requests.post(f"{BASE_URL}/auth/login", json={"email": pharm_email, "password": "password123"})
    
    if login_res.status_code == 200:
        print("Pharmacist already exists, logging in.")
        user_id = login_res.json()["user_id"]
    else:
        print("Registering new pharmacist...")
        reg_res = requests.post(f"{BASE_URL}/auth/register", json=pharm_data)
        print(f"Register Status: {reg_res.status_code}")
        
        # Login
        login_res = requests.post(f"{BASE_URL}/auth/login", json={"email": pharm_email, "password": "password123"})
        user_id = login_res.json()["user_id"]

    print(f"Logged in as Pharmacist ID: {user_id}")
    
    # 2. Get Dashboard Stats
    stats_res = requests.get(f"{BASE_URL}/pharmacist/dashboard-stats/{user_id}")
    print(f"Dashboard Stats: {stats_res.json()}")

if __name__ == "__main__":
    try:
        test_doctor_flow()
        test_pharmacist_flow()
    except Exception as e:
        print(f"Test failed: {e}")
