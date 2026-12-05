from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer
from database import Database

security = HTTPBearer(auto_error=False)


def get_current_user(credentials=Depends(security)):
    if not credentials:
        raise HTTPException(401, "Authentication required")

    db = Database(credentials.credentials)

    user = db.request("GET", "/auth/v1/user")

    profiles = db.select(
        "users",
        id=f"eq.{user['id']}"
    )

    if not profiles:
        raise HTTPException(403, "User profile not configured")

    db.user = profiles[0]

    return db