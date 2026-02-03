
import requests
import json

base_url = "http://localhost:8000"

def test_login():
    url = f"{base_url}/auth/login"
    payload = {
        "email": "harshitarora1065@gmail.com",
        "password": "harshit23"
    }
    try:
        response = requests.post(url, json=payload)
        print(f"Login Status: {response.status_code}")
        print(f"Login Response: {response.text}")
    except Exception as e:
        print(f"Login Connection Error: {e}")

def test_register():
    url = f"{base_url}/auth/register"
    payload = {
        "email": "testuser_random@example.com",
        "password": "password123",
        "name": "Random User",
        "role": "patient"
    }
    try:
        response = requests.post(url, json=payload)
        print(f"Register Status: {response.status_code}")
        print(f"Register Response: {response.text}")
    except Exception as e:
        print(f"Register Connection Error: {e}")

if __name__ == "__main__":
    test_login()
    test_register()
