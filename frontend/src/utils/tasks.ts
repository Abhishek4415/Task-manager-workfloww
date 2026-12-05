import type { Task, TaskStatus } from "../types";

export function filterTasks(
  tasks: Task[],
  status: TaskStatus | "all"
): Task[] {
  return status === "all"
    ? tasks
    : tasks.filter(task => task.status === status);
}

export function completionPercentage(
  tasks: Task[]
): number {
  if (tasks.length === 0) return 0;

  const completed = tasks.filter(
    task => task.status === "completed"
  ).length;

  return Math.round(
    (completed / tasks.length) * 100
  );
}