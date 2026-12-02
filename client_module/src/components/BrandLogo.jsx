import { useId } from "react";
import { Link } from "react-router-dom";

const SIZE_CONFIG = {
  sm: {
    wrapper: "gap-2.5",
    icon: "h-8 w-8",
    title: "text-[15px]",
    tagline: "text-[8.5px] tracking-[0.2em]",
  },
  md: {
    wrapper: "gap-3",
    icon: "h-10 w-10",
    title: "text-lg",
    tagline: "text-[9.5px] tracking-[0.22em]",
  },
  lg: {
    wrapper: "gap-3.5",
    icon: "h-12 w-12",
    title: "text-[22px]",
    tagline: "text-[10.5px] tracking-[0.24em]",
  },
};

export default function BrandLogo({
  to = "/",
  size = "md",
  showTagline = false,
  variant = "auto", // "auto" | "light" | "dark"
  asLink = true,
  className = "",
}) {
  const uid = useId();
  const primaryGradId = `wm-primary-${uid}`;
  const accentGradId = `wm-accent-${uid}`;
  const glowFilterId = `wm-glow-${uid}`;

  const currentSize = SIZE_CONFIG[size] || SIZE_CONFIG.md;

  const textTheme =
    variant === "dark"
      ? "text-white"
      : variant === "light"
      ? "text-slate-900"
      : "text-slate-900 dark:text-white";

  const taglineTheme =
    variant === "dark"
      ? "text-slate-400"
      : variant === "light"
      ? "text-slate-500"
      : "text-slate-500 dark:text-slate-400";

  const content = (
    <>
      {/* Brand Emblem */}
      <div className="relative flex items-center justify-center">
        {/* Ambient Hover Glow */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-tr from-violet-600/30 to-cyan-400/30 opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-100"
        />

        <svg
          viewBox="0 0 48 48"
          aria-hidden="true"
          className={`${currentSize.icon} relative shrink-0 transition-transform duration-300 ease-out group-hover:scale-[1.04]`}
          fill="none"
        >
          <defs>
            <linearGradient
              id={primaryGradId}
              x1="4"
              y1="8"
              x2="44"
              y2="40"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#9333EA" />
              <stop offset="50%" stopColor="#7C3AED" />
              <stop offset="100%" stopColor="#06B6D4" />
            </linearGradient>

            <linearGradient
              id={accentGradId}
              x1="24"
              y1="14"
              x2="44"
              y2="38"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>

            <filter
              id={glowFilterId}
              x="-10%"
              y="-10%"
              width="120%"
              height="120%"
            >
              <feDropShadow
                dx="0"
                dy="2"
                stdDeviation="2"
                floodColor="#7C3AED"
                floodOpacity="0.25"
              />
            </filter>
          </defs>

          {/* Subtle Squircle Container for Visual Anchor */}
          <rect
            x="2"
            y="2"
            width="44"
            height="44"
            rx="12"
            className="fill-slate-950/[0.03] stroke-slate-900/10 dark:fill-white/[0.04] dark:stroke-white/10"
            strokeWidth="1"
          />

          {/* Left & Center Dynamic Wing of 'W' */}
          <path
            d="M9.5 13.5L16.8 35.5L24 20.5"
            stroke={`url(#${primaryGradId})`}
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            filter={`url(#${glowFilterId})`}
          />

          {/* Right Forward-Thrust Wing of 'W' */}
          <path
            d="M24 20.5L31.2 35.5L38.5 13.5"
            stroke={`url(#${accentGradId})`}
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Precision Motion Apex Node */}
          <circle
            cx="24"
            cy="13"
            r="2.1"
            className="fill-violet-500 transition-transform duration-300 group-hover:-translate-y-0.5 dark:fill-cyan-400"
          />
        </svg>
      </div>

      {/* Wordmark & Tagline */}
      <span className="flex flex-col leading-none">
        <span
          className={`${currentSize.title} flex items-center whitespace-nowrap font-extrabold uppercase tracking-[0.07em] ${textTheme}`}
        >
          <span>West</span>
          <span className="bg-gradient-to-r from-violet-600 via-indigo-500 to-cyan-500 bg-clip-text text-transparent dark:from-violet-400 dark:via-indigo-400 dark:to-cyan-400">
            Motive
          </span>
        </span>

        {showTagline && (
          <span
            className={`mt-1.5 flex items-center gap-1.5 font-semibold uppercase ${currentSize.tagline} ${taglineTheme}`}
          >
            <span>Move</span>
            <span className="h-1 w-1 rounded-full bg-violet-500/70 dark:bg-cyan-400/70" />
            <span>Maintain</span>
            <span className="h-1 w-1 rounded-full bg-cyan-500/70 dark:bg-violet-400/70" />
            <span>Manage</span>
          </span>
        )}
      </span>
    </>
  );

  const baseClasses = `group inline-flex select-none items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/70 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-950 ${currentSize.wrapper} ${className}`;

  if (!asLink) {
  return (
    <div
      role="img"
      aria-label="WestMotive"
      className={baseClasses}
    >
      {content}
    </div>
  );
}

  return (
    <Link to={to} aria-label="WestMotive home" className={baseClasses}>
      {content}
    </Link>
  );
}