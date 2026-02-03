import requests

# URL = "http://localhost:8000/merge-sessions"
# URL = "https://zovida-backend-1-1065154586628.asia-south1.run.app/merge-sessions"
URL = "http://localhost:8000/merge-sessions"

def test_create_session():
    try:
        # Test with UUID string to verify string support
        data = {"user_id": "user_123_uuid_test"}
        response = requests.post(URL, data=data)
        print(f"Status Code: {response.status_code}")
        print(f"Response: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_create_session()
