from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class DeliveryQuoteRequest(BaseModel):
    user_location: Optional[dict] = None # {lat: float, lng: float}
    pincode: Optional[str] = None
    cart_items: List[dict] # [{product_id: 1, quantity: 2}]

class DeliveryOption(BaseModel):
    type: str # pickup, express, scheduled
    label: str # "Pickup (15 mins)", "Express (45 mins)"
    eta_min_minutes: int
    eta_max_minutes: int
    fee: float
    slots: Optional[List[str]] = None # ["10:00-12:00", "14:00-16:00"]
    available: bool
    reason_unavailable: Optional[str] = None

class DeliveryQuoteResponse(BaseModel):
    options: List[DeliveryOption]
    recommended_option: str # type

class OrderDeliveryUpdate(BaseModel):
    delivery_type: str
    delivery_slot: Optional[str] = None
    delivery_fee: float
    eta_min: int
    eta_max: int
