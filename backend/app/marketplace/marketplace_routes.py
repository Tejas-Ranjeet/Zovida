from fastapi import APIRouter, HTTPException, Depends, Query
import uuid
import json
from pydantic import BaseModel
from typing import List, Optional, Union
from app.database import get_db
from app.marketplace.delivery_models import DeliveryQuoteRequest, DeliveryQuoteResponse, DeliveryOption
from app.core.types import UserID
from app.core.validators import validate_user_id
from datetime import datetime, timedelta
import random
import os

from math import radians, cos, sin, asin, sqrt

def haversine(lat1, lon1, lat2, lon2):
    """
    Calculate the great circle distance between two points 
    on the earth (specified in decimal degrees)
    """
    if lat1 is None or lon1 is None or lat2 is None or lon2 is None:
        return 9999.0 # Return large distance if coords missing
        
    # convert decimal degrees to radians 
    lon1, lat1, lon2, lat2 = map(radians, [float(lon1), float(lat1), float(lon2), float(lat2)])

    # haversine formula 
    dlon = lon2 - lon1 
    dlat = lat2 - lat1 
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * asin(sqrt(a)) 
    r = 6371 # Radius of earth in kilometers. Use 3956 for miles
    return c * r

router = APIRouter(prefix="/marketplace", tags=["Marketplace"])

# --- Models ---
class Product(BaseModel):
    id: int
    name: str
    brand: Optional[str]
    generic_name: Optional[str]
    dosage_form: Optional[str]
    strength: Optional[str]
    price: float
    is_rx_required: int
    manufacturer: Optional[str]
    image_url: Optional[str]
    description: Optional[str]
    category: Optional[str]
    is_deliverable: Optional[bool] = True
    eta: Optional[str] = None

class CartItem(BaseModel):
    product_id: int
    quantity: int

class AddToCartRequest(BaseModel):
    user_id: Union[int, str]
    product_id: int
    quantity: int

class CartResponse(BaseModel):
    id: int
    items: List[dict]
    total: float

class OrderRequest(BaseModel):
    user_id: UserID
    items: List[CartItem]
    address: str
    payment_intent_id: str
    pharmacy_id: Optional[int] = None
    prescription_url: Optional[str] = None
    coupon_code: Optional[str] = None
    # Location for routing
    user_lat: Optional[float] = None
    user_lng: Optional[float] = None
    # Delivery fields
    delivery_type: str # pickup, express, scheduled
    delivery_slot_start: Optional[str] = None
    delivery_slot_end: Optional[str] = None
    delivery_fee: float
    eta_min_minutes: int
    eta_max_minutes: int
    delivery_notes: Optional[str] = None

class AutocompleteResult(BaseModel):
    id: int
    name: str
    generic_name: Optional[str] = None
    brand: Optional[str] = None
    dosage_form: Optional[str] = None
    strength: Optional[str] = None
    price: float
    is_rx_required: bool
    image_url: Optional[str] = None
    stock: int

@router.get("/search/autocomplete", response_model=List[AutocompleteResult])
def search_products_autocomplete(
    q: str = Query(..., min_length=2),
    limit: int = 10,
    db=Depends(get_db)
):
    cursor = db.cursor()
    search_term = f"%{q}%"
    
    # Search in products and join with inventory to ensure availability
    query = """
    SELECT 
        p.id, p.name, p.generic_name, p.brand, p.dosage_form, 
        p.strength, p.price, p.is_rx_required, p.image_url,
        COALESCE(SUM(pi.stock), 0) as total_stock
    FROM products p
    LEFT JOIN pharmacy_inventory pi ON p.id = pi.product_id
    WHERE (
        p.name LIKE ? OR 
        p.brand LIKE ? OR 
        p.generic_name LIKE ?
    )
    GROUP BY p.id
    HAVING total_stock > 0
    ORDER BY 
        CASE 
            WHEN p.name LIKE ? THEN 1 
            WHEN p.brand LIKE ? THEN 2 
            ELSE 3 
        END,
        p.name ASC
    LIMIT ?
    """
    
    # Note: Using search_term multiple times for the LIKE clauses and ORDER BY clauses
    params = (search_term, search_term, search_term, f"{q}%", f"{q}%", limit)
    
    cursor.execute(query, params)
    rows = cursor.fetchall()
    
    results = []
    for row in rows:
        results.append(AutocompleteResult(
            id=row["id"],
            name=row["name"],
            generic_name=row["generic_name"],
            brand=row["brand"],
            dosage_form=row["dosage_form"],
            strength=row["strength"],
            price=row["price"],
            is_rx_required=bool(row["is_rx_required"]),
            image_url=row["image_url"],
            stock=row["total_stock"]
        ))
        
    return results

