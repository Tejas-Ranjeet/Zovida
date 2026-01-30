from fastapi import APIRouter, HTTPException, Depends, Query, Request
from pydantic import BaseModel
from typing import List, Optional
from app.services.opencage_service import OpenCageService
from app.auth.auth_routes import get_current_user_optional
import time

router = APIRouter(
    prefix="/location",
    tags=["Location"]
)

service = OpenCageService()

# Rate limiting (Simple in-memory)
_RATE_LIMIT: dict = {}
MAX_REQUESTS_PER_MIN = 30

def check_rate_limit(request: Request):
    client_ip = request.client.host
    now = time.time()
    
    if client_ip not in _RATE_LIMIT:
        _RATE_LIMIT[client_ip] = []
    
    # Clean old requests
    _RATE_LIMIT[client_ip] = [t for t in _RATE_LIMIT[client_ip] if now - t < 60]
    
    if len(_RATE_LIMIT[client_ip]) >= MAX_REQUESTS_PER_MIN:
        raise HTTPException(status_code=429, detail="Too many requests")
    
    _RATE_LIMIT[client_ip].append(now)

class LocationResponse(BaseModel):
    label: str
    formatted: str
    lat: float
    lng: float
    postcode: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    country: Optional[str] = None
    source: str
    updatedAt: str

@router.get("/search", response_model=List[LocationResponse])
async def search_location(q: str = Query(..., min_length=2), request: Request = None):
    check_rate_limit(request)
    return await service.search(q)

@router.get("/reverse", response_model=Optional[LocationResponse])
async def reverse_geocode(lat: float, lng: float, request: Request = None):
    check_rate_limit(request)
    return await service.reverse_geocode(lat, lng)

@router.post("/save")
async def save_location(location: LocationResponse, user = Depends(get_current_user_optional)):
    if not user:
        return {"message": "Location saved locally (user not logged in)"}
    
    # In a real app, save to DB here
    # await db.users.update_one({"_id": user.id}, {"$push": {"saved_addresses": location.dict()}})
    
    return {"message": "Location saved to profile"}
