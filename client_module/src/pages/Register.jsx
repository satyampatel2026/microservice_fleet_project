import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Phone,
  User,
  UserRound,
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
    <main className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-x-hidden bg-[#090B12] px-4 py-3 text-white sm:px-6 lg:py-3.5">
      <style>{`
        input[aria-invalid="true"] { border-color: #fb7185; }
        input[aria-invalid="true"]:focus { box-shadow: 0 0 0 3px rgba(251,113,133,.12); }
        .client-auth-toast.swal2-popup { border: 1px solid rgba(167,139,250,.22); border-radius: 14px; box-shadow: 0 16px 48px rgba(0,0,0,.3); font-family: inherit; font-size: 13px; }
        .client-auth-toast .swal2-timer-progress-bar { background: #a78bfa; }
        @media (prefers-reduced-motion: reduce) { .client-auth-toast { animation: none !important; } }
      `}</style>

      {/* Subtle Ambient Background Effects */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:24px_24px]" />
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#8B5CF6]/20 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-6 right-1/4 h-64 w-64 rounded-full bg-indigo-500/10 blur-[100px]" />

      <div className="relative z-10 flex w-full max-w-[540px] flex-col items-center">
        {/* 1. WESTMOTIVE logo at the top */}
        <Link
          to="/"
          className="mb-2.5 flex items-center justify-center transition-opacity hover:opacity-90 !no-underline"
        >
          <img
            src="/fleetrova-logo.png"
            alt="WESTMOTIVE"
            className="h-8 w-auto max-w-[185px] object-contain"
          />
        </Link>

        {/* Registration Card */}
        <section className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-[#111521]/95 p-4 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.75)] backdrop-blur-xl sm:px-6 sm:py-4.5">
          {/* Top Subtle Accent Line */}
          <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#8B5CF6]/60 to-transparent" />

          {/* 2. Create your account heading and subtitle */}
          <div className="mb-3.5 flex flex-col items-center text-center sm:flex-row sm:items-center sm:justify-between sm:gap-3 sm:text-left">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#8B5CF6]/25 bg-gradient-to-b from-[#8B5CF6]/20 to-[#8B5CF6]/5 text-violet-300">
                <UserRound size={17} />
              </div>
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
                  Create your account
                </h1>
                <p className="text-xs text-gray-400">
                  Join WESTMOTIVE and manage your fleet service needs.
                </p>
              </div>
            </div>

            <div className="mt-2 sm:mt-0 sm:shrink-0">
              <AuthTabs />
            </div>
          </div>

          <form noValidate onSubmit={handleSubmit} className="space-y-2.5">
            {/* 3. Full Name and Email Address in a two-column grid on desktop */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="name"
                  className="mb-1 block text-xs font-medium text-gray-300"
                >
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                  />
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
                    className={`h-[42px] w-full rounded-xl border bg-white/[0.03] pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                      fieldErrors.name
                        ? "border-rose-500/50 focus:border-rose-400 focus:ring-rose-500/20"
                        : "border-white/10 hover:border-white/20 focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                    }`}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={
                      fieldErrors.name ? "name-error" : undefined
                    }
                    disabled={busy}
                  />
                </div>
                {fieldErrors.name && (
                  <p
                    id="name-error"
                    role="alert"
                    className="mt-1 text-[11px] text-rose-300"
                  >
                    {fieldErrors.name}
                  </p>
                )}
              </div>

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
                    className={`h-[42px] w-full rounded-xl border bg-white/[0.03] pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                      fieldErrors.email
                        ? "border-rose-500/50 focus:border-rose-400 focus:ring-rose-500/20"
                        : "border-white/10 hover:border-white/20 focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                    }`}
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={
                      fieldErrors.email ? "email-error" : undefined
                    }
                    disabled={busy}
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
            </div>

            {/* 4. Mobile Number in full width */}
            <div>
              <label
                htmlFor="mobile"
                className="mb-1 block text-xs font-medium text-gray-300"
              >
                Mobile Number
              </label>
              <div className="relative">
                <Phone
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                />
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
                  className={`h-[42px] w-full rounded-xl border bg-white/[0.03] pl-9 pr-3 text-sm text-white outline-none transition placeholder:text-gray-600 focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                    fieldErrors.mobile
                      ? "border-rose-500/50 focus:border-rose-400 focus:ring-rose-500/20"
                      : "border-white/10 hover:border-white/20 focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                  }`}
                  aria-invalid={Boolean(fieldErrors.mobile)}
                  aria-describedby={
                    fieldErrors.mobile ? "mobile-error" : undefined
                  }
                  disabled={busy}
                />
              </div>
              {fieldErrors.mobile && (
                <p
                  id="mobile-error"
                  role="alert"
                  className="mt-1 text-[11px] text-rose-300"
                >
                  {fieldErrors.mobile}
                </p>
              )}
            </div>

            {/* 5. Password and Confirm Password in a two-column grid on desktop */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-xs font-medium text-gray-300"
                >
                  Password
                </label>
                <div className="relative">
                  <KeyRound
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                  />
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
                    className={`h-[42px] w-full rounded-xl border bg-white/[0.03] pl-9 pr-10 text-sm text-white outline-none transition placeholder:text-gray-600 focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                      fieldErrors.password
                        ? "border-rose-500/50 focus:border-rose-400 focus:ring-rose-500/20"
                        : "border-white/10 hover:border-white/20 focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                    }`}
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={
                      fieldErrors.password ? "password-error" : undefined
                    }
                    disabled={busy}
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

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1 block text-xs font-medium text-gray-300"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <KeyRound
                    size={15}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
                  />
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
                    className={`h-[42px] w-full rounded-xl border bg-white/[0.03] pl-9 pr-10 text-sm text-white outline-none transition placeholder:text-gray-600 focus:bg-white/[0.05] focus:ring-2 disabled:opacity-60 ${
                      fieldErrors.confirmPassword
                        ? "border-rose-500/50 focus:border-rose-400 focus:ring-rose-500/20"
                        : "border-white/10 hover:border-white/20 focus:border-[#8B5CF6] focus:ring-[#8B5CF6]/20"
                    }`}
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
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-400 transition hover:bg-white/5 hover:text-white"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={15} />
                    ) : (
                      <Eye size={15} />
                    )}
                  </button>
                </div>
                {fieldErrors.confirmPassword && (
                  <p
                    id="confirmPassword-error"
                    role="alert"
                    className="mt-1 text-[11px] text-rose-300"
                  >
                    {fieldErrors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {/* 6. Compact password guidance text */}
            <p className="text-[11px] leading-4 text-gray-400">
              Use at least 8 characters. Avoid reusing a password from another
              account.
            </p>

            {/* 7. Terms & Conditions acceptance checkbox */}
            <div className="space-y-1 text-xs">
              <div className="flex items-start gap-2">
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
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-[#8B5CF6]"
                />
                <label htmlFor="termsAccepted" className="leading-4 text-gray-300">
                  I agree to the{" "}
                  <button
                    type="button"
                    disabled={!terms}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      termsRef.current?.showModal();
                    }}
                    className="inline font-medium text-violet-300 underline decoration-violet-400/40 underline-offset-2 transition hover:text-violet-200 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Terms &amp; Conditions
                  </button>
                  .
                </label>
              </div>

              {fieldErrors.termsAccepted && (
                <p
                  id="termsAccepted-error"
                  role="alert"
                  className="text-[11px] text-rose-300"
                >
                  {fieldErrors.termsAccepted}
                </p>
              )}

              {termsError && (
                <p role="alert" className="text-[11px] text-rose-300">
                  {termsError} Refresh this page to retry.
                </p>
              )}
            </div>

            {success && (
              <p
                role="status"
                className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-300"
              >
                {success}{" "}
                <Link to="/login" className="font-semibold underline">
                  Sign in
                </Link>
              </p>
            )}

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-200"
              >
                {error}
              </p>
            )}

            {/* 8. Primary violet Create Account button */}
            <button
              type="submit"
              disabled={busy || !terms || Boolean(success)}
              className="group flex h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-indigo-600 px-5 text-sm font-semibold text-white shadow-lg shadow-[#8B5CF6]/25 transition hover:from-[#7C3AED] hover:to-indigo-500 focus:outline-none focus:ring-2 focus:ring-violet-400/50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>{busy ? "Creating account..." : "Create Account"}</span>
              {!busy && (
                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              )}
            </button>
          </form>

          {/* 9. Subtle OR divider */}
          <div className="my-3 flex items-center gap-3 text-[11px] font-medium uppercase tracking-wider text-gray-500">
            <span className="h-px flex-1 bg-white/10" />
            <span>or</span>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          {/* 10. Continue with Google button (Matching width & fixed dimensions) */}
          <div className="mx-auto flex h-[40px] min-h-[40px] w-full max-w-[382px] items-center justify-center">
            <GoogleButton
              text="signup_with"
              onCredential={handleGoogleSignup}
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

          {/* 11. Already have an account? Sign In link */}
          <p className="mt-3 border-t border-white/10 pt-3 text-center text-xs text-gray-400 sm:text-sm">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-semibold text-violet-400 transition hover:text-violet-300"
            >
              Sign In
            </Link>
          </p>
        </section>

        {/* 12. Copyright text */}
        <p className="mt-2 text-center text-[11px] text-gray-500">
          &copy; {new Date().getFullYear()} WESTMOTIVE. All rights reserved.
        </p>
      </div>

      {/* Terms & Conditions Modal */}
      <dialog
        ref={termsRef}
        aria-labelledby="terms-title"
        className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-2xl rounded-2xl border border-white/10 bg-[#111521] p-0 text-white shadow-2xl backdrop:bg-black/75 backdrop:backdrop-blur-sm"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2
            id="terms-title"
            className="text-base font-semibold text-white sm:text-lg"
          >
            Terms &amp; Conditions{" "}
            {terms?.version && (
              <span className="ml-1.5 rounded-md bg-[#8B5CF6]/15 px-2 py-0.5 text-xs font-medium text-violet-300">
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