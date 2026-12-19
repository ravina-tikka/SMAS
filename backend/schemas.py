from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from models import AlertStatus

# --- User Schemas ---
class UserBase(BaseModel):
    name: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(UserBase):
    id: int
    role: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Alert Schemas ---
class AlertBase(BaseModel):
    emergency_type: str
    latitude: float
    longitude: float

class AlertCreate(AlertBase):
    pass

class AlertUpdate(BaseModel):
    status: AlertStatus

class AlertResponse(AlertBase):
    id: int
    user_id: int
    status: AlertStatus
    created_at: datetime

    class Config:
        from_attributes = True

class AlertWithUserResponse(AlertResponse):
    user: UserResponse

    class Config:
        from_attributes = True

# --- Token Schemas ---
class Token(BaseModel):
    access_token: str
    token_type: str
    role: str # Also return role on login for easy frontend routing

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[str] = None
    user_id: Optional[int] = None
