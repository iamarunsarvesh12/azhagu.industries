import pytest
import httpx
from httpx import AsyncClient
from main import app

@pytest.mark.asyncio
async def test_admin_rbac():
    async with AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as ac:
        response = await ac.get("/api/v1/admin/dashboard")
        assert response.status_code == 401

@pytest.mark.asyncio
async def test_worker_forbidden():
    # Simulate a non-admin worker attempt
    async with AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as ac:
        # Mocking an auth token for a worker role would go here
        response = await ac.post("/api/v1/admin/customers/C001/close", data={"close_date": "2026-12-31"})
        assert response.status_code == 401 # Should fail without token
