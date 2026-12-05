import { useState, type FormEvent } from "react";
import { createTask, getError } from "../lib/api";
import type { User, Task } from "../types";

interface Props {
  employees: User[];
  onCreated: (task: Task) => void;
  onClose: () => void;
}

export default function TaskForm({
  employees,
  onCreated,
  onClose,
}: Props) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    setLoading(true);
    setError("");

    try {
      const task = await createTask({
        title: String(form.get("title")).trim(),
        description: String(form.get("description")).trim(),
        assigned_to: String(form.get("assigned_to")),
      });

      onCreated(task);
      onClose();

    } catch (error) {
      setError(getError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card mb-6">

      <h2 className="text-lg font-semibold mb-4">
        Create a new task
      </h2>

      <form onSubmit={submit} className="space-y-4">

        <div className="space-y-1">
          <label htmlFor="title">Task title</label>

          <input
            id="title"
            name="title"
            placeholder="Enter task title"
            maxLength={150}
            required
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="description">Description</label>

          <textarea
            id="description"
            name="description"
            placeholder="Describe the task"
            maxLength={2000}
            rows={3}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="assigned_to">Assign employee</label>

          <select id="assigned_to" name="assigned_to" required>
            <option value="">Select employee</option>

            {employees.map(employee => (
              <option key={employee.id} value={employee.id}>
                {employee.name}
              </option>
            ))}
          </select>
        </div>

        {employees.length === 0 && (
          <p className="text-sm text-slate-500">
            No employees are available in your company.
          </p>
        )}

        {error && (
          <p role="alert" className="text-red-600 text-sm">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            className="btn"
            disabled={loading || employees.length === 0}
          >
            {loading ? "Creating..." : "Create task"}
          </button>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="border rounded-lg px-4 py-2"
          >
            Cancel
          </button>
        </div>

      </form>
    </div>
  );
}