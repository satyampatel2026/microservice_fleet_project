import { useRef, useState,useEffect} from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, LockKeyhole } from "lucide-react";
import AuthTabs from "../components/auth/AuthTabs";

import {
  showToast,
  validateField,
  focusFirstError,
} from "../utils/authFeedback";
import { getClientTerms,loginClient, loginWithGoogle } from "../services/clientService";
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
    <main className="relative flex min-h-screen items-center justify-center overflow-x-hidden bg-[#090b12] p-4 text-white sm:p-6">
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-96 w-96 -translate-x-1/2 rounded-full bg-violet-600/20 blur-[110px]" />

      <div className="relative w-full max-w-md">
        <Link to="/" className="mb-4 flex justify-center !no-underline">
          <img
            src="/fleetrova-logo.png"
            alt="FLEETROVA"
            className="h-10 w-auto max-w-[200px] object-contain"
          />
        </Link>

        <section className="rounded-2xl border border-white/10 bg-[#111521]/95 p-5 shadow-2xl backdrop-blur-sm sm:p-7">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <LockKeyhole size={20} />
            </div>
             <AuthTabs />
            <h1 className="text-2xl font-semibold sm:text-3xl">
              Welcome back
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              Sign in to manage your fleet.
            </p>
          </div>

          <GoogleButton
            text="continue_with"
            onCredential={handleGoogleLogin}
            disabled={busy}
          />

         <p className="mt-3 text-center text-xs leading-5 text-gray-400">
  By continuing with Google, you agree to the current{" "}
  <button
    type="button"
    disabled={!terms}
    onClick={() => termsRef.current?.showModal()}
    className="font-medium text-violet-300 hover:text-violet-200 disabled:cursor-not-allowed disabled:opacity-50"
  >
    Terms &amp; Conditions
  </button>
</p>

{termsError && (
  <p role="alert" className="mt-2 text-center text-xs text-red-300">
    {termsError}
  </p>
)}

          {googleError && (
            <p
              role="alert"
              className="mt-3 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2.5 text-xs text-red-300"
            >
              {googleError}
            </p>
          )}

          <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-gray-500">
            <span className="h-px flex-1 bg-white/10" />
            <span>or sign in with email</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <form noValidate onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-medium text-gray-300"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                name="email"
                autoComplete="email"
                value={form.email}
                onChange={(event) =>
                  handleChange("email", event.target.value)
                }
                onBlur={() => checkField("email")}
                placeholder="Enter your email"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? "email-error" : undefined}
                disabled={busy}
                className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 text-sm outline-none transition placeholder:text-gray-600 focus:border-violet-400"
              />
              {fieldErrors.email && (
                <p
                  id="email-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-300"
                >
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
             <div className="mb-1.5 flex items-center justify-between">
  <label
    htmlFor="password"
    className="text-xs font-medium text-gray-300"
  >
    Password
  </label>

  <Link
    to="/forgot-password"
    className="text-xs font-medium text-violet-400 hover:text-violet-300"
  >
    Forgot password?
  </Link>
</div>

              <div className="relative">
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
                  className="h-11 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 pr-11 text-sm outline-none transition placeholder:text-gray-600 focus:border-violet-400"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              {fieldErrors.password && (
                <p
                  id="password-error"
                  role="alert"
                  className="mt-1 text-xs text-rose-300"
                >
                  {fieldErrors.password}
                </p>
              )}
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2.5 text-xs text-red-300"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-4 text-sm font-semibold transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Signing in..." : "Sign In"}
              {!busy && <ArrowRight size={17} />}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-gray-400">
            Don&apos;t have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-violet-400 hover:text-violet-300"
            >
              Create account
            </Link>
          </p>
        </section>

        <p className="mt-3 text-center text-[11px] text-gray-600">
          &copy; {new Date().getFullYear()} FleetRova. All rights reserved.
        </p>
      </div>
      <dialog
  ref={termsRef}
  aria-labelledby="terms-title"
  className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-2xl rounded-2xl border border-white/10 bg-[#111521] p-6 text-white backdrop:bg-black/70"
>
  <div className="flex items-center justify-between gap-4">
    <h2 id="terms-title" className="text-lg font-semibold">
      Terms &amp; Conditions - {terms?.version}
    </h2>

    <button
      type="button"
      onClick={() => termsRef.current?.close()}
      className="rounded-lg border border-white/20 px-3 py-1 text-sm"
    >
      Close
    </button>
  </div>

  <p className="mt-4 max-h-[60vh] overflow-y-auto whitespace-pre-wrap break-words text-sm leading-7 text-gray-300">
    {terms?.content}
  </p>
</dialog>
    </main>
  );
}