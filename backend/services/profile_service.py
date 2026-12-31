from db import db

async def get_cno_profile(cno: str):
    cart = await db.carts.find_one({"cno": cno})
    customers = await db.customers.find({"cno": cno}).to_list(100)
    return {"cart": cart, "history": customers}
