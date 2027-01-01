from motor.motor_asyncio import AsyncIOMotorClient
from config import settings

client = AsyncIOMotorClient(settings.MONGO_URI)
db = client.azhagu_cms

async def init_db():
    await db.carts.create_index("cno", unique=True)
    await db.users.create_index("username", unique=True)
    await db.customers.create_index("cno")
    await db.payments.create_index("rentalId")
