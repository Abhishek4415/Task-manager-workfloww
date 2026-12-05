import axios from "axios";
import { supabase } from "./supabase";
import type {
  Task,
  User,
  CreateTask,
  TaskStatus
} from "../types";

const baseURL = import.meta.env.VITE_API_URL;

if (!baseURL) {
  throw new Error("VITE_API_URL is missing");
}

const api = axios.create({ baseURL });

api.interceptors.request.use(async config => {
  const { data } = await supabase.auth.getSession();

  if (data.session) {
    config.headers.Authorization =
      `Bearer ${data.session.access_token}`;
  }

  return config;
});

export async function fetchTasks(): Promise<Task[]> {
  const { data } = await api.get<Task[]>("/tasks");

  if (!Array.isArray(data)) {
    throw new Error("Invalid task response");
  }

  return data;
}

export async function fetchUsers(): Promise<User[]> {
  const { data } = await api.get<User[]>("/users");

  if (!Array.isArray(data)) {
    throw new Error("Invalid employee response");
  }

  return data;
}

export async function fetchProfile(): Promise<User> {
  const { data } = await api.get<User | null>("/me");

  if (
    !data?.id ||
    !data.company_id ||
    !["manager", "employee"].includes(data.role)
  ) {
    throw new Error("Invalid user profile");
  }

  return data;
}

export async function createTask(task: CreateTask) {
  const { data } = await api.post<Task>("/tasks", task);
  return data;
}

export async function updateTaskStatus(
  id: string,
  status: TaskStatus
) {
  const { data } = await api.patch<Task>(
    `/tasks/${id}`,
    { status }
  );

  return data;
}

export function getError(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;

    return typeof detail === "string"
      ? detail
      : error.message;
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong";
}