# --- Helpers ---
def find_best_pharmacy(cursor, order_items_data, user_lat=None, user_lng=None, excluded_pharmacy_ids=None):
    if excluded_pharmacy_ids is None:
        excluded_pharmacy_ids = []
        
    # Get all approved pharmacies with location
    query = "SELECT id, name, latitude, longitude FROM users WHERE role = 'pharmacy' AND verification_status = 'approved'"
    if excluded_pharmacy_ids:
        placeholders = ','.join('?' * len(excluded_pharmacy_ids))
        query += f" AND id NOT IN ({placeholders})"
        cursor.execute(query, excluded_pharmacy_ids)
    else:
        cursor.execute(query)
        
    pharmacies = cursor.fetchall()
    
    if not pharmacies:
        return None
        
    # Routing Logic:
    # 1. Filter within 15km
    # 2. Check stock for each pharmacy (BATCH OPTIMIZED)
    
    user_lat = user_lat or 12.9716 # Default to Bangalore
    user_lng = user_lng or 77.5946
    
    scored_pharmacies = []
    
    # Filter pharmacies by distance first (InMemory or Spatial Query if supported)
    nearby_pharmacies = []
    for p in pharmacies:
        p_id, p_name, p_lat, p_lng = p
        if p_lat and p_lng:
            dist = haversine(user_lat, user_lng, p_lat, p_lng)
            if dist <= 15: # 15km radius
                nearby_pharmacies.append((p_id, dist))
                
    if not nearby_pharmacies:
        print("Routing: No pharmacies within range.")
        return None

    # Batch Fetch Inventory for all nearby pharmacies and cart products
    cart_product_ids = [item['product_id'] for item in order_items_data]
    if not cart_product_ids:
        return nearby_pharmacies[0][0] # No items? Just return closest.

    nearby_ids = [p[0] for p in nearby_pharmacies]
    
    # Query: Get all stock records for these products at these pharmacies
    placeholders_p = ','.join('?' * len(nearby_ids))
    placeholders_prod = ','.join('?' * len(cart_product_ids))
    
    query_stock = f"""
        SELECT pharmacy_id, product_id, stock 
        FROM pharmacy_inventory 
        WHERE pharmacy_id IN ({placeholders_p}) 
        AND product_id IN ({placeholders_prod})
    """
    
    # Flatten args: pharmacy_ids then product_ids
    args = nearby_ids + cart_product_ids
    cursor.execute(query_stock, args)
    inventory_rows = cursor.fetchall()
    
    # Build Lookup Map: {(pharmacy_id, product_id): stock}
    stock_map = {(row[0], row[1]): row[2] for row in inventory_rows}
    
    # Score Pharmacies
    for p_id, dist in nearby_pharmacies:
        items_in_stock = 0
        for item in order_items_data:
            prod_id = item['product_id']
            qty_needed = item['quantity']
            
            # Check map
            current_stock = stock_map.get((p_id, prod_id), 0)
            if current_stock >= qty_needed:
                items_in_stock += 1
        
        stock_score = items_in_stock * 100
        total_score = stock_score - (dist * 10)
        
        scored_pharmacies.append({
            "pharmacy_id": p_id,
            "score": total_score,
            "distance": dist,
            "stock_score": stock_score
        })
    
    # Sort by score descending
    scored_pharmacies.sort(key=lambda x: x['score'], reverse=True)
    
    if scored_pharmacies:
        best_match = scored_pharmacies[0]
        print(f"Routing Order: Assigned to Pharmacy {best_match['pharmacy_id']} (Score: {best_match['score']}, Dist: {best_match['distance']:.2f}km)")
        return best_match['pharmacy_id']
    else:
        # If no good match within 15km, maybe return the closest one regardless of distance?
        # Or just fallback to the first available non-excluded pharmacy
        print(f"Routing Order: No good match found within 15km")
        if pharmacies:
             return pharmacies[0][0]
        return None


