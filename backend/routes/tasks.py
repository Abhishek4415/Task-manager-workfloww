from uuid import UUID
from fastapi import APIRouter, Depends, HTTPException
from auth import get_current_user
from schemas import TaskCreate, TaskUpdate
from services import task_service

router = APIRouter()


@router.post("/tasks", status_code=201)
def create(data: TaskCreate, db=Depends(get_current_user)):
    return task_service.create_task(db, data)


@router.get("/tasks")
def get_all(db=Depends(get_current_user)):
    return task_service.get_tasks(db)


@router.patch("/tasks/{id}")
def update(
    id: UUID,
    data: TaskUpdate,
    db=Depends(get_current_user)
):
    return task_service.update_task(db, id, data)


@router.get("/me")
def profile(db=Depends(get_current_user)):
    companies = db.select(
        "companies",
        id=f"eq.{db.user['company_id']}"
    )

    return {
        **db.user,
        "company_name": companies[0]["name"] if companies else ""
    }


@router.get("/users")
def get_employees(db=Depends(get_current_user)):
    if db.user["role"] != "manager":
        raise HTTPException(403, "Managers only")

    return db.select(
        "users",
        company_id=f"eq.{db.user['company_id']}",
        role="eq.employee",
        order="name.asc"
    )