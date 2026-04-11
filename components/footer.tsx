import Link from "next/link";

export function Footer() {
  return (
    <footer className="relative border-t border-slate-200/60 bg-slate-950 dark:border-slate-800/60">
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(99,102,241,0.08),transparent_50%)]" aria-hidden="true" />

      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 px-5 py-14 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[linear-gradient(135deg,#4f46e5,#6366f1,#60a5fa)] text-white shadow-[0_8px_20px_rgba(79,70,229,0.3)]">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" />
              </svg>
            </div>
            <div>
              <div className="text-[17px] font-semibold text-white">SmartBudget-U</div>
              <div className="text-[12px] text-slate-400">Budget smarter. Live lighter.</div>
            </div>
          </div>
          <p className="m-0 text-[14px] leading-6 text-slate-400">
            A Context-Aware Financial Management System for University Students — CST3990 Final Year Project.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-10">
          <div>
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.1em] text-slate-500">Product</p>
            <div className="space-y-3">
              <Link href="/register" className="block text-[14px] text-slate-400 transition-colors duration-200 hover:text-white">
                Get Started
              </Link>
              <Link href="/login" className="block text-[14px] text-slate-400 transition-colors duration-200 hover:text-white">
                Log In
              </Link>
            </div>
          </div>
          <div>
            <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.1em] text-slate-500">Features</p>
            <div className="space-y-3">
              <Link href="/login" className="block text-[14px] text-slate-400 transition-colors duration-200 hover:text-white">
                Dashboard
              </Link>
              <Link href="/login" className="block text-[14px] text-slate-400 transition-colors duration-200 hover:text-white">
                Insights
              </Link>
              <Link href="/login" className="block text-[14px] text-slate-400 transition-colors duration-200 hover:text-white">
                Alerts
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-slate-800">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 text-[13px] text-slate-500">
          <span>© 2026 SmartBudget-U. All rights reserved.</span>
          <span className="hidden text-slate-600 sm:inline">Built with Next.js · Supabase · TypeScript</span>
        </div>
      </div>
    </footer>
  );
}
