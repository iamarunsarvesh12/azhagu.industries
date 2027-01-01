import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

async def seed():
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client.azhagu_cms
    admin = {
        "username": "admin",
        "name": "Super Admin",
        "role": "admin",
        "password": pwd_context.hash("admin123")
    }
    await db.users.update_one({"username": "admin"}, {"$set": admin}, upsert=True)
    print("Admin seeded.")

if __name__ == "__main__":
    asyncio.run(seed())
