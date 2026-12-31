from fastapi import FastAPI, Depends, HTTPException, File, UploadFile, Form
from services import admin_service, profile_service
from security import admin_required

from fastapi.middleware.cors import CORSMiddleware
from services import admin_service, profile_service
from security import admin_required

from fastapi.staticfiles import StaticFiles

app = FastAPI()

app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

from fastapi.middleware.cors import CORSMiddleware
from config import settings

# ...
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS.split(','),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/v1/admin/dashboard")
async def dashboard(user=Depends(admin_required)):
    return await admin_service.get_dashboard_data()

@app.post("/api/v1/admin/customers/{cno}/close")
async def close_cust(cno: str, close_date: str = Form(...), user=Depends(admin_required)):
    await admin_service.close_customer(cno, close_date)
    return {"status": "closed"}

@app.post("/api/v1/admin/customers/upload")
async def upload(file: UploadFile = File(...), user=Depends(admin_required)):
    path = await admin_service.save_upload(file)
    return {"path": path}
