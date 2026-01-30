from fastapi import APIRouter, HTTPException, Depends, WebSocket, WebSocketDisconnect
from app.database import get_db
from pydantic import BaseModel
from typing import List, Optional
import json
import asyncio
import random
from app.core.socket_manager import manager
from app.marketplace.marketplace_routes import find_best_pharmacy

router = APIRouter(prefix="/pharmacist", tags=["Pharmacist Dashboard"])

class RefillAction(BaseModel):
    action: str # approve, reject
    note: Optional[str] = None

class RiskReviewDecision(BaseModel):
    decision: str # approve_with_counseling, request_change, reject
    pharmacist_note: str
    override_reason: Optional[str] = None

@router.websocket("/ws/dashboard")
async def dashboard_websocket(websocket: WebSocket):
    await manager.connect(websocket, "pharmacist_dashboard")
    try:
        while True:
            await asyncio.sleep(8)
            # Simulate occasional high-priority alerts
            if random.random() > 0.7:
                event_type = random.choice(["inventory_alert", "new_risk_review"])
                if event_type == "new_risk_review":
                    payload = {
                        "type": "new_risk_review",
                        "patient": random.choice(["John Doe", "Jane Smith"]),
                        "severity": "high",
                        "interaction": "Warfarin + Aspirin",
                        "doctor_note": "Patient has mechanical heart valve - benefit outweighs risk"
                    }
                else:
                    payload = {
                        "type": "inventory_alert",
                        "message": "Low stock: Amoxicillin (500mg)"
                    }
                await manager.broadcast(payload, "pharmacist_dashboard")
    except WebSocketDisconnect:
        manager.disconnect(websocket, "pharmacist_dashboard")

@router.get("/risk-reviews/{pharmacist_id}")
def get_risk_reviews(pharmacist_id: int):
    # Mock data for the MVP - in real app, fetch from DB table 'risk_reviews'
    return [
        {
            "id": "REV-2024-001",
            "patient": "Vikram Singh",
            "medications": ["Warfarin", "Aspirin"],
            "interaction": "Major bleeding risk",
            "severity": "high",
            "doctor_note": "Patient post-stent placement (Day 3). Dual antiplatelet therapy required per cardiology protocol.",
            "doctor_name": "Dr. Rajesh Gupta",
            "timestamp": "10 mins ago"
        }
    ]

@router.post("/risk-reviews/{review_id}/decision")
def submit_risk_review_decision(review_id: str, decision: RiskReviewDecision):
    # In real app: Update DB, notify doctor via WebSocket/Push
    return {"status": "success", "message": f"Review {review_id} processed: {decision.decision}"}


class InventoryUpdate(BaseModel):
    pharmacy_id: int
    product_id: int
    stock: int
    price: Optional[float] = None

class OrderStatusUpdate(BaseModel):
    status: str # accepted, packed, out_for_delivery, delivered, rejected