# --- Routes ---

@router.post("/delivery/quote", response_model=DeliveryQuoteResponse)
def get_delivery_quote(req: DeliveryQuoteRequest):
    # Demo Mode Check
    is_demo_mode = os.getenv("DEMO_MODE", "true").lower() == "true"
    
    # 1. Calculate Distance (Mock or Simple)
    distance_km = 0.0
    if is_demo_mode:
        # Simulate distance between 0.5km and 10km
        distance_km = random.uniform(0.5, 9.0)
    else:
        # TODO: Implement real distance calculation using Google Maps API
        # For now, default to mock
        distance_km = 3.5

    # 2. Calculate Fee based on distance tiers
    # 0–2km → ₹29
    # 2–5km → ₹49
    # 5–8km → ₹79
    # >8km  → Unavailable for Express
    express_fee = 0.0
    express_available = True
    
    if distance_km <= 2:
        express_fee = 29.0
    elif distance_km <= 5:
        express_fee = 49.0
    elif distance_km <= 8:
        express_fee = 79.0
    else:
        express_available = False # Too far for express
        
    scheduled_fee = max(19.0, express_fee - 20) # Scheduled is cheaper

    options = []
    
    # Option 1: Pickup
    # Always free, always available (unless stock issue)
    options.append(DeliveryOption(
        type="pickup",
        label="Pickup (10-15 mins)",
        eta_min_minutes=10,
        eta_max_minutes=15,
        fee=0.0,
        available=True
    ))
    
    # Option 2: Express Delivery
    eta_base = int(distance_km * 10) + 10 # 10 mins per km + 10 mins prep
    
    if express_available:
        options.append(DeliveryOption(
            type="express",
            label=f"Express (~{eta_base}-{eta_base+15} mins)",
            eta_min_minutes=eta_base,
            eta_max_minutes=eta_base + 15,
            fee=express_fee,
            available=True
        ))
    else:
        options.append(DeliveryOption(
            type="express",
            label="Express Unavailable",
            eta_min_minutes=0,
            eta_max_minutes=0,
            fee=0.0,
            available=False,
            reason_unavailable="Location too far for express delivery"
        ))
    
    # Option 3: Scheduled Delivery
    # Generate next 3 slots
    now = datetime.now()
    slots = []
    start_hour = now.hour + 2
    
    # Create slots like 10:00-12:00, 12:00-14:00, etc.
    possible_slots = ["08:00-10:00", "10:00-12:00", "12:00-14:00", "14:00-16:00", "16:00-18:00", "18:00-20:00"]
    
    # Filter slots that are in the future
    available_slots = []
    for slot in possible_slots:
        slot_start_str = slot.split("-")[0]
        slot_h = int(slot_start_str.split(":")[0])
        if slot_h > now.hour + 1: # At least 1 hour buffer
            available_slots.append(slot)
            
    # If no slots today, add tomorrow's
    if not available_slots:
        available_slots = ["Tomorrow 08:00-10:00", "Tomorrow 10:00-12:00", "Tomorrow 12:00-14:00"]
        
    options.append(DeliveryOption(
        type="scheduled",
        label="Scheduled Delivery",
        eta_min_minutes=0, # not used for display
        eta_max_minutes=0,
        fee=scheduled_fee,
        available=True,
        slots=available_slots[:3] # Show top 3 slots
    ))
    
    # Recommendation logic
    recommended = "express" if express_available else "pickup"
    
    return DeliveryQuoteResponse(options=options, recommended_option=recommended)

