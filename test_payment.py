import requests
import json

url = "http://localhost:8000/payments/create-payment-intent"
headers = {"Content-Type": "application/json"}
data = {"amount": 1000, "currency": "usd"}

try:
    response = requests.post(url, headers=headers, json=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
except Exception as e:
    print(f"Error: {e}")
