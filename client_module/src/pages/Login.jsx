import { useRef, useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  KeyRound,
  X,
} from "lucide-react";
import AuthTabs from "../components/auth/AuthTabs";

import {
  showToast,
  validateField,
  focusFirstError,
} from "../utils/authFeedback";
import {
  getClientTerms,
  loginClient,
  loginWithGoogle,
} from "../services/clientService";
import GoogleButton from "../components/auth/GoogleButton";

export default function Login() {
  const navigate = useNavigate();
  const lock = useRef(false);

  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [googleError, setGoogleError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [terms, setTerms] = useState(null);
  const [termsError, setTermsError] = useState("");
  const termsRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    getClientTerms()
      .then((result) => {
        if (!result.data?.content || !result.data?.version) {
          throw new Error("Terms are unavailable.");
        }

        if (!cancelled) setTerms(result.data);
      })
      .catch((loadError) => {
        if (!cancelled) setTermsError(loadError.message);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function checkField(field) {
    const rule = field === "password" ? "loginPassword" : field;

    setFieldErrors((previous) => ({
      ...previous,
      [field]: validateField(rule, form[field]),
    }));
  }

  function handleChange(field, value) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setError("");

    if (fieldErrors[field]) {
      const rule = field === "password" ? "loginPassword" : field;

      setFieldErrors((previous) => ({
        ...previous,
        [field]: validateField(rule, value),
      }));
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (lock.current) return;

    const errors = {
      email: validateField("email", form.email),
      password: validateField("loginPassword", form.password),
    };

    setFieldErrors(errors);

    if (focusFirstError(errors)) return;

    lock.current = true;
    setBusy(true);
    setError("");

    try {
      await loginClient({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      showToast("success", "Welcome back. You are signed in.");
      navigate("/client/dashboard", { replace: true });
    } catch (loginError) {
      setError(loginError.message);
      showToast("error", loginError.message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function handleGoogleLogin(credential) {
    if (lock.current) return;

    lock.current = true;
    setBusy(true);
    setGoogleError("");

    try {
      await loginWithGoogle(credential);
      showToast("success", "Welcome back. You are signed in.");
      navigate("/client/dashboard", { replace: true });
    } catch (loginError) {
      setGoogleError(loginError.message);
      showToast("error", loginError.message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[#07090f] px-4 py-3 text-white sm:px-6">
      {/* Subtle Ambient Background Effects */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-6 right-1/4 h-64 w-64 rounded-full bg-indigo-500/10 blur-[100px]" />

      <div className="relative z-10 w-full max-w-[430px]">
        {/* Brand Logo */}
        <Link
          to="/"
          className="mb-3 flex justify-center transition-opacity hover:opacity-90 !no-underline"
        >
          <img
            src="/fleetrova-logo.png"
            alt="WESTMOTIVE"
            className="h-8 w-auto max-w-[180px] object-contain"
          />
        </Link>

        {/* Main Card */}
        <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0f131f]/95 p-5 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:px-6 sm:py-5">
          {/* Top Subtle Accent Line */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-violet-500/50 to-transparent" />

          {/* 1. Welcome back heading and subtitle */}
          <div className="mb-4 text-center">
            <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-xl border border-violet-400/20 bg-gradient-to-b from-violet-500/20 to-violet-500/5 text-violet-300">
              <LockKeyhole size={17} />
            </div>

            <div className="mb-2.5 flex justify-center">
              <AuthTabs />
            </div>

            <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
              Welcome back
            </h1>
            <p className="mt-0.5 text-xs text-gray-400 sm:text-sm">
              Sign in to manage your fleet.
            </p>
          </div>

          {/* Primary Manual Email/Password Login Form */}
          <form noValidate onSubmit={handleSubmit} className="space-y-3">
            {/* 2. Email Address input field */}
            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-xs font-medium text-gray-300"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  id="email"
                  type="email"
                  name="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(event) => handleChange("email", event.target.value)}
                  onBlur={() => checkField("email")}
                  placeholder="Enter your email"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={
                    fieldErrors.email ? "email-error" : undefined
                  }
                  disabled={busy}
                  className={`h-10 w-full rounded-xl border bg-white/[0.03] pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                    fieldErrors.email
                      ? "border-rose-500/50 focus:border-rose-400 focus:ring-rose-500/20"
                      : "border-white/10 hover:border-white/20 focus:border-violet-400 focus:ring-violet-500/20"
                  }`}
                />
              </div>
              {fieldErrors.email && (
                <p
                  id="email-error"
                  role="alert"
                  className="mt-1 text-[11px] text-rose-300"
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>

            {/* 3. Password input field with Forgot Password link */}
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-xs font-medium text-gray-300"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-violet-400 transition hover:text-violet-300"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative">
                <KeyRound
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(event) =>
                    handleChange("password", event.target.value)
                  }
                  onBlur={() => checkField("password")}
                  placeholder="Enter your password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? "password-error" : undefined
                  }
                  disabled={busy}
                  className={`h-10 w-full rounded-xl border bg-white/[0.03] pl-9 pr-10 text-sm text-white outline-none transition placeholder:text-gray-600 focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                    fieldErrors.password
                      ? "border-rose-500/50 focus:border-rose-400 focus:ring-rose-500/20"
                      : "border-white/10 hover:border-white/20 focus:border-violet-400 focus:ring-violet-500/20"
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 transition hover:bg-white/5 hover:text-white"
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>

              {fieldErrors.password && (
                <p
                  id="password-error"
                  role="alert"
                  className="mt-1 text-[11px] text-rose-300"
                >
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
              >
                {error}
              </p>
            )}

            {/* 4. Primary Sign In button */}
            <button
              type="submit"
              disabled={busy}
              className="group flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:from-violet-500 hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-violet-400/50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{busy ? "Signing in..." : "Sign In"}</span>
              {!busy && (
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              )}
            </button>
          </form>

          {/* 5. Subtle OR divider */}
          <div className="my-3.5 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-gray-500">
            <span className="h-px flex-1 bg-white/10" />
            <span>or</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          {/* 6. Continue with Google button (Fixed dimensions, centered) */}
          <div className="mx-auto flex h-[40px] min-h-[40px] w-full max-w-[382px] items-center justify-center">
            <GoogleButton
              text="continue_with"
              onCredential={handleGoogleLogin}
              disabled={busy}
            />
          </div>

          {googleError && (
            <p
              role="alert"
              className="mt-2 rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-2 text-xs text-rose-200"
            >
              {googleError}
            </p>
          )}

          {/* 7. Terms & Conditions text directly below the Google button */}
          <p className="mt-2.5 text-center text-[11px] leading-4 text-gray-400">
            By continuing with Google, you agree to the current{" "}
            <button
              type="button"
              disabled={!terms}
              onClick={() => termsRef.current?.showModal()}
              className="font-medium text-violet-300 underline decoration-violet-400/40 underline-offset-2 transition hover:text-violet-200 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Terms &amp; Conditions
            </button>
          </p>

          {termsError && (
            <p
              role="alert"
              className="mt-1.5 text-center text-[11px] text-rose-300"
            >
              {termsError}
            </p>
          )}

          {/* 8. Don't have an account? Create account link */}
          <p className="mt-3.5 border-t border-white/10 pt-3.5 text-center text-xs text-gray-400 sm:text-sm">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-violet-400 transition hover:text-violet-300"
            >
              Create account
            </Link>
          </p>
        </section>

        {/* Copyright */}
        <p className="mt-2.5 text-center text-[11px] text-gray-600">
          &copy; {new Date().getFullYear()} WESTMOTIVE. All rights reserved.
        </p>
      </div>

      {/* Terms & Conditions Modal */}
      <dialog
        ref={termsRef}
        aria-labelledby="terms-title"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-2xl rounded-2xl border border-white/10 bg-[#0f131f] p-0 text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2
            id="terms-title"
            className="text-base font-semibold text-white sm:text-lg"
          >
            Terms &amp; Conditions{" "}
            {terms?.version && (
              <span className="ml-1.5 rounded-md bg-violet-500/15 px-2 py-0.5 text-xs font-medium text-violet-300">
                v{terms.version}
              </span>
            )}
          </h2>

          <button
            type="button"
            onClick={() => termsRef.current?.close()}
            aria-label="Close terms modal"
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-gray-300 transition hover:bg-white/10 hover:text-white"
          >
            <X size={14} />
            Close
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto px-6 py-5">
          <p className="whitespace-pre-wrap break-words text-sm leading-7 text-gray-300">
            {terms?.content}
          </p>
        </div>
      </dialog>
    </main>
  );
}