
import requests
import json

base_url = "https://zovida-backend-1-1065154586628.asia-south1.run.app"

def test_prod_register():
    url = f"{base_url}/auth/register"
    payload = {
        "email": "testuser_prod_check_v2@example.com",
        "password": "password123",
        "name": "Prod Check User",
        "role": "patient"
    }
    try:
        print(f"Testing Register on {url}...")
        response = requests.post(url, json=payload)
        print(f"Register Status: {response.status_code}")
        print(f"Register Response: {response.text}")
    except Exception as e:
        print(f"Register Connection Error: {e}")

if __name__ == "__main__":
    test_prod_register()
