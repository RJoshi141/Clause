import Link from "next/link";
import type { ReactNode } from "react";

export function Mark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-1.5 font-bold tracking-tight ${className}`}>
      <span aria-hidden className="font-serif text-pen">§</span>
      Clause
    </span>
  );
}

export function Header({ children }: { children?: ReactNode }) {
  return (
    <header className="no-print mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
      {/* A plain link (not client navigation) so it reloads to a fresh start, under the Pages base path too. */}
      <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/`} className="text-xl" aria-label="Clause home">
        <Mark />
      </a>
      <div className="flex items-center gap-2">{children}</div>
    </header>
  );
}

export function Button({
  children,
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "quiet" }) {
  const styles =
    variant === "primary"
      ? "bg-pen text-white hover:bg-[#2339a8] disabled:bg-ink-3"
      : "bg-paper text-ink ring-1 ring-rule hover:ring-ink-3";
  return (
    <button
      {...props}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-[15px] font-semibold transition-all duration-150 active:scale-[.97] disabled:cursor-not-allowed disabled:active:scale-100 ${styles} ${className}`}
    >
      {children}
    </button>
  );
}

export function ExtLink({ href, children, className = "" }: { href?: string; children: ReactNode; className?: string }) {
  if (!href) return <span className={className}>{children}</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className={`text-pen underline decoration-pen/30 underline-offset-[3px] hover:decoration-pen ${className}`}
    >
      {children}
    </a>
  );
}

export function Check({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M3 8.5 6.5 12 13 4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={`animate-spin motion-reduce:animate-none ${className}`} fill="none">
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity=".2" strokeWidth="2" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export const COPYRIGHT_HOLDERS = "Ritika Joshi and Anna Edwards";

export function Footer() {
  return (
    <footer className="no-print border-t border-rule">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 text-sm text-ink-3 sm:px-8 md:flex-row md:items-start md:justify-between">
        <div className="max-w-md">
          <Mark className="text-base text-ink" />
          <p className="mt-2 leading-relaxed">
            Legal information, not legal advice. For advice about your situation, talk to a tenant lawyer or a free tenant
            counseling group.
          </p>
        </div>
        <div className="md:text-right">
          <nav aria-label="Legal" className="flex gap-5 md:justify-end">
            <Link href="/terms/" className="font-medium text-ink-2 hover:text-ink">
              Terms of Use
            </Link>
            <Link href="/privacy/" className="font-medium text-ink-2 hover:text-ink">
              Privacy Policy
            </Link>
          </nav>
          <p className="mt-3">
            &copy; {new Date().getFullYear()} {COPYRIGHT_HOLDERS}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
