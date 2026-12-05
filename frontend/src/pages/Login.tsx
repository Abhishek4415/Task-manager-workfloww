import { useState, type FormEvent } from "react";
import { Layers } from "lucide-react";
import { supabase } from "../lib/supabase";
import { getError } from "../lib/api";

export default function Login() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    setLoading(true);
    setError("");

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });

      if (error) throw error;

    } catch (error) {
      setError(getError(error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">

      <div className="card w-full max-w-md !p-8">

        <div className="flex items-center gap-3 mb-8">
          <div className="bg-indigo-600 text-white p-3 rounded-xl">
            <Layers size={24} />
          </div>

          <h1 className="text-xl font-bold">Workflow.ai</h1>
        </div>

        <h2 className="text-2xl font-semibold">
          Welcome back
        </h2>

        <p className="text-slate-500 mt-2 mb-6">
          Sign in to your company workspace.
        </p>

        <form onSubmit={login} className="space-y-4">

          <div className="space-y-1">
            <label htmlFor="email">Email address</label>

            <input
              id="email"
              name="email"
              type="email"
              placeholder="you@company.com"
              autoComplete="email"
              required
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="password">Password</label>

            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />
          </div>

          {error && (
            <p role="alert"
              className="text-red-600 bg-red-50 p-3 rounded-lg text-sm">
              {error}
            </p>
          )}

          <button disabled={loading} className="btn w-full">
            {loading ? "Signing in..." : "Sign in"}
          </button>

        </form>
      </div>
    </div>
  );
}