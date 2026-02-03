import requests
import json
import uuid

# Production URL from config.ts
URL = "https://zovida-backend-1-1065154586628.asia-south1.run.app/auth/register"

def test_signup_prod():
    # Create random user details
    random_id = str(uuid.uuid4())[:8]
    email = f"test_user_{random_id}@example.com"
    password = "TestPassword123"
    name = f"Test User {random_id}"
    
    payload = {
        "email": email,
        "password": password,
        "name": name,
        "role": "patient"
    }
    
    print(f"Attempting signup for {email}...")
    
    try:
        response = requests.post(URL, json=payload, headers={"Content-Type": "application/json"})
        
        print(f"Status Code: {response.status_code}")
        try:
            print(f"Response JSON: {response.json()}")
        except:
            print(f"Response Text: {response.text}")
            
    except Exception as e:
        print(f"Connection Error: {e}")

if __name__ == "__main__":
    test_signup_prod()
