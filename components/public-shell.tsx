import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight, Menu } from "lucide-react";
import { Footer } from "@/components/footer";
import { BrandMark } from "@/components/brand-mark";
import { DarkModeToggle } from "@/components/dark-mode-toggle";

export function PublicShell({
  children,
  title,
  description
}: {
  children: ReactNode;
  title?: string;
  description?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/40 bg-white/70 backdrop-blur-xl dark:border-slate-800/60 dark:bg-slate-950/70">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-3.5">
          <Link href="/" className="transition-transform duration-200 hover:scale-[1.02]">
            <BrandMark subtitle className="hidden sm:flex" />
            <BrandMark className="flex sm:hidden" />
          </Link>
          <nav className="flex items-center gap-2 sm:gap-3" aria-label="Main navigation">
            <DarkModeToggle />
            <Link
              href="/login"
              className="inline-flex h-9 sm:h-10 items-center rounded-xl border border-slate-200/80 bg-white/80 px-3 sm:px-4 text-[13px] sm:text-[14px] font-medium text-slate-800 transition-all duration-200 hover:border-slate-300 hover:bg-white hover:shadow-sm dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Log In
            </Link>
            <Link
              href="/register"
              className="group inline-flex h-9 sm:h-10 items-center gap-1.5 rounded-xl bg-[linear-gradient(135deg,#4f46e5,#6366f1)] px-3 sm:px-4 text-[13px] sm:text-[14px] font-medium text-white shadow-[0_12px_24px_rgba(79,70,229,0.24)] transition-all duration-200 hover:translate-y-[-1px] hover:shadow-[0_16px_32px_rgba(79,70,229,0.32)]"
            >
              Get Started
              <ChevronRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {title ? (
          <div className="mx-auto max-w-6xl px-5 pb-6 pt-28 lg:pt-32">
            <h1 className="mb-3 text-[42px] font-semibold tracking-[-0.04em] text-slate-950 dark:text-white">{title}</h1>
            {description ? <p className="m-0 text-[16px] leading-7 text-slate-600 dark:text-slate-400">{description}</p> : null}
          </div>
        ) : null}
        {children}
      </main>
      <Footer />
    </div>
  );
}
