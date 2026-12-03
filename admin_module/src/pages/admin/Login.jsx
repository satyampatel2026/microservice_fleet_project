import { useState } from "react";
import { API_BASE_URL } from "../../config/api";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2500,
  timerProgressBar: true,
});

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      Toast.fire({
        icon: "warning",
        title: "Email and password are required",
      });
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        Toast.fire({
          icon: "error",
          title: data.message || "Invalid email or password",
        });
        return;
      }

      await Toast.fire({
        icon: "success",
        title: data.message || "Login successful",
        timer: 1200,
      });

      navigate("/admin/dashboard", { replace: true });
    } catch (error) {
      console.error("Login Error:", error);

      Toast.fire({
        icon: "error",
        title: "Unable to connect to server",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-dvh w-full items-center justify-center bg-[#090b12] px-4 py-4 text-white sm:px-6 lg:py-5">
      {/* Subtle ambient glow */}
      <div className="pointer-events-none fixed -left-32 -top-32 h-[380px] w-[380px] rounded-full bg-violet-600/15 blur-[120px]" />
      <div className="pointer-events-none fixed -bottom-36 -right-24 h-[420px] w-[420px] rounded-full bg-indigo-600/15 blur-[130px]" />

      <div className="relative z-10 grid w-full max-w-4xl rounded-3xl border border-white/10 bg-[#111521]/95 shadow-2xl shadow-black/40 backdrop-blur-md lg:grid-cols-12">
        {/* Left branding panel */}
        <div className="relative hidden flex-col justify-between rounded-l-3xl bg-gradient-to-br from-[#1b1640] via-[#15132c] to-[#0d1020] p-7 lg:col-span-6 lg:flex xl:p-8">
          <div className="pointer-events-none absolute right-[-80px] top-20 h-64 w-64 rounded-full bg-violet-500/20 blur-[90px]" />

          <div className="relative z-10">
            <img
              src="/fleetrova-logo.png"
              alt="WESTMOTIVE"
              className="h-12 max-w-[200px] object-contain object-left"
            />

            <div className="mt-7">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1 text-[11px] font-semibold tracking-wide text-violet-200">
                <ShieldCheck size={14} />
                ADMIN PORTAL
              </span>

              <h1 className="mt-4 text-2xl font-bold leading-snug tracking-tight xl:text-3xl">
                Welcome to your
                <span className="mt-1 block bg-gradient-to-r from-violet-300 via-purple-300 to-cyan-300 bg-clip-text text-transparent">
                  command center.
                </span>
              </h1>

              <p className="mt-3 max-w-xs text-xs leading-6 text-slate-400 xl:text-sm">
                Manage your fleet operations, partners, services, and
                administrative workflows from one workspace.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-6 space-y-2.5">
            <div className="flex items-center gap-2.5 text-xs text-slate-300 xl:text-sm">
              <CheckCircle2 size={16} className="shrink-0 text-violet-300" />
              <span>Centralized administration</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-slate-300 xl:text-sm">
              <CheckCircle2 size={16} className="shrink-0 text-violet-300" />
              <span>Partner and service management</span>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-slate-300 xl:text-sm">
              <CheckCircle2 size={16} className="shrink-0 text-violet-300" />
              <span>Streamlined operations</span>
            </div>

            <div className="border-t border-white/10 pt-3.5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-violet-300">
                MOVE · MAINTAIN · MANAGE
              </p>
            </div>
          </div>
        </div>

        {/* Right login form */}
        <div className="flex flex-col justify-center px-6 py-6 sm:px-9 lg:col-span-6 lg:px-8 lg:py-7">
          {/* Mobile logo */}
          <div className="mb-4 lg:hidden">
            <img
              src="/fleetrova-logo.png"
              alt="WESTMOTIVE"
              className="h-11 max-w-[190px] object-contain object-left"
            />
          </div>

          <div className="mb-5">
            <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/20 bg-violet-500/10">
              <img
                src="/fleetrova-icon.png"
                alt=""
                className="h-7 w-7 object-contain"
              />
            </div>

            <h2 className="text-2xl font-bold tracking-tight">Admin Sign In</h2>

            <p className="mt-1 text-xs leading-5 text-slate-400 sm:text-sm">
              Welcome back! Enter your credentials to access your admin
              dashboard.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-medium text-slate-200 sm:text-sm"
              >
                Email Address
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  autoComplete="email"
                  disabled={loading}
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/15 disabled:opacity-60"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-medium text-slate-200 sm:text-sm"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={17}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  disabled={loading}
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] pl-10 pr-11 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-violet-400 focus:ring-2 focus:ring-violet-500/15 disabled:opacity-60"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 transition hover:text-violet-300"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            {/* Sign in */}
            <button
              type="submit"
              disabled={loading}
              className="group flex h-11 w-full items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-violet-900/25 transition hover:from-violet-500 hover:to-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In to Dashboard
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </>
              )}
            </button>
          </form>

          <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-2.5">
            <div className="flex items-start gap-2.5">
              <ShieldCheck
                size={16}
                className="mt-0.5 shrink-0 text-violet-300"
              />
              <p className="text-xs leading-5 text-slate-400">
                Restricted access. This portal is intended for authorized
                WESTMOTIVE administrators only.
              </p>
            </div>
          </div>

          <p className="mt-4 text-center text-[11px] text-slate-500">
            © {new Date().getFullYear()} WESTMOTIVE. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}