@router.get("/pharmacies/nearby")
def get_nearby_pharmacies(lat: float, lng: float):
    conn = get_db()
    cursor = conn.cursor()
    
    # Get all approved pharmacies with location
    cursor.execute("SELECT id, name, latitude, longitude FROM users WHERE role = 'pharmacy' AND verification_status = 'approved'")
    pharmacies = cursor.fetchall()
    conn.close()
    
    nearby = []
    for p in pharmacies:
        p_id, p_name, p_lat, p_lng = p
        if p_lat and p_lng:
            dist = haversine(lat, lng, p_lat, p_lng)
            if dist <= 15: # 15km radius
                 nearby.append({
                     "id": p_id,
                     "name": p_name,
                     "distance": round(dist, 2),
                     "eta_min": int(dist * 10) + 10,
                     "eta_max": int(dist * 10) + 25
                 })
                 
    nearby.sort(key=lambda x: x['distance'])
    return nearby

@router.get("/products", response_model=List[Product])
def get_products(
    q: Optional[str] = None, 
    category: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    rx_required: Optional[bool] = None,
    brands: Optional[str] = None,
    sort: Optional[str] = None,
    lat: Optional[float] = None,
    lng: Optional[float] = None
):
    conn = get_db()
    cursor = conn.cursor()
    
    query = "SELECT * FROM products WHERE 1=1"
    params = []
    
    if q:
        query += " AND (name LIKE ? OR generic_name LIKE ? OR brand LIKE ?)"
        wildcard = f"%{q}%"
        params.extend([wildcard, wildcard, wildcard])
        
    if category:
        query += " AND category = ?"
        params.append(category)
        
    if min_price is not None:
        query += " AND price >= ?"
        params.append(min_price)
        
    if max_price is not None:
        query += " AND price <= ?"
        params.append(max_price)
        
    if rx_required is not None:
        query += " AND is_rx_required = ?"
        params.append(1 if rx_required else 0)
        
    if brands:
        brand_list = brands.split(',')
        if brand_list:
            placeholders = ','.join('?' * len(brand_list))
            query += f" AND brand IN ({placeholders})"
            params.extend(brand_list)
            
    # Sorting
    if sort:
        if sort == 'price_asc':
            query += " ORDER BY price ASC"
        elif sort == 'price_desc':
            query += " ORDER BY price DESC"
        elif sort == 'newest':
            query += " ORDER BY created_at DESC"
        # 'popular' and 'fastest_delivery' are complex, default to normal order or random for now
    
    cursor.execute(query, params)
    rows = cursor.fetchall()
    
    # Process results with location if provided
    results = []
    
    # Pre-fetch pharmacies if location is provided
    nearby_pharmacies = []
    if lat and lng:
        cursor.execute("SELECT id, latitude, longitude FROM users WHERE role = 'pharmacy' AND verification_status = 'approved'")
        all_pharmacies = cursor.fetchall()
        for p in all_pharmacies:
            p_id, p_lat, p_lng = p
            if p_lat and p_lng:
                dist = haversine(lat, lng, p_lat, p_lng)
                if dist <= 15:
                    nearby_pharmacies.append(p_id)
    
    for row in rows:
        product = dict(row)
        product['is_deliverable'] = True
        product['eta'] = "20-40 mins"
        
        if lat and lng:
            if not nearby_pharmacies:
                product['is_deliverable'] = False
                product['eta'] = "Not deliverable"
            else:
                # Check if any nearby pharmacy has stock
                # This could be N+1 query problem, but for demo it's fine
                # Or we can optimize by fetching all inventory for nearby pharmacies beforehand
                placeholders = ','.join('?' * len(nearby_pharmacies))
                inv_query = f"SELECT SUM(stock) FROM pharmacy_inventory WHERE product_id = ? AND pharmacy_id IN ({placeholders})"
                cursor.execute(inv_query, (product['id'], *nearby_pharmacies))
                stock_res = cursor.fetchone()
                if not stock_res or not stock_res[0] or stock_res[0] <= 0:
                    product['is_deliverable'] = False
                    product['eta'] = "Out of stock nearby"
                else:
                    product['is_deliverable'] = True
                    product['eta'] = "15-30 mins"
                    
        results.append(product)
        
    conn.close()
    
    return results

