from fastapi.testclient import TestClient

from app.api.v1.user import get_user_service
from app.main import app
from app.services.user_service import UserService
from tests.test_db import TestingSessionLocal

client = TestClient(app)

def override_get_user_service() -> UserService:
    session = TestingSessionLocal()
    yield UserService(session=session)
    
app.dependency_overrides[get_user_service] = override_get_user_service

def test_create_and_get_user():
    # Create a new user
    response = client.post("/api/v1/users", json={"name": "John Doe", "email": "john.doe@example.com"})
    assert response.status_code == 200
    user_data = response.json()
    user_id = user_data["id"]

    # Retrieve the created user
    response = client.get(f"/api/v1/users/{user_id}")
    assert response.status_code == 200
    assert response.json()["id"] == user_id
