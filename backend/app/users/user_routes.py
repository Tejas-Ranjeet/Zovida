from fastapi import APIRouter, HTTPException, Body
from app.users.user_model import UserUpdate, UserResponse
from app.users.user_service import get_user_by_id, update_user
from app.core.types import UserID
from app.core.validators import validate_user_id
from typing import Any

router = APIRouter(prefix="/users", tags=["Users"])

@router.get("/{user_id}", response_model=UserResponse)
def get_user(user_id: UserID):
    user_id = validate_user_id(user_id)
    user = get_user_by_id(user_id)
    if user:
        return user
    raise HTTPException(status_code=404, detail="User not found")

@router.get("/profile/{user_id}", response_model=UserResponse)
def get_user_profile(user_id: UserID):
    user_id = validate_user_id(user_id)
    return get_user(user_id)

@router.put("/profile/{user_id}", response_model=UserResponse)
def update_user_profile(user_id: UserID, profile_data: UserUpdate = Body(...)):
    user_id = validate_user_id(user_id)
    updated_user = update_user(user_id, profile_data)
    if updated_user:
        return updated_user
    raise HTTPException(status_code=404, detail="User not found")
