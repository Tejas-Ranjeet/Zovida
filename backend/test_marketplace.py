import requests

# URL = "https://zovida-backend-1-1065154586628.asia-south1.run.app/marketplace/products"
URL = "http://localhost:8000/marketplace/products"

def test_get_products():
    try:
        response = requests.get(URL)
        print(f"Status Code: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            print(f"Product count: {len(data)}")
            if len(data) > 0:
                print(f"First product: {data[0].get('name')}")
        else:
            print(f"Response: {response.text}")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    test_get_products()
