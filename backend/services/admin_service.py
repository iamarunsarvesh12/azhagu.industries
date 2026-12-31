import shutil
import uuid
from pathlib import Path
from fastapi import UploadFile, HTTPException
from db import db

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)
MAX_SIZE = 5 * 1024 * 1024  # 5MB
ALLOWED_TYPES = {"image/jpeg", "image/png", "application/pdf"}

async def save_upload(file: UploadFile) -> str:
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, "Invalid file type")
    
    content = await file.read()
    if len(content) > MAX_SIZE:
        raise HTTPException(400, "File too large")
        
    safe_name = f"{uuid.uuid4()}_{Path(file.filename).name}"
    path = UPLOAD_DIR / safe_name
    with open(path, "wb") as buffer:
        buffer.write(content)
    return str(path)

async def get_dashboard_data():
    return {
        "totalCarts": await db.carts.count_documents({}),
        "activeCarts": await db.carts.count_documents({"status": "Active"}),
        # ... more kpis
    }

async def create_cart(cart_data: dict):
    return await db.carts.insert_one(cart_data)

async def delete_cart(cno: str):
    if await db.customers.find_one({"cno": cno}):
        raise ValueError("Cart linked to customer")
    return await db.carts.delete_one({"cno": cno})

async def close_customer(cno: str, close_date: str):
    return await db.customers.update_one(
        {"cno": cno, "closeDate": None},
        {"$set": {"closeDate": close_date}}
    )