@router.get("/orders/{pharmacist_id}")
def get_pharmacy_orders(pharmacist_id: int):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT o.*, u.name as patient_name, u.address as patient_address, u.phone as patient_phone
        FROM orders o
        JOIN users u ON o.patient_id = u.id
        WHERE o.pharmacy_id = ?
        ORDER BY o.created_at DESC
    """, (pharmacist_id,))
    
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

@router.post("/orders/{order_id}/status")
def update_order_status(order_id: int, update: OrderStatusUpdate):
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("UPDATE orders SET status = ? WHERE id = ?", (update.status, order_id))
    
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="Order not found")
        
    conn.commit()
    conn.close()
    return {"message": f"Order status updated to {update.status}"}

@router.websocket("/ws/inventory")
async def inventory_websocket(websocket: WebSocket):
    await manager.connect(websocket, "pharmacist_inventory")
    try:
        while True:
            # Simulate inventory alerts
            await asyncio.sleep(10)
            # 20% chance of alert
            if random.random() > 0.8:
                alert = {
                    "type": "low_stock",
                    "drug": random.choice(["Amoxicillin", "Metformin", "Lisinopril", "Atorvastatin"]),
                    "remaining": random.randint(1, 10)
                }
                await manager.broadcast(alert, "pharmacist_inventory")
    except WebSocketDisconnect:
        manager.disconnect(websocket, "pharmacist_inventory")

@router.get("/dashboard-stats/{pharmacist_id}")
def get_stats(pharmacist_id: int):
    conn = get_db()
    cursor = conn.cursor()
    
    stats = {}
    
    cursor.execute("SELECT COUNT(*) FROM refill_requests WHERE pharmacist_id = ? AND status = 'pending'", (pharmacist_id,))
    stats['pending_refills'] = cursor.fetchone()[0]
    
    cursor.execute("SELECT COUNT(*) FROM refill_requests WHERE pharmacist_id = ? AND date(created_at) = date('now')", (pharmacist_id,))
    stats['processed_today'] = cursor.fetchone()[0]
    
    # Mock flagged interactions for now as it requires complex logic
    stats['flagged_interactions'] = 2
    
    conn.close()
    return stats

@router.get("/refill-requests/{pharmacist_id}")
def get_refill_requests(pharmacist_id: int):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("""
        SELECT r.*, u.name as patient_name 
        FROM refill_requests r 
        JOIN users u ON r.patient_id = u.id 
        WHERE r.status = 'pending'
    """)
    requests = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return requests

@router.post("/refill/{request_id}/action")
def action_refill(request_id: int, action: RefillAction):
    conn = get_db()
    cursor = conn.cursor()
    new_status = 'approved' if action.action == 'approve' else 'rejected'
    cursor.execute(
        "UPDATE refill_requests SET status = ?, note = ? WHERE id = ?",
        (new_status, action.note, request_id)
    )
    conn.commit()
    conn.close()
    return {"message": f"Request {new_status}"}

@router.get("/inventory/{pharmacist_id}")
def get_inventory(pharmacist_id: int):
    """
    Fetch real-time inventory for a specific pharmacy.
    Optimized for speed using JOINs and indices.
    """
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT pi.id, pi.product_id, pi.stock, pi.price, pi.updated_at,
               p.name, p.brand, p.dosage_form, p.strength
        FROM pharmacy_inventory pi
        JOIN products p ON pi.product_id = p.id
        WHERE pi.pharmacy_id = ?
        ORDER BY pi.stock ASC -- Show low stock first
    """, (pharmacist_id,))
    
    items = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return items

@router.post("/inventory/update")
def update_inventory(update: InventoryUpdate):
    """
    Scalable inventory update.
    Uses UPSERT logic to handle high-concurrency updates efficiently.
    """
    conn = get_db()
    cursor = conn.cursor()
    
    # Check if exists (using the composite index)
    cursor.execute("SELECT id FROM pharmacy_inventory WHERE pharmacy_id = ? AND product_id = ?", 
                   (update.pharmacy_id, update.product_id))
    existing = cursor.fetchone()
    
    if existing:
        cursor.execute("""
            UPDATE pharmacy_inventory 
            SET stock = ?, price = COALESCE(?, price), updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        """, (update.stock, update.price, existing[0]))
    else:
        cursor.execute("""
            INSERT INTO pharmacy_inventory (pharmacy_id, product_id, stock, price)
            VALUES (?, ?, ?, ?)
        """, (update.pharmacy_id, update.product_id, update.stock, update.price))
        
    conn.commit()
    conn.close()
    return {"message": "Inventory updated successfully"}

@router.get("/products/search")
def search_products(q: str = ""):
    """
    Global product catalog search.
    Optimized to use indices on name/brand.
    """
    conn = get_db()
    cursor = conn.cursor()
    
    if q:
        # Limit results for scalability
        # Prefix search is faster than %like% but less flexible. 
        # Using %like% with limit is acceptable for <1M rows if indexed well enough or cached.
        cursor.execute("""
            SELECT id, name, brand, dosage_form, strength 
            FROM products 
            WHERE name LIKE ? OR brand LIKE ? 
            LIMIT 20
        """, (f"%{q}%", f"%{q}%"))
    else:
        cursor.execute("SELECT id, name, brand, dosage_form, strength FROM products LIMIT 20")
        
    products = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return products
