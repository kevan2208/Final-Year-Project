import Link from "next/link";
import type { ReactNode } from "react";
import { Bell, ChartSpline, CircleDollarSign, Goal, LayoutDashboard, Settings2, ShieldAlert, Lightbulb, Wallet } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { DarkModeToggle } from "@/components/dark-mode-toggle";
import { cn } from "@/lib/utils";

const primaryNavItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: Wallet },
  { href: "/budget", label: "Budget", icon: CircleDollarSign }
];

const secondaryNavItems = [
  { href: "/goals", label: "Goals", icon: Goal },
  { href: "/insights", label: "Insights", icon: Lightbulb },
  { href: "/alerts", label: "Alerts", icon: ShieldAlert },
  { href: "/settings", label: "Settings", icon: Settings2 }
];

const navItems = [...primaryNavItems, ...secondaryNavItems];

export function AppShell({
  children,
  currentPath,
  topAction,
  title,
  subtitle
}: {
  children: ReactNode;
  currentPath: string;
  topAction?: ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] gap-6 px-4 py-4 lg:px-6">
        {/* ── Sidebar ── */}
        <aside className="hidden w-[280px] shrink-0 flex-col rounded-[32px] border border-white/50 bg-[linear-gradient(180deg,rgba(255,255,255,0.92),rgba(243,246,255,0.88))] p-5 shadow-[0_30px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-slate-700/40 dark:bg-[linear-gradient(180deg,rgba(30,41,59,0.95),rgba(15,23,42,0.92))] dark:shadow-[0_30px_80px_rgba(0,0,0,0.3)] lg:flex">
          <BrandMark subtitle className="mb-8" />
          <nav className="space-y-6" aria-label="Main navigation">
            <div className="space-y-2">
              <p className="px-4 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">Main</p>
              {primaryNavItems.map((item) => {
                const Icon = item.icon;
                const active = currentPath === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-3 rounded-2xl px-4 py-3 text-[15px] transition-all duration-200",
                      active
                        ? "bg-slate-950 text-white shadow-[0_14px_28px_rgba(15,23,42,0.18)] dark:bg-indigo-600 dark:shadow-[0_14px_28px_rgba(99,102,241,0.25)]"
                        : "text-slate-700 hover:translate-x-1 hover:bg-white hover:shadow-[0_4px_16px_rgba(99,102,241,0.1)] dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:shadow-[0_4px_16px_rgba(99,102,241,0.15)]"
                    )}
                  >
                    <Icon className={cn("h-4 w-4 transition-colors duration-200", !active && "group-hover:text-indigo-500 dark:group-hover:text-indigo-400")} />
                    {item.label}
                  </Link>
                );
              })}
            </div>

            <div className="space-y-2">
              <p className="px-4 text-[11px] font-medium uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">More</p>
              {secondaryNavItems.map((item) => {
                const Icon = item.icon;
                const active = currentPath === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "group flex items-center gap-3 rounded-2xl px-4 py-3 text-[14px] transition-all duration-200",
                      active
                        ? "bg-slate-950 text-white shadow-[0_14px_28px_rgba(15,23,42,0.18)] dark:bg-indigo-600 dark:shadow-[0_14px_28px_rgba(99,102,241,0.25)]"
                        : "text-slate-400 hover:translate-x-1 hover:bg-white hover:text-slate-700 hover:shadow-[0_4px_16px_rgba(99,102,241,0.1)] dark:text-slate-500 dark:hover:bg-slate-800/60 dark:hover:text-slate-300 dark:hover:shadow-[0_4px_16px_rgba(99,102,241,0.15)]"
                    )}
                  >
                    <Icon className={cn("h-4 w-4 transition-colors duration-200", !active && "group-hover:text-indigo-500 dark:group-hover:text-indigo-400")} />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
        </aside>

        {/* ── Main content ── */}
        <div className="flex min-h-[calc(100vh-2rem)] flex-1 flex-col rounded-[32px] border border-white/50 bg-white/65 shadow-[0_30px_80px_rgba(15,23,42,0.08)] backdrop-blur-xl dark:border-slate-700/40 dark:bg-slate-900/65 dark:shadow-[0_30px_80px_rgba(0,0,0,0.3)]">
          <header className="border-b border-border px-5 py-5 lg:px-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="mb-2 flex items-center gap-2 text-[13px] uppercase tracking-[0.08em] text-indigo-500 dark:text-indigo-400">
                  <ChartSpline className="h-4 w-4" />
                  SmartBudget-U
                </div>
                <h1 className="m-0 text-[28px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white lg:text-[32px]">{title}</h1>
                <p className="mt-2 text-[14px] leading-relaxed text-slate-600 dark:text-slate-400 lg:text-[15px] lg:leading-6">{subtitle}</p>
              </div>
              <div className="flex items-center gap-3">
                <DarkModeToggle />
                {topAction}
              </div>
            </div>
          </header>
          <div className="sticky top-0 z-20 border-b border-border bg-white/80 px-5 py-3 backdrop-blur-md lg:hidden dark:bg-slate-900/80">
            <nav className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:display-none" aria-label="Mobile navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = currentPath === item.href;
                const secondary = secondaryNavItems.some((navItem) => navItem.href === item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex shrink-0 items-center gap-2 rounded-2xl px-3 py-2 text-[13px] transition",
                      active
                        ? "bg-slate-950 text-white dark:bg-indigo-600"
                        : cn(
                            "border border-border bg-white/80 hover:bg-white hover:text-slate-700 dark:bg-slate-800/60 dark:hover:bg-slate-700",
                            secondary ? "text-slate-400 dark:text-slate-500" : "text-slate-500 dark:text-slate-400"
                          )
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <main className="flex-1 px-5 py-5 lg:px-8 lg:py-8" role="main" id="main-content">{children}</main>
        </div>
      </div>
    </div>
  );
}
