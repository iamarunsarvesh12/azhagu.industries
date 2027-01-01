from fastapi.staticfiles import StaticFiles
# ... inside main.py
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")
