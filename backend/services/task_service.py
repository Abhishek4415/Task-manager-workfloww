from fastapi import HTTPException


def create_task(db, data):
    if db.user["role"] != "manager":
        raise HTTPException(403, "Only managers can create tasks")

    employees = db.select(
        "users",
        id=f"eq.{data.assigned_to}",
        company_id=f"eq.{db.user['company_id']}",
        role="eq.employee"
    )

    if not employees:
        raise HTTPException(400, "Invalid employee")

    tasks = db.request(
        "POST",
        "/rest/v1/tasks",
        headers={"Prefer": "return=representation"},
        json={
            **data.model_dump(mode="json"),
            "company_id": db.user["company_id"],
            "created_by": db.user["id"]
        }
    )

    return tasks[0]


def get_tasks(db):
    return db.select(
        "tasks",
        company_id=f"eq.{db.user['company_id']}",
        order="created_at.desc"
    )


def update_task(db, task_id, data):
    tasks = db.select(
        "tasks",
        id=f"eq.{task_id}",
        company_id=f"eq.{db.user['company_id']}"
    )

    if not tasks:
        raise HTTPException(404, "Task not found")

    if tasks[0]["assigned_to"] != db.user["id"]:
        raise HTTPException(403, "Task is not assigned to you")

    updated = db.request(
        "PATCH",
        "/rest/v1/tasks",
        headers={"Prefer": "return=representation"},
        params={
            "id": f"eq.{task_id}",
            "company_id": f"eq.{db.user['company_id']}",
            "assigned_to": f"eq.{db.user['id']}"
        },
        json=data.model_dump()
    )

    if not updated:
        raise HTTPException(404, "Task not found")

    return updated[0]