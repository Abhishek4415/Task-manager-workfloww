import { useEffect, useState } from "react";
import {
  Layers,
  ClipboardList,
  CheckCircle2,
  Clock,
  CircleDashed,
  Plus,
  LogOut,
  RefreshCw
} from "lucide-react";

import {
  fetchTasks,
  fetchUsers,
  updateTaskStatus,
  getError
} from "../lib/api";

import {
  filterTasks,
  completionPercentage
} from "../utils/tasks";

import TaskForm from "../components/TaskForm";
import type { Task, User, TaskStatus } from "../types";

interface Props {
  user: User;
  logout: () => Promise<void>;
}

const statusLabels: Record<TaskStatus, string> = {
  pending: "Pending",
  in_progress: "In progress",
  completed: "Completed",
};

const statusColors: Record<TaskStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  in_progress: "bg-blue-50 text-blue-700",
  completed: "bg-emerald-50 text-emerald-700",
};

export default function Dashboard({ user, logout }: Props) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);

  const [filter, setFilter] =
    useState<TaskStatus | "all">("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);

  const isManager = user.role === "manager";

  const load = async () => {
    setLoading(true);
    setError("");

    try {
      const [tasksData, usersData] = await Promise.all([
        fetchTasks(),
        isManager ? fetchUsers() : Promise.resolve([]),
      ]);

      setTasks(tasksData);
      setEmployees(usersData);

    } catch (error) {
      setError(getError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [user.id]);

  const changeStatus = async (
    id: string,
    status: TaskStatus
  ) => {
    setUpdating(id);
    setError("");
    setMessage("");

    try {
      const updated = await updateTaskStatus(id, status);

      setTasks(previous =>
        previous.map(task =>
          task.id === id ? updated : task
        )
      );

      setMessage("Task status updated successfully.");

    } catch (error) {
      setError(getError(error));
    } finally {
      setUpdating(null);
    }
  };

  const stats = [
    {
      label: "Total tasks",
      value: tasks.length,
      icon: ClipboardList,
      color: "text-indigo-600"
    },
    {
      label: "Pending",
      value: filterTasks(tasks, "pending").length,
      icon: CircleDashed,
      color: "text-amber-600"
    },
    {
      label: "In progress",
      value: filterTasks(tasks, "in_progress").length,
      icon: Clock,
      color: "text-blue-600"
    },
    {
      label: "Completed",
      value: filterTasks(tasks, "completed").length,
      icon: CheckCircle2,
      color: "text-emerald-600"
    },
  ];

  const percentage = completionPercentage(tasks);
  const visibleTasks = filterTasks(tasks, filter);

  return (
    <div className="min-h-screen">

      {/* Header */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-5 py-4
                        flex justify-between items-center gap-4">

          <div className="flex items-center gap-3">
            <Layers className="text-indigo-600" size={28} />

            <div>
              <h1 className="font-bold text-xl">Workflow.ai</h1>
              <p className="text-xs text-slate-500">
                {user.company_name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <p className="font-medium">{user.name}</p>
              <p className="text-sm text-slate-500 capitalize">
                {user.role}
              </p>
            </div>

            <button
              onClick={() => logout().catch(e => setError(getError(e)))}
              className="flex items-center gap-2 border
                         rounded-lg px-3 py-2 text-sm"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-5 sm:p-8">

        {/* Welcome */}
        <div className="flex flex-wrap justify-between
                        items-center gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-semibold">
              Welcome, {user.name}
            </h2>

            <p className="text-slate-500 mt-1">
              {isManager
                ? "Manage your company's tasks."
                : "Track and update your assigned tasks."}
            </p>
          </div>

          {isManager && (
            <button
              className="btn flex items-center gap-2"
              onClick={() => setShowForm(!showForm)}
            >
              <Plus size={18} />
              New task
            </button>
          )}
        </div>

        {error && (
          <div role="alert"
            className="bg-red-50 text-red-700 rounded-lg p-3 mb-4">
            {error}
          </div>
        )}

        {message && (
          <div role="status"
            className="bg-emerald-50 text-emerald-700 rounded-lg p-3 mb-4">
            {message}
          </div>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">

          {stats.map(stat => (
            <div key={stat.label} className="card">

              <div className="flex justify-between gap-2 items-center">
                <p className="text-sm text-slate-500">
                  {stat.label}
                </p>

                <stat.icon size={20} className={stat.color} />
              </div>

              <p className="text-3xl font-semibold mt-3">
                {loading ? "—" : stat.value}
              </p>

            </div>
          ))}
        </div>

        {/* Completion progress */}
        <div className="card mb-6">
          <div className="flex justify-between mb-3">
            <h3 className="font-medium">Task completion</h3>

            <span className="font-semibold text-indigo-600">
              {loading ? "—" : `${percentage}%`}
            </span>
          </div>

          <div className="h-2.5 bg-slate-100 rounded-full">
            <div
              className="h-full bg-indigo-600 rounded-full"
              style={{ width: `${loading ? 0 : percentage}%` }}
            />
          </div>
        </div>

        {/* Manager task form */}
        {isManager && showForm && (
          <TaskForm
            employees={employees}
            onCreated={task => {
              setTasks(previous => [task, ...previous]);
              setFilter("all");
              setMessage("Task created successfully.");
            }}
            onClose={() => setShowForm(false)}
          />
        )}

        {/* Task list */}
        <div className="card">

          <div className="flex flex-wrap justify-between
                          items-center gap-3 mb-5">

            <div>
              <h3 className="text-lg font-semibold">
                {isManager ? "Company tasks" : "My tasks"}
              </h3>

              <p className="text-sm text-slate-500">
                {visibleTasks.length} tasks
              </p>
            </div>

            <div className="flex items-center gap-2">

              <select
                aria-label="Filter by status"
                value={filter}
                className="!w-auto"
                onChange={e =>
                  setFilter(e.target.value as TaskStatus | "all")
                }
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="in_progress">In progress</option>
                <option value="completed">Completed</option>
              </select>

              <button
                aria-label="Refresh tasks"
                onClick={load}
                disabled={loading}
                className="border border-slate-300 p-3 rounded-lg"
              >
                <RefreshCw size={17} />
              </button>
            </div>
          </div>

          {loading ? (
            <p role="status" className="text-center py-12 text-slate-500">
              Loading tasks...
            </p>
          ) : visibleTasks.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <ClipboardList className="mx-auto mb-3" size={32} />
              <p>No tasks found</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">

                <thead className="bg-slate-50 text-slate-500">
                  <tr>
                    <th className="p-3">Task</th>
                    {isManager && <th className="p-3">Assigned to</th>}
                    <th className="p-3">Status</th>
                    <th className="p-3">Created</th>
                    <th className="p-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {visibleTasks.map(task => (
                    <tr key={task.id} className="border-b border-slate-100">

                      <td className="p-3 min-w-48">
                        <p className="font-medium">{task.title}</p>
                        <p className="text-slate-500 mt-1 break-words">
                          {task.description}
                        </p>
                      </td>

                      {isManager && (
                        <td className="p-3 whitespace-nowrap">
                          {employees.find(
                            e => e.id === task.assigned_to
                          )?.name || "Unknown employee"}
                        </td>
                      )}

                      <td className="p-3 whitespace-nowrap">
                        <span className={`rounded-full px-3 py-1 text-xs
                          font-medium ${statusColors[task.status]}`}>
                          {statusLabels[task.status]}
                        </span>
                      </td>

                      <td className="p-3 whitespace-nowrap">
                        {new Date(task.created_at)
                          .toLocaleDateString("en-IN")}
                      </td>

                      <td className="p-3">
                        {task.assigned_to === user.id ? (
                          <select
                            aria-label={`Status of ${task.title}`}
                            value={task.status}
                            disabled={updating === task.id}
                            onChange={e =>
                              changeStatus(
                                task.id,
                                e.target.value as TaskStatus
                              )
                            }
                          >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In progress</option>
                            <option value="completed">Completed</option>
                          </select>
                        ) : (
                          <span className="text-slate-400">
                            View only
                          </span>
                        )}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}