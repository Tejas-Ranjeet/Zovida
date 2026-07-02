from pydantic import BaseModel, EmailStr
from typing import Optional
from app.core.types import UserID

class UserBase(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    role: Optional[str] = "patient" # patient, doctor, pharmacist
    verification_status: Optional[str] = "approved" # pending, approved, rejected
    license_number: Optional[str] = None
    specialty: Optional[str] = None
    address: Optional[str] = None
    age: Optional[int] = None
    gender: Optional[str] = None
    blood_group: Optional[str] = None
    weight: Optional[float] = None
    height: Optional[float] = None
    allergies: Optional[str] = None
    medical_conditions: Optional[str] = None
    emergency_contact_name: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    two_factor_enabled: Optional[bool] = False

class UserCreate(UserBase):
    email: EmailStr
    password: str

class UserUpdate(UserBase):
    password: Optional[str] = None

class UserResponse(UserBase):
    id: UserID
    created_at: Optional[str] = None

    class Config:
        from_attributes = True
