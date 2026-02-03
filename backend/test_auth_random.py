
import requests
import random
import string

base_url = "http://localhost:8000"

def generate_random_email():
    return "".join(random.choices(string.ascii_lowercase, k=10)) + "@example.com"

def test_random_flow():
    email = generate_random_email()
    password = "password123"
    name = "Random User"
    
    print(f"Testing flow for: {email}")
    
    # Register
    reg_payload = {
        "email": email,
        "password": password,
        "name": name,
        "role": "patient"
    }
    resp = requests.post(f"{base_url}/auth/register", json=reg_payload)
    print(f"Register: {resp.status_code} - {resp.text}")
    
    if resp.status_code != 200:
        print("Registration failed. Aborting.")
        return

    # Login
    login_payload = {
        "email": email,
        "password": password
    }
    resp = requests.post(f"{base_url}/auth/login", json=login_payload)
    print(f"Login: {resp.status_code} - {resp.text}")
    
    if resp.status_code == 200:
        print("SUCCESS: Random user registered and logged in.")
    else:
        print("FAILURE: Login failed.")

if __name__ == "__main__":
    test_random_flow()
