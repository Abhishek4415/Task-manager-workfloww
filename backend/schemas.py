from uuid import UUID
from typing import Literal
from pydantic import BaseModel, Field, ConfigDict

TaskStatus = Literal["pending", "in_progress", "completed"]


class TaskCreate(BaseModel):
    model_config = ConfigDict(
        extra="forbid",
        str_strip_whitespace=True
    )

    title: str = Field(min_length=1, max_length=150)
    description: str = Field(default="", max_length=2000)
    assigned_to: UUID


class TaskUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: TaskStatus