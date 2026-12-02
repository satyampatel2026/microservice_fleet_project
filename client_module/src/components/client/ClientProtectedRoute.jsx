import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { checkClientAuth } from "../../services/clientService";

export default function ClientProtectedRoute() {
  const [loading, setLoading] = useState(true);
  const [loggedIn, setLoggedIn] = useState(false);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function checkLogin() {
      setLoading(true);
      setError("");

      try {
        await checkClientAuth();
        if (!cancelled) setLoggedIn(true);
      } catch (err) {
        if (cancelled) return;

        if (err.status === 401 || err.status === 403) {
          setLoggedIn(false);
        } else {
          setError(err.message || "Unable to check your login.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    checkLogin();

    return () => {
      cancelled = true;
    };
  }, [retry]);

  if (loading) {
    return (
      <main
        role="status"
        className="flex min-h-screen items-center justify-center bg-[#090b12] text-sm text-white"
      >
        Checking login...
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#090b12] p-6 text-white">
        <p role="alert">{error}</p>
        <button
          type="button"
          onClick={() => setRetry((value) => value + 1)}
          className="rounded-lg bg-violet-500 px-4 py-2 font-semibold"
        >
          Retry
        </button>
      </main>
    );
  }

  if (!loggedIn) return <Navigate to="/login" replace />;

  return <Outlet />;
}