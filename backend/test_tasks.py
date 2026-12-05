import pytest
from uuid import uuid4
from pydantic import ValidationError
from fastapi import HTTPException
from fastapi.testclient import TestClient

from main import app
from schemas import TaskCreate, TaskUpdate
from services.task_service import create_task, update_task

client = TestClient(app)


def test_server():
    assert client.get("/").status_code == 200


def test_unauthorized():
    assert client.get("/tasks").status_code == 401


def test_valid_task():
    task = TaskCreate(
        title="Complete documentation",
        assigned_to=uuid4()
    )

    assert task.title == "Complete documentation"


def test_empty_title():
    with pytest.raises(ValidationError):
        TaskCreate(title="", assigned_to=uuid4())


def test_invalid_status():
    with pytest.raises(ValidationError):
        TaskUpdate(status="invalid")


def test_company_tampering():
    with pytest.raises(ValidationError):
        TaskCreate(
            title="Test task",
            assigned_to=uuid4(),
            company_id=uuid4()
        )


def test_employee_cannot_create_task():
    class Database:
        user = {"role": "employee"}

    data = TaskCreate(
        title="Test task",
        assigned_to=uuid4()
    )

    with pytest.raises(HTTPException) as error:
        create_task(Database(), data)

    assert error.value.status_code == 403


def test_inaccessible_task():
    class Database:
        user = {"id": str(uuid4()), "company_id": str(uuid4())}

        def select(self, table, **params):
            return []

    with pytest.raises(HTTPException) as error:
        update_task(
            Database(),
            uuid4(),
            TaskUpdate(status="completed")
        )

    assert error.value.status_code == 404