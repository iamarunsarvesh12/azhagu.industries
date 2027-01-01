from pydantic import BaseModel, EmailStr
from typing import Optional
from .enums import Role, CartType, CartStatus

class Token(BaseModel):
    access_token: str
    token_type: str

class User(BaseModel):
    username: str
    name: str
    role: Role

class Cart(BaseModel):
    cno: str
    ctype: CartType
    status: CartStatus

class Customer(BaseModel):
    rentalId: str
    cno: str
    name: str
    phone: str
    altPhone: Optional[str] = None
    startDate: str
    closeDate: Optional[str] = None
    advance: float
    rent: float
    rentCycle: str
    timing: str
    place: str
    address: str
