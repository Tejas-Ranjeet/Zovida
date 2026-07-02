from fastapi import APIRouter, HTTPException, Depends
from app.database import get_db
from pydantic import BaseModel
from typing import List, Optional
from app.core.types import UserID
from app.core.validators import validate_user_id
import random

router = APIRouter(prefix="/refill", tags=["Refill"])

class RefillRequest(BaseModel):
    user_id: UserID
    selected_meds: Optional[List[str]] = None # List of medicine names to refill

@router.post("/from-passport/{passport_id}")
def refill_from_passport(passport_id: str, req: RefillRequest):
    conn = get_db()
    cursor = conn.cursor()
    
    # Validate User ID
    valid_user_id = validate_user_id(req.user_id)
    query_id = int(valid_user_id) if valid_user_id.isdigit() else valid_user_id
    
    # 1. Get Passport / Merged List
    # We support both 'passport_id' referring to a generated passport or a merge session
    
    meds_to_refill = []
    
    # Check merged_med_lists
    cursor.execute("""
        SELECT mmi.medicine_name, mmi.generic_name 
        FROM merged_med_items mmi
        JOIN merged_med_lists mml ON mmi.list_id = mml.id
        WHERE mml.session_id = ?
    """, (passport_id,))
    rows = cursor.fetchall()
    
    if rows:
        for row in rows:
            name = row['medicine_name']
            if not req.selected_meds or name in req.selected_meds:
                meds_to_refill.append(row)
    else:
        # Fallback: Check 'passports' table (JSON blob)
        cursor.execute("SELECT data FROM passports WHERE id = ?", (passport_id,))
        row = cursor.fetchone()
        if row:
            import json
            data = json.loads(row['data'])
            for med in data.get('medicines', []):
                name = med.get('name')
                if not req.selected_meds or name in req.selected_meds:
                    meds_to_refill.append({'medicine_name': name, 'generic_name': med.get('components', [None])[0]})
    
    if not meds_to_refill:
        conn.close()
        raise HTTPException(status_code=404, detail="No medications found for this passport")
        
    # 2. Match with Products
    added_count = 0
    missing_meds = []
    
    # Ensure cart exists
    cursor.execute("SELECT id FROM carts WHERE user_id = ?", (query_id,))
    cart_row = cursor.fetchone()
    if cart_row:
        cart_id = cart_row[0]
    else:
        cursor.execute("INSERT INTO carts (user_id) VALUES (?)", (query_id,))
        cart_id = cursor.lastrowid
    
    for med in meds_to_refill:
        name = med['medicine_name']
        generic = med.get('generic_name')
        
        # Try finding product
        # 1. Exact Name Match
        cursor.execute("SELECT id FROM products WHERE name LIKE ? LIMIT 1", (f"%{name}%",))
        prod = cursor.fetchone()
        
        if not prod and generic:
            # 2. Generic Match
            cursor.execute("SELECT id FROM products WHERE generic_name LIKE ? LIMIT 1", (f"%{generic}%",))
            prod = cursor.fetchone()
            
        if prod:
            prod_id = prod[0]
            # Add to cart
            cursor.execute("SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?", (cart_id, prod_id))
            existing = cursor.fetchone()
            if existing:
                cursor.execute("UPDATE cart_items SET quantity = quantity + 1 WHERE id = ?", (existing[0],))
            else:
                cursor.execute("INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, 1)", (cart_id, prod_id))
            added_count += 1
        else:
            missing_meds.append(name)
            
    conn.commit()
    conn.close()
    
    return {
        "message": f"Added {added_count} medications to cart",
        "cart_id": cart_id,
        "missing_meds": missing_meds,
        "matched_count": added_count
    }

@router.get("/pharmacies")
def get_nearby_pharmacies(
    lat: Optional[float] = None, 
    lng: Optional[float] = None,
    limit: int = 10
):
    conn = get_db()
    cursor = conn.cursor()
    
    # In a real app, we would use PostGIS or Haversine formula
    # For now, just return all approved pharmacies
    cursor.execute("""
        SELECT id, name, address, phone, verification_status 
        FROM users 
        WHERE role = 'pharmacy' AND verification_status = 'approved'
        LIMIT ?
    """, (limit,))
    
    pharmacies = [dict(row) for row in cursor.fetchall()]
    
    # Mock stock matching score
    for p in pharmacies:
        p['stock_match_score'] = random.randint(70, 100) # Mock score
        p['distance_km'] = round(random.uniform(0.5, 10.0), 1)
        
    conn.close()
    return pharmacies

class CheckoutRequest(BaseModel):
    user_id: UserID
    cart_id: Optional[int] = None # If not provided, find active cart
    pharmacy_id: int
    delivery_type: str # pickup, express, scheduled
    delivery_slot: Optional[str] = None
    payment_method_id: Optional[str] = "pm_card_visa" # Mock default

@router.post("/checkout")
def checkout(req: CheckoutRequest):
    conn = get_db()
    cursor = conn.cursor()
    
    # Validate and handle user_id
    valid_user_id = validate_user_id(req.user_id)
    query_id = int(valid_user_id) if valid_user_id.isdigit() else valid_user_id
    
    # 1. Get Cart
    if req.cart_id:
        cart_id = req.cart_id
    else:
        cursor.execute("SELECT id FROM carts WHERE user_id = ?", (query_id,))
        row = cursor.fetchone()
        if not row:
            conn.close()
            raise HTTPException(status_code=404, detail="Cart not found")
        cart_id = row[0]
        
    # 2. Get Cart Items
    cursor.execute("""
        SELECT ci.product_id, ci.quantity, p.price, p.name
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.id
        WHERE ci.cart_id = ?
    """, (cart_id,))
    items = cursor.fetchall()
    
    if not items:
        conn.close()
        raise HTTPException(status_code=400, detail="Cart is empty")
        
    total_amount = sum(item['quantity'] * (item['price'] or 0) for item in items)
    
    # 3. Create Order
    cursor.execute("""
        INSERT INTO orders (
            patient_id, pharmacy_id, status, total_amount, 
            payment_status, delivery_type, created_at
        ) VALUES (?, ?, 'pending', ?, 'paid', ?, datetime('now'))
    """, (query_id, req.pharmacy_id, total_amount, req.delivery_type))
    
    order_id = cursor.lastrowid
    
    # 4. Create Order Items
    for item in items:
        cursor.execute("""
            INSERT INTO order_items (order_id, product_id, quantity, price_at_time)
            VALUES (?, ?, ?, ?)
        """, (order_id, item['product_id'], item['quantity'], item['price']))
        
    # 5. Clear Cart
    cursor.execute("DELETE FROM cart_items WHERE cart_id = ?", (cart_id,))
    
    conn.commit()
    conn.close()
    
    return {
        "status": "success",
        "order_id": order_id,
        "message": "Order placed successfully",
        "total_amount": total_amount
    }