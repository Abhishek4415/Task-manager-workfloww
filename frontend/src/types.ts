export type TaskStatus =
  | "pending"
  | "in_progress"
  | "completed";

export interface User {
  id: string;
  name: string;
  company_id: string;
  role: "manager" | "employee";
  company_name?: string;
}

export interface Task {
  id: string;
  company_id: string;
  title: string;
  description: string;
  assigned_to: string;
  created_by: string;
  status: TaskStatus;
  created_at: string;
}

export interface CreateTask {
  title: string;
  description: string;
  assigned_to: string;
}