@router.get("/products/{product_id}", response_model=Product)
def get_product_detail(product_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM products WHERE id = ?", (product_id,))
    row = cursor.fetchone()
    conn.close()
    
    if not row:
        raise HTTPException(status_code=404, detail="Product not found")
    return dict(row)

@router.post("/cart/add")
def add_to_cart(req: AddToCartRequest):
    conn = get_db()
    cursor = conn.cursor()
    
    # Check if cart exists
    valid_user_id = validate_user_id(req.user_id)
    query_id = int(valid_user_id) if isinstance(valid_user_id, int) else str(valid_user_id)

    cursor.execute("SELECT id FROM carts WHERE user_id = ?", (query_id,))
    row = cursor.fetchone()
    
    if row:
        cart_id = row[0]
    else:
        cursor.execute("INSERT INTO carts (user_id) VALUES (?)", (query_id,))
        cart_id = cursor.lastrowid
        
    # Check if item exists in cart
    cursor.execute("SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ?", (cart_id, req.product_id))
    item = cursor.fetchone()
    
    if item:
        new_qty = item[1] + req.quantity
        cursor.execute("UPDATE cart_items SET quantity = ? WHERE id = ?", (new_qty, item[0]))
    else:
        cursor.execute("INSERT INTO cart_items (cart_id, product_id, quantity) VALUES (?, ?, ?)", 
                       (cart_id, req.product_id, req.quantity))
                       
    conn.commit()
    conn.close()
    return {"message": "Added to cart", "cart_id": cart_id}

@router.get("/cart/{user_id}", response_model=CartResponse)
def get_cart(user_id: UserID):
    validate_user_id(user_id)
    conn = get_db()
    cursor = conn.cursor()
    
    query_id = int(user_id) if isinstance(user_id, int) else str(user_id)
    cursor.execute("SELECT id FROM carts WHERE user_id = ?", (query_id,))
    row = cursor.fetchone()
    
    if not row:
        conn.close()
        return {"id": 0, "items": [], "total": 0.0}
        
    cart_id = row[0]
    
    cursor.execute("""
        SELECT ci.id, ci.quantity, p.id as product_id, p.name, p.price, p.image_url, p.is_rx_required
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.id
        WHERE ci.cart_id = ?
    """, (cart_id,))
    
    items_rows = cursor.fetchall()
    items = []
    total = 0.0
    
    for r in items_rows:
        subtotal = r['price'] * r['quantity']
        total += subtotal
        items.append({
            "cart_item_id": r['id'],
            "product_id": r['product_id'],
            "name": r['name'],
            "price": r['price'],
            "quantity": r['quantity'],
            "image_url": r['image_url'],
            "is_rx_required": r['is_rx_required'],
            "subtotal": subtotal
        })
        
    conn.close()
    return {"id": cart_id, "items": items, "total": total}

@router.post("/checkout")
def create_order(req: OrderRequest):
    conn = get_db()
    cursor = conn.cursor()
    
    # Validate User ID
    valid_user_id = validate_user_id(req.user_id)
    query_id = int(valid_user_id) if isinstance(valid_user_id, int) else str(valid_user_id)

    # 1. Validate Items & Calculate Total (Trust but Verify)
    if not req.items:
        conn.close()
        raise HTTPException(status_code=400, detail="Cart is empty")
        
    total_amount = 0.0
    order_items_data = []
    
    for item in req.items:
        cursor.execute("SELECT price FROM products WHERE id = ?", (item.product_id,))
        row = cursor.fetchone()
        if row:
            price = row[0]
            subtotal = price * item.quantity
            total_amount += subtotal
            order_items_data.append({
                "product_id": item.product_id,
                "quantity": item.quantity,
                "price": price
            })
    
    # Apply Coupon
    if req.coupon_code == "ZOVIDA50":
        total_amount = total_amount * 0.5

    # Add delivery fee
    total_amount += req.delivery_fee
    
    # 2. Find Pharmacy (Routing Logic)
    pharmacy_id = req.pharmacy_id
    
    if not pharmacy_id:
        pharmacy_id = find_best_pharmacy(
            cursor, 
            order_items_data, 
            user_lat=req.user_lat, 
            user_lng=req.user_lng
        )
        
        if not pharmacy_id:
             # Fallback if find_best_pharmacy returns None (should handle empty pharmacy list)
            pharmacy_id = 1 

                
    # 3. Create Order
    cursor.execute("""
        INSERT INTO orders (
            patient_id, pharmacy_id, status, total_amount, 
            payment_status, payment_id, shipping_address, prescription_url,
            delivery_type, delivery_slot_start, delivery_slot_end,
            eta_min_minutes, eta_max_minutes, delivery_fee, delivery_notes,
            created_at
        ) VALUES (?, ?, 'pending', ?, 'paid', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
    """, (
        query_id, pharmacy_id, total_amount, req.payment_intent_id, 
        req.address, req.prescription_url,
        req.delivery_type, req.delivery_slot_start, req.delivery_slot_end,
        req.eta_min_minutes, req.eta_max_minutes, req.delivery_fee, req.delivery_notes
    ))
    
    order_id = cursor.lastrowid
    
    # 4. Create Order Items
    for item in order_items_data:
        cursor.execute("""
            INSERT INTO order_items (order_id, product_id, quantity, price_at_time)
            VALUES (?, ?, ?, ?)
        """, (order_id, item['product_id'], item['quantity'], item['price']))
        
        # Update Inventory
        cursor.execute("SELECT id, stock FROM pharmacy_inventory WHERE pharmacy_id = ? AND product_id = ?", (pharmacy_id, item['product_id']))
        inv = cursor.fetchone()
        
        if inv:
            new_stock = inv['stock'] - item['quantity']
            cursor.execute("UPDATE pharmacy_inventory SET stock = ? WHERE id = ?", (new_stock, inv['id']))
        else:
            # Create inventory entry if missing (allow backorder)
            cursor.execute("INSERT INTO pharmacy_inventory (pharmacy_id, product_id, stock, price) VALUES (?, ?, ?, ?)", 
                           (pharmacy_id, item['product_id'], -item['quantity'], item['price']))
        
    # 5. Clear Backend Cart (if it exists for this user)
    cursor.execute("SELECT id FROM carts WHERE user_id = ?", (req.user_id,))
    cart_row = cursor.fetchone()
    if cart_row:
        cursor.execute("DELETE FROM cart_items WHERE cart_id = ?", (cart_row[0],))
    
    conn.commit()
    conn.close()
    
    return {
        "status": "success",
        "order_id": order_id,
        "message": "Order placed successfully",
        "total_amount": total_amount,
        "assigned_pharmacy_id": pharmacy_id
    }

@router.get("/orders/{user_id}")
def get_user_orders(user_id: UserID):
    validate_user_id(user_id)
    conn = get_db()
    cursor = conn.cursor()
    
    query_id = int(user_id) if isinstance(user_id, int) else str(user_id)
    cursor.execute("""
        SELECT o.*, u.name as pharmacy_name 
        FROM orders o
        JOIN users u ON o.pharmacy_id = u.id
        WHERE o.patient_id = ?
        ORDER BY o.created_at DESC
    """, (query_id,))
    
    rows = cursor.fetchall()
    orders = []
    for row in rows:
        order = dict(row)
        # Fetch items
        cursor.execute("""
            SELECT oi.*, p.name 
            FROM order_items oi
            JOIN products p ON oi.product_id = p.id
            WHERE oi.order_id = ?
        """, (order['id'],))
        order['items'] = [dict(i) for i in cursor.fetchall()]
        orders.append(order)
        
    conn.close()
    return orders

@router.get("/order/{order_id}")
def get_order_by_id(order_id: int):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT o.*, u.name as pharmacy_name 
        FROM orders o
        JOIN users u ON o.pharmacy_id = u.id
        WHERE o.id = ?
    """, (order_id,))
    
    row = cursor.fetchone()
    
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Order not found")
        
    order = dict(row)
    
    # Fetch items
    cursor.execute("""
        SELECT oi.*, p.name, p.image_url
        FROM order_items oi
        JOIN products p ON oi.product_id = p.id
        WHERE oi.order_id = ?
    """, (order_id,))
    
    order['items'] = [dict(i) for i in cursor.fetchall()]
    
    conn.close()
    return order

