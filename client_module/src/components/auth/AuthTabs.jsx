import { Link, useLocation } from "react-router-dom";

export default function AuthTabs() {
  const { pathname } = useLocation();
  const isRegisterPage = pathname === "/register";

  const tabClass = (active) =>
    `flex h-10 items-center justify-center rounded-lg text-sm font-medium transition ${
      active
        ? "bg-violet-500 text-white shadow-sm"
        : "text-gray-400 hover:text-white"
    }`;

  return (
    <div
      className="mb-5 grid grid-cols-2 gap-1 rounded-xl border border-white/10 bg-white/[0.03] p-1"
      aria-label="Account access"
    >
      <Link
        to="/login"
        aria-current={!isRegisterPage ? "page" : undefined}
        className={tabClass(!isRegisterPage)}
      >
        Sign In
      </Link>

      <Link
        to="/register"
        aria-current={isRegisterPage ? "page" : undefined}
        className={tabClass(isRegisterPage)}
      >
        Create Account
      </Link>
    </div>
  );
}