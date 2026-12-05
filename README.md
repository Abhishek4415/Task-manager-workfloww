# Workflow.ai — Multi-Tenant Task Management System

## Overview

Workflow.ai is a multi-tenant task management application that allows companies to manage employee tasks securely. Managers can create and assign tasks to employees within their company, while employees can view and update their assigned tasks.

## Technology Stack

- Frontend: React, TypeScript, Vite and Tailwind CSS
- Backend: Python, FastAPI and Pydantic
- Database: Supabase PostgreSQL
- Authentication: Supabase Auth and JWT
- Authorization: Role-Based Access Control and Row-Level Security

## Features

- Email/password authentication
- Company-level data isolation
- Manager and employee dashboards
- Task creation and assignment
- Task status updates
- Status-based filtering
- Dynamic task completion percentage
- Input validation and error handling
- Responsive user interface

## Project Structure

- `frontend/`: React and TypeScript user interface
- `backend/routes/`: FastAPI endpoints
- `backend/services/`: Task management business logic
- `backend/auth.py`: Authentication and user verification
- `backend/database.py`: Supabase database communication
- `backend/schemas.py`: Request validation
- `database/`: PostgreSQL schema, queries and RLS policies

## Database Setup

1. Create a Supabase project.
2. Execute `database/schema.sql` in the SQL Editor.
3. Create companies in the companies table.
4. Create authenticated accounts using Supabase Authentication.
5. Insert corresponding profiles in the users table with their company IDs and roles.
6. Disable public sign-ups for controlled account provisioning.

## Backend Setup

Run the following commands inside the backend directory:

    python -m venv .venv
    .venv\Scripts\activate
    pip install -r requirements.txt

Copy `.env.example` to `.env` and configure the Supabase URL, public API key and frontend origin.

Start the backend:

    python -m uvicorn main:app --reload --port 8001

## Frontend Setup

Inside the frontend directory:

    npm install

Copy `.env.example` to `.env` and configure the required environment variables.

Start the frontend:

    npm run dev

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /me | Retrieve authenticated user profile |
| GET | /users | Retrieve assignable company employees |
| POST | /tasks | Create and assign a task |
| GET | /tasks | Retrieve authorized tasks |
| PATCH | /tasks/{id} | Update assigned task status |

## Multi-Tenant Security

The application prevents cross-company access using JWT authentication, server-side authorization and PostgreSQL Row-Level Security.

The backend verifies the user's JWT and retrieves their company ID and role from the database. Company IDs and creator IDs are derived from the authenticated user's profile instead of accepting them from the frontend.

Managers can assign tasks only to employees belonging to their own company. Employees can retrieve and update only their assigned tasks.

RLS policies independently enforce company-level access restrictions. Even if a user modifies request parameters, task IDs or directly accesses the Supabase REST API, unauthorized database rows remain inaccessible.

Composite foreign keys prevent cross-company task assignments. Column-level database permissions allow only task status updates and prevent unauthorized modification of task ownership, company IDs and assignees.

The application uses the public Supabase API key with the authenticated user's JWT. A service-role key is not used, ensuring RLS remains active.

## Testing

Run backend tests:

    python -m pytest -v

Verify the frontend build:

    npm run build

Basic tests cover authentication requirements, task validation, invalid statuses, tenant parameter tampering and unauthorized operations. Live tenant-isolation tests require accounts from two different companies.

## Assumptions

- Each user belongs to one company.
- Companies and user accounts are provisioned through Supabase.
- Managers create tasks for employees in their company.
- Employees update only their assigned task statuses.
- Task statuses are pending, in_progress and completed.
- Swagger UI is disabled according to the assignment requirements.

## Author

Abhishek Kumar
