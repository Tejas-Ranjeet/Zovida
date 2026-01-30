import requests
import json

BASE_URL = "http://localhost:8000"

def test_marketplace_flow():
    print("\n=== Testing Marketplace Flow ===")
    
    # 1. Search Products
    print("Searching products...")
    res = requests.get(f"{BASE_URL}/marketplace/products?q=Dolo")
    products = res.json()
    print(f"Found {len(products)} products matching 'Dolo'")
    if not products:
        print("❌ No products found!")
        return
        
    product = products[0]
    print(f"Selected: {product['name']} (ID: {product['id']})")
    
    # 2. Add to Cart
    user_id = 1
    print("Adding to cart...")
    requests.post(f"{BASE_URL}/marketplace/cart/add", json={
        "user_id": user_id,
        "product_id": product['id'],
        "quantity": 2
    })
    
    # 3. View Cart
    print("Fetching cart...")
    cart_res = requests.get(f"{BASE_URL}/marketplace/cart/{user_id}")
    cart = cart_res.json()
    print(f"Cart Total: {cart['total']}")
    
    # 4. Checkout
    print("Checking out...")
    checkout_res = requests.post(f"{BASE_URL}/marketplace/checkout", json={
        "user_id": user_id,
        "address": "123 Test St, Bangalore",
        "payment_intent_id": "pi_test_12345",
        "prescription_url": "http://blob/rx.pdf"
    })
    
    if checkout_res.status_code == 200:
        order_data = checkout_res.json()
        order_id = order_data['order_id']
        pharmacy_id = order_data['assigned_pharmacy_id']
        print(f"✅ Order placed! ID: {order_id}, Assigned to Pharmacy: {pharmacy_id}")
        
        # 5. Pharmacy View Orders
        print(f"Pharmacy {pharmacy_id} viewing orders...")
        ph_res = requests.get(f"{BASE_URL}/pharmacist/orders/{pharmacy_id}")
        orders = ph_res.json()
        my_order = next((o for o in orders if o['id'] == order_id), None)
        
        if my_order:
            print(f"Order found in pharmacy dashboard. Status: {my_order['status']}")
            
            # 6. Accept Order
            print("Accepting order...")
            requests.post(f"{BASE_URL}/pharmacist/orders/{order_id}/status", json={"status": "accepted"})
            
            # Verify status
            ph_res_2 = requests.get(f"{BASE_URL}/pharmacist/orders/{pharmacy_id}")
            updated_order = next(o for o in ph_res_2.json() if o['id'] == order_id)
            print(f"✅ Order status updated to: {updated_order['status']}")
            
        else:
            print("❌ Order not found in pharmacy list")
            
    else:
        print(f"❌ Checkout failed: {checkout_res.text}")

if __name__ == "__main__":
    try:
        test_marketplace_flow()
    except Exception as e:
        print(f"Test failed: {e}")
