from .db import db

async def calculate_pending_dues(rental_id: str):
    dues = await db.dues.find({"rentalId": rental_id}).to_list(100)
    payments = await db.payments.find({"rentalId": rental_id, "cancelled": False}).to_list(100)
    
    total_due = sum(d["amount"] for d in dues)
    total_paid = sum(p["amount"] for p in payments)
    
    return {
        "pendingCount": len(dues),
        "pendingTotal": max(0, total_due - total_paid)
    }
