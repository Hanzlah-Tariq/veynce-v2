import { Link } from "@tanstack/react-router";

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <Link to="/" className="flex min-h-11 items-center gap-3 rounded-lg">
        <svg
          width="32"
          height="32"
          viewBox="0 0 32 32"
          fill="none"
          aria-hidden="true"
          className="rounded-lg bg-brand text-on-brand"
        >
          <path
            d="M8.5 10.5 14.5 23 24 8.5"
            stroke="currentColor"
            strokeWidth="3.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="font-bold text-[18px] tracking-[-0.01em]">Veynce</span>
      </Link>
      <span className="small border-border border-l pl-3 text-text-secondary max-sm:hidden">
        Tenancy checker
      </span>
    </div>
  );
}
