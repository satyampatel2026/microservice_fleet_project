import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Eye, EyeOff, UserRound } from "lucide-react";
import AuthTabs from "../components/auth/AuthTabs";

import {
  showToast,
  validateField,
  focusFirstError,
} from "../utils/authFeedback";
import {
  getClientTerms,
  registerClient,
  signupWithGoogle,
} from "../services/clientService";
import GoogleButton from "../components/auth/GoogleButton";

const initialForm = {
  name: "",
  email: "",
  mobile: "",
  password: "",
  confirmPassword: "",
};

export default function Register() {
  const navigate = useNavigate();
  const lock = useRef(false);
  const termsRef = useRef(null);

  const [terms, setTerms] = useState(null);
  const [termsError, setTermsError] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [googleError, setGoogleError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getClientTerms()
      .then((result) => {
        if (!result.data?.content || !result.data?.version) {
          throw new Error("Terms are unavailable.");
        }

        if (!cancelled) {
          setTerms(result.data);
        }
      })
      .catch((loadError) => {
        if (!cancelled) {
          setTermsError(loadError.message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function checkField(field) {
    setFieldErrors((previous) => ({
      ...previous,
      [field]: validateField(field, form[field], form.password),
    }));
  }

  function handleChange(event) {
    const { name } = event.target;
    const value =
      name === "mobile"
        ? event.target.value.replace(/[^0-9]/g, "").slice(0, 10)
        : event.target.value;

    const nextForm = { ...form, [name]: value };
    setForm(nextForm);
    setError("");

    setFieldErrors((previous) => {
      const nextErrors = { ...previous };

      if (previous[name]) {
        nextErrors[name] = validateField(name, value, nextForm.password);
      }

      if (name === "password" && nextForm.confirmPassword) {
        nextErrors.confirmPassword = validateField(
          "confirmPassword",
          nextForm.confirmPassword,
          value
        );
      }

      return nextErrors;
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (lock.current || success) return;

    const errors = {
      name: validateField("name", form.name),
      email: validateField("email", form.email),
      mobile: validateField("mobile", form.mobile),
      password: validateField("password", form.password),
      confirmPassword: validateField(
        "confirmPassword",
        form.confirmPassword,
        form.password
      ),
      termsAccepted: termsAccepted
        ? ""
        : "Please accept the Terms & Conditions.",
    };

    setFieldErrors(errors);

    if (focusFirstError(errors)) return;

    if (!terms) {
      setError("Terms are unavailable. Refresh this page to retry.");
      return;
    }

    lock.current = true;
    setBusy(true);
    setError("");

    try {
      await registerClient({
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        mobile: form.mobile,
        password: form.password,
        termsAccepted,
        termsVersion: terms.version,
      });

      setForm(initialForm);
      setFieldErrors({});
      showToast("success", "Account created. You can now sign in.");
      setSuccess("Account created successfully. Please sign in.");
    } catch (submitError) {
      setError(submitError.message);
      showToast("error", submitError.message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  async function handleGoogleSignup(credential) {
    if (lock.current || busy) return;

    lock.current = true;
    setBusy(true);
    setGoogleError("");

    try {
      await signupWithGoogle(credential);
      showToast("success", "Google sign-in successful.");
      navigate("/client/dashboard", { replace: true });
    } catch (signupError) {
      setGoogleError(signupError.message);
      showToast("error", signupError.message);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center overflow-x-hidden bg-[#090b12] px-4 py-6 text-white sm:px-6 lg:py-5">
      <style>{`
        input[aria-invalid="true"] { border-color: #fb7185; }
        input[aria-invalid="true"]:focus { box-shadow: 0 0 0 3px rgba(251,113,133,.12); }
        .client-auth-toast.swal2-popup { border: 1px solid rgba(167,139,250,.22); border-radius: 14px; box-shadow: 0 16px 48px rgba(0,0,0,.3); font-family: inherit; font-size: 13px; }
        .client-auth-toast .swal2-timer-progress-bar { background: #a78bfa; }
        @media (prefers-reduced-motion: reduce) { .client-auth-toast { animation: none !important; } }
      `}</style>

      <div className="pointer-events-none absolute left-1/2 top-1/4 h-[380px] w-[380px] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[120px]" />

      <div className="relative flex w-full max-w-xl flex-col items-center">
        <Link
          to="/"
          className="mb-3 flex items-center justify-center !no-underline"
        >
          <img
            src="/fleetrova-logo.png"
            alt="FLEETROVA"
            className="h-10 w-auto max-w-[200px] object-contain sm:h-11"
          />
        </Link>

        <div className="w-full rounded-2xl border border-white/10 bg-[#111521]/95 p-5 shadow-2xl backdrop-blur-sm sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-300">
              <UserRound size={20} />
            </div>
            <div>
              <AuthTabs />
              <h1 className="text-xl font-semibold leading-tight sm:text-2xl">
                Create your account
              </h1>
              <p className="mt-0.5 text-xs text-gray-400 sm:text-sm">
                Join FleetRova and manage your fleet service needs.
              </p>
            </div>
          </div>

          <div className="mb-3.5">
            <GoogleButton
              text="signup_with"
              onCredential={handleGoogleSignup}
              disabled={busy}
            />

            {termsError && (
              <p role="alert" className="mt-1.5 text-center text-xs text-red-300">
                {termsError}
              </p>
            )}

            {googleError && (
              <p
                role="alert"
                className="mt-2 rounded-lg border border-red-400/20 bg-red-500/10 px-3 py-2 text-xs text-red-300"
              >
                {googleError}
              </p>
            )}
          </div>

          <div className="my-3.5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-gray-500">
            <span className="h-px flex-1 bg-white/10" />
            <span>or sign up with email</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <form noValidate onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="mb-1 block text-xs font-medium text-gray-300">
                  Full Name
                </label>
                <input
                  maxLength={100}
                  id="name"
                  type="text"
                  name="name"
                  required
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  onBlur={() => checkField("name")}
                  placeholder="Enter your full name"
                  className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 text-sm outline-none transition placeholder:text-gray-600 focus:border-violet-400"
                  aria-invalid={Boolean(fieldErrors.name)}
                  aria-describedby={fieldErrors.name ? "name-error" : undefined}
                  disabled={busy}
                />
                {fieldErrors.name && (
                  <p id="name-error" role="alert" className="mt-1 text-xs text-rose-300">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="mb-1 block text-xs font-medium text-gray-300">
                  Email Address
                </label>
                <input
                  maxLength={100}
                  id="email"
                  type="email"
                  name="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  onBlur={() => checkField("email")}
                  placeholder="Enter your email"
                  className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 text-sm outline-none transition placeholder:text-gray-600 focus:border-violet-400"
                  aria-invalid={Boolean(fieldErrors.email)}
                  aria-describedby={fieldErrors.email ? "email-error" : undefined}
                  disabled={busy}
                />
                {fieldErrors.email && (
                  <p id="email-error" role="alert" className="mt-1 text-xs text-rose-300">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="mobile" className="mb-1 block text-xs font-medium text-gray-300">
                Mobile Number
              </label>
              <input
                id="mobile"
                type="tel"
                name="mobile"
                required
                autoComplete="tel"
                inputMode="numeric"
                maxLength={10}
                pattern="[6-9][0-9]{9}"
                value={form.mobile}
                onChange={handleChange}
                onBlur={() => checkField("mobile")}
                placeholder="Enter 10-digit mobile number"
                className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 text-sm outline-none transition placeholder:text-gray-600 focus:border-violet-400"
                aria-invalid={Boolean(fieldErrors.mobile)}
                aria-describedby={fieldErrors.mobile ? "mobile-error" : undefined}
                disabled={busy}
              />
              {fieldErrors.mobile && (
                <p id="mobile-error" role="alert" className="mt-1 text-xs text-rose-300">
                  {fieldErrors.mobile}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="password" className="mb-1 block text-xs font-medium text-gray-300">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange}
                    onBlur={() => checkField("password")}
                    placeholder="Create a password"
                    className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 pr-10 text-sm outline-none transition placeholder:text-gray-600 focus:border-violet-400"
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? "password-error" : undefined}
                    disabled={busy}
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
                  <p id="password-error" role="alert" className="mt-1 text-xs text-rose-300">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1 block text-xs font-medium text-gray-300"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    required
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    onBlur={() => checkField("confirmPassword")}
                    placeholder="Confirm password"
                    className="h-10 w-full rounded-xl border border-white/10 bg-white/5 px-3.5 pr-10 text-sm outline-none transition placeholder:text-gray-600 focus:border-violet-400"
                    aria-invalid={Boolean(fieldErrors.confirmPassword)}
                    aria-describedby={
                      fieldErrors.confirmPassword
                        ? "confirmPassword-error"
                        : undefined
                    }
                    disabled={busy}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((value) => !value)}
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white"
                  >
                    {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p
                    id="confirmPassword-error"
                    role="alert"
                    className="mt-1 text-xs text-rose-300"
                  >
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            <p className="text-[11px] leading-4 text-gray-400">
              Use at least 8 characters. Avoid reusing a password from another account.
            </p>

            <div className="space-y-1.5 pt-0.5 text-xs sm:text-sm">
              <div className="flex items-start gap-2.5">
                <input
                  id="termsAccepted"
                  type="checkbox"
                  checked={termsAccepted}
                  disabled={!terms || busy || Boolean(success)}
                  onChange={(event) => {
                    setTermsAccepted(event.target.checked);
                    setFieldErrors((previous) => ({
                      ...previous,
                      termsAccepted: event.target.checked
                        ? ""
                        : "Please accept the Terms & Conditions.",
                    }));
                  }}
                  aria-invalid={Boolean(fieldErrors.termsAccepted)}
                  aria-describedby={
                    fieldErrors.termsAccepted
                      ? "termsAccepted-error"
                      : undefined
                  }
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-violet-500"
                />
                <label htmlFor="termsAccepted" className="text-gray-300">
                  I agree to the{" "}
                  <button
                    type="button"
                    disabled={!terms}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      termsRef.current?.showModal();
                    }}
                    className="inline font-medium text-violet-400 hover:text-indigo-300 hover:underline focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Terms &amp; Conditions
                  </button>
                  .
                </label>
              </div>

              {fieldErrors.termsAccepted && (
                <p id="termsAccepted-error" role="alert" className="text-xs text-rose-300">
                  {fieldErrors.termsAccepted}
                </p>
              )}

              {termsError && (
                <p role="alert" className="text-xs text-red-300">
                  {termsError} Refresh this page to retry.
                </p>
              )}
            </div>

            {success && (
              <p
                role="status"
                className="rounded-xl bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300 sm:text-sm"
              >
                {success}{" "}
                <Link to="/login" className="underline">
                  Sign in
                </Link>
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-red-400/20 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300 sm:text-sm"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || !terms || Boolean(success)}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 text-sm font-semibold transition hover:bg-violet-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? "Creating account..." : "Create Account"}
              <ArrowRight size={17} />
            </button>
          </form>

          <p className="mt-4 text-center text-xs text-gray-400 sm:text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-violet-400 hover:text-violet-300"
            >
              Sign In
            </Link>
          </p>
        </div>

        <p className="mt-3 text-center text-[11px] text-gray-500">
          c {new Date().getFullYear()} FleetRova. All rights reserved.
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