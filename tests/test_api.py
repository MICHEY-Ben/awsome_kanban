from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from backend.app.database import Base, get_db
from backend.app.main import app


@pytest.fixture()
def client(tmp_path: Path) -> TestClient:
    db_path = tmp_path / "test.db"
    test_engine = create_engine(
        f"sqlite:///{db_path}", connect_args={"check_same_thread": False}
    )
    TestingSessionLocal = sessionmaker(
        autocommit=False, autoflush=False, bind=test_engine
    )
    Base.metadata.create_all(bind=test_engine)

    def override_get_db():
        db = TestingSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_create_and_list_task(client: TestClient) -> None:
    payload = {
        "title": "Ship v1",
        "description": "Finish core API",
        "status": "todo",
        "priority": "high",
    }
    create_res = client.post("/api/tasks", json=payload)
    assert create_res.status_code == 201
    data = create_res.json()
    assert data["title"] == payload["title"]
    assert data["priority"] == "high"

    list_res = client.get("/api/tasks")
    assert list_res.status_code == 200
    tasks = list_res.json()
    assert len(tasks) == 1
    assert tasks[0]["title"] == "Ship v1"


def test_update_and_delete_task(client: TestClient) -> None:
    create = client.post(
        "/api/tasks",
        json={"title": "Temp", "description": "", "status": "todo", "priority": "low"},
    ).json()
    task_id = create["id"]

    update_res = client.patch(f"/api/tasks/{task_id}", json={"status": "done"})
    assert update_res.status_code == 200
    assert update_res.json()["status"] == "done"

    delete_res = client.delete(f"/api/tasks/{task_id}")
    assert delete_res.status_code == 204
    assert client.get(f"/api/tasks/{task_id}").status_code == 404

