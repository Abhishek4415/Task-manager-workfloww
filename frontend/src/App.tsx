import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";

import { supabase } from "./lib/supabase";
import { fetchProfile, getError } from "./lib/api";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import type { User } from "./types";

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_event, session) => {
        setSession(session);
        setLoading(false);
      });

    return () => subscription.unsubscribe();
  }, []);

  const userId = session?.user.id;

  useEffect(() => {
    let active = true;

    setUser(null);
    setError("");

    if (userId) {
      fetchProfile()
        .then(profile => {
          if (!profile) {
            throw new Error("User profile not configured");
          }

          if (active) setUser(profile);
        })
        .catch(error => {
          if (active) setError(getError(error));
        });
    }

    return () => {
      active = false;
    };
  }, [userId]);

  const logout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) throw error;

    setUser(null);
    setError("");
  };

  if (loading) {
    return <p className="text-center mt-20">Loading...</p>;
  }

  if (!session) return <Login />;

  if (error) {
    return (
      <div className="card max-w-md mx-auto mt-20 space-y-4">
        <p className="text-red-600">{error}</p>

        <button className="btn"
          onClick={() => window.location.reload()}>
          Retry
        </button>

        <button className="ml-3"
          onClick={() => logout().catch(e => setError(getError(e)))}>
          Logout
        </button>
      </div>
    );
  }

  if (!user || user.id !== userId) {
    return <p className="text-center mt-20">Loading profile...</p>;
  }

  return (
    <Dashboard
      key={user.id}
      user={user}
      logout={logout}
    />
  );
}