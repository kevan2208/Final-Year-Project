"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BanknoteArrowDown, BanknoteArrowUp, BarChart3, Bell, Calendar, CheckCircle, CircleAlert, LayoutGrid, ListOrdered, Shield, Lightbulb, PiggyBank, GraduationCap, XCircle } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { CategoryDonutChart } from "@/components/charts/category-donut-chart";
import { BudgetComparisonChart } from "@/components/charts/budget-comparison-chart";
import { EmptyState, EmptyStateButton } from "@/components/dashboard/empty-state";
import { GoalModal } from "@/components/dashboard/goal-modal";
import { SummaryCard } from "@/components/dashboard/summary-card";
import { TransactionModal } from "@/components/dashboard/transaction-modal";
import { WorkspaceLoading } from "@/components/dashboard/workspace-loading";
import { SignOutButton } from "@/components/sign-out-button";
import { Badge, Button, Card } from "@/components/ui";
import type { Profile } from "@/lib/types";
import { formatCurrency, formatPercent, safeNumber } from "@/lib/utils";
import { useWorkspaceData } from "@/hooks/use-workspace-data";

type NextStepConfig =
  | {
      title: string;
      description: string;
      actionLabel: string;
      actionType: "expense" | "income" | "goal";
      secondaryLabel?: string;
      secondaryHref?: string;
    }
  | {
      title: string;
      description: string;
      actionLabel: string;
      actionType: "link";
      actionHref: string;
      secondaryLabel?: string;
      secondaryHref?: string;
    };

type TabKey = "overview" | "analytics" | "activity";

const tabs: { key: TabKey; label: string; icon: typeof LayoutGrid }[] = [
  { key: "overview", label: "Overview", icon: LayoutGrid },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "activity", label: "Activity", icon: ListOrdered }
];

export function DashboardClient({ userId, profile }: { userId: string; profile: Profile }) {
  const [transactionMode, setTransactionMode] = useState<"income" | "expense" | null>(null);
  const [goalOpen, setGoalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const {
    workspace,
    isHydrated,
    lastMessage,
    clearMessage,
    addTransaction,
    addGoal,
    totalIncome,
    totalSpending,
    totalBalance,
    budgetRows,
    categoryMix,
    insights,
    budget,
    budgetHealth,
    monthlyReview,
    effectiveProfile,
    currency,
    alertsEnabled,
    currentMonthTransactions,
    activeAlerts,
    generatedAlerts,
    dismissAlert
  } = useWorkspaceData({ userId, profile });

  const hasTransactions = currentMonthTransactions.length > 0;
  const hasGoals = workspace.goals.length > 0;
  const hasCategoryData = categoryMix.length > 0;
  const warningInsight = insights.find((item) => item.tone === "warning");
  const primaryGoal = workspace.goals[0];
  const primaryGoalProgress =
    primaryGoal && primaryGoal.targetAmount > 0 ? Math.round((safeNumber(primaryGoal.currentAmount, 0) / safeNumber(primaryGoal.targetAmount, 0)) * 100) : 0;

  const nextStep = useMemo<NextStepConfig>(() => {
    if (!hasTransactions) {
      return {
        title: "Start tracking this month",
        description: "Add your first expense to see what is left.",
        actionLabel: "Add expense",
        actionType: "expense",
        secondaryLabel: "View transactions",
        secondaryHref: "/transactions"
      };
    }

    if (!hasGoals) {
      return {
        title: "Set one savings goal",
        description: "Track one target alongside tuition and living costs.",
        actionLabel: "Set goal",
        actionType: "goal",
        secondaryLabel: "View goals",
        secondaryHref: "/goals"
      };
    }

    if (!alertsEnabled) {
      return {
        title: "Alerts are paused",
        description: "Turn them back on to show warnings on the dashboard.",
        actionLabel: "Open settings",
        actionType: "link",
        actionHref: "/settings",
        secondaryLabel: "Review insights",
        secondaryHref: "/insights"
      };
    }

    if (warningInsight) {
      return {
        title: warningInsight.title,
        description: warningInsight.body,
        actionLabel: "Review insights",
        actionType: "link",
        actionHref: "/insights",
        secondaryLabel: "View transactions",
        secondaryHref: "/transactions"
      };
    }

    return {
      title: "Keep this month current",
      description: "Log new spending to keep the balance accurate.",
      actionLabel: "Add expense",
      actionType: "expense",
      secondaryLabel: "View transactions",
      secondaryHref: "/transactions"
    };
  }, [alertsEnabled, hasGoals, hasTransactions, warningInsight]);

  if (!isHydrated) {
    return (
      <AppShell
        currentPath="/dashboard"
        title="Dashboard"
        subtitle="See what is left, what you spent, and what needs attention."
        topAction={<SignOutButton />}
      >
        <WorkspaceLoading message="Loading your latest budget activity..." />
      </AppShell>
    );
  }

  return (
    <AppShell
      currentPath="/dashboard"
      title="Dashboard"
      subtitle="See what is left, what you spent, and what needs attention."
      topAction={<SignOutButton />}
    >
      {/* Skip to main content link for accessibility */}
      <a href="#main-dashboard-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-4 focus:py-2 focus:text-white">
        Skip to main content
      </a>

      <div id="main-dashboard-content">
        {/* ── Tab Navigation ── */}
        <div className="mb-6 flex gap-1 rounded-2xl border border-border bg-white/60 p-1 backdrop-blur-sm dark:bg-slate-800/40">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-slate-950 text-white shadow-[0_8px_20px_rgba(15,23,42,0.15)] dark:bg-indigo-600 dark:shadow-[0_8px_20px_rgba(99,102,241,0.25)]"
                    : "text-slate-500 hover:bg-white/80 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-700/50 dark:hover:text-slate-200"
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ── Active alerts banner (always visible) ── */}
        {(activeAlerts.length > 0 || generatedAlerts.length > 0) && (
          <section className="mb-6" aria-label="Financial alerts">
            <div className="space-y-3">
              {generatedAlerts.map((alert, idx) => (
                <div
                  key={`gen-${idx}`}
                  className={`rounded-[24px] border px-5 py-4 text-[14px] ${
                    alert.severity === "critical"
                      ? "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/40 dark:bg-rose-950/30 dark:text-rose-300"
                      : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-300"
                  }`}
                  role="alert"
                >
                  <div className="flex items-start gap-3">
                    <Bell className="mt-0.5 h-5 w-5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="mb-1 font-semibold">{alert.title}</p>
                      <p className="m-0 text-[13px] leading-6 opacity-80 whitespace-normal break-words">{alert.message}</p>
                    </div>
                  </div>
                </div>
              ))}
              {activeAlerts.slice(0, 3).map((alert) => (
                <div
                  key={alert.id}
                  className={`rounded-[24px] border px-5 py-4 text-[14px] ${
                    alert.severity === "critical"
                      ? "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-800/40 dark:bg-rose-950/30 dark:text-rose-300"
                      : alert.severity === "warning"
                        ? "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-300"
                        : "border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-800/40 dark:bg-indigo-950/30 dark:text-indigo-300"
                  }`}
                  role="alert"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <Bell className="mt-0.5 h-5 w-5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="mb-1 font-semibold">{alert.title}</p>
                        <p className="m-0 text-[13px] leading-6 opacity-80 whitespace-normal break-words">{alert.message}</p>
                      </div>
                    </div>
                    <button type="button" onClick={() => dismissAlert(alert.id)} className="shrink-0 text-[13px] font-medium hover:underline" aria-label={`Dismiss alert: ${alert.title}`}>
                      Dismiss
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {lastMessage ? (
          <div className="mb-6 rounded-[24px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] text-emerald-700 dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-300" role="status">
            <div className="flex items-center justify-between gap-3">
              <span>{lastMessage}</span>
              <button type="button" onClick={clearMessage} className="font-medium" aria-label="Dismiss message">
                Dismiss
              </button>
            </div>
          </div>
        ) : null}

        {/* ═══════════════════════════════════════ */}
        {/* TAB: Overview                          */}
        {/* ═══════════════════════════════════════ */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* ── Hero Card with gradient orbs ── */}
            <Card className="relative overflow-hidden p-6 lg:p-8">
              {/* Decorative background orbs */}
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl dark:bg-indigo-500/5" />
              <div className="pointer-events-none absolute -left-16 bottom-0 h-48 w-48 rounded-full bg-blue-500/8 blur-3xl dark:bg-blue-400/5" />

              <div className="relative grid gap-8 xl:grid-cols-[1.1fr_1fr] xl:items-center">
                {/* Left — Balance + mini stats */}
                <div>
                  <div className="mb-5 flex flex-wrap gap-2">
                    <Badge tone={budgetHealth.tone === "danger" ? "danger" : budgetHealth.tone === "warning" ? "warning" : "success"}>{budgetHealth.label}</Badge>
                    <Badge>{effectiveProfile.living_situation}</Badge>
                    <Badge>{effectiveProfile.semester_phase}</Badge>
                  </div>
                  <p className="mb-2 text-[13px] uppercase tracking-[0.1em] text-indigo-500 dark:text-indigo-400">Available this month</p>
                  <p className="m-0 text-[40px] font-bold tracking-[-0.06em] text-slate-950 dark:text-white sm:text-[48px] lg:text-[56px]">{formatCurrency(totalBalance, currency)}</p>
                  <p className="mt-3 max-w-md text-[14px] leading-6 text-slate-500 dark:text-slate-400">
                    {hasTransactions ? "Based on income and spending recorded this month." : "Add income and spending to start tracking this month."}
                  </p>

                  {/* Income vs Spending mini bars */}
                  {hasTransactions && (
                    <div className="mt-6 space-y-3">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 w-28 shrink-0">
                          <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                          <span className="text-[12px] font-medium text-slate-600 dark:text-slate-400">Income</span>
                        </div>
                        <div className="flex-1 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                          <div
                            className="h-full rounded-full bg-[linear-gradient(90deg,#10b981,#34d399)] transition-all duration-700"
                            style={{ width: `${totalIncome > 0 ? Math.min(100, (totalIncome / Math.max(totalIncome, totalSpending)) * 100) : 0}%` }}
                          />
                        </div>
                        <span className="w-24 shrink-0 text-right text-[13px] font-semibold text-emerald-600 dark:text-emerald-400">{formatCurrency(totalIncome, currency)}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 w-28 shrink-0">
                          <div className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                          <span className="text-[12px] font-medium text-slate-600 dark:text-slate-400">Spending</span>
                        </div>
                        <div className="flex-1 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                          <div
                            className="h-full rounded-full bg-[linear-gradient(90deg,#f43f5e,#fb7185)] transition-all duration-700"
                            style={{ width: `${totalSpending > 0 ? Math.min(100, (totalSpending / Math.max(totalIncome, totalSpending)) * 100) : 0}%` }}
                          />
                        </div>
                        <span className="w-24 shrink-0 text-right text-[13px] font-semibold text-rose-600 dark:text-rose-400">{formatCurrency(totalSpending, currency)}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Right — Next step card */}
                <div className="rounded-[24px] border border-border bg-white/80 p-6 shadow-[0_8px_32px_rgba(99,102,241,0.06)] dark:bg-slate-800/60 dark:shadow-[0_8px_32px_rgba(0,0,0,0.2)]">
                  <div className="flex flex-wrap gap-2">
                    <Badge tone={budgetHealth.tone === "danger" ? "danger" : budgetHealth.tone === "warning" ? "warning" : "success"}>Next step</Badge>
                  </div>
                  <p className="mt-4 mb-1 text-[18px] font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">{nextStep.title}</p>
                  <p className="mt-2 text-[14px] leading-6 text-slate-500 dark:text-slate-400">{nextStep.description}</p>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    {nextStep.actionType === "link" ? (
                      <Link
                        href={nextStep.actionHref}
                        className="inline-flex h-11 items-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#4f46e5,#6366f1)] px-5 text-[15px] font-medium text-white shadow-[0_18px_36px_rgba(79,70,229,0.28)] transition hover:translate-y-[-1px] hover:shadow-[0_22px_44px_rgba(79,70,229,0.35)]"
                      >
                        {nextStep.actionLabel}
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : (
                      <Button
                        onClick={() => {
                          if (nextStep.actionType === "goal") {
                            setGoalOpen(true);
                            return;
                          }
                          setTransactionMode(nextStep.actionType);
                        }}
                      >
                        {nextStep.actionLabel}
                      </Button>
                    )}
                    {nextStep.secondaryHref ? (
                      <Link href={nextStep.secondaryHref} className="text-[14px] font-medium text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
                        {nextStep.secondaryLabel} <span aria-hidden="true">→</span>
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            </Card>

            {/* ── Tuition + Semester visual cards ── */}
            <section className="grid gap-5 xl:grid-cols-2" aria-label="Academic financial status">
              {/* Tuition Countdown with circular ring */}
              <Card className="relative overflow-hidden p-6">
                <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-rose-500/8 blur-2xl dark:bg-rose-500/5" />
                <div className="relative flex items-center gap-6">
                  {/* SVG ring */}
                  <div className="relative h-28 w-28 shrink-0">
                    <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                      <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-700" />
                      <circle
                        cx="60" cy="60" r="52" fill="none" strokeWidth="8" strokeLinecap="round"
                        className="text-rose-500 dark:text-rose-400"
                        strokeDasharray={`${2 * Math.PI * 52}`}
                        strokeDashoffset={`${2 * Math.PI * 52 * (1 - Math.min(1, budget.tuitionCountdown.daysUntilDue / 90))}`}
                        style={{ transition: "stroke-dashoffset 1s ease-out" }}
                        stroke="url(#tuitionGrad)"
                      />
                      <defs>
                        <linearGradient id="tuitionGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#f43f5e" />
                          <stop offset="100%" stopColor="#fb923c" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[24px] font-bold text-slate-950 dark:text-white">{budget.tuitionCountdown.daysUntilDue}</span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">days</span>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="mb-1 flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-rose-500" />
                      <h3 className="m-0 text-[16px] font-semibold text-slate-950 dark:text-white">Tuition Countdown</h3>
                    </div>
                    <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">Next payment: {budget.tuitionCountdown.dueDateLabel}</p>
                    {budget.tuitionCountdown.isDueSoon && (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1.5 text-[12px] font-medium text-rose-700 dark:bg-rose-950/30 dark:text-rose-300" role="alert">
                        <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
                        Pre-tuition lockdown active
                      </div>
                    )}
                  </div>
                </div>
              </Card>

              {/* Semester Progress with enhanced bar */}
              <Card className="relative overflow-hidden p-6">
                <div className="pointer-events-none absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-indigo-500/8 blur-2xl dark:bg-indigo-500/5" />
                <div className="relative flex items-center gap-6">
                  {/* SVG ring */}
                  <div className="relative h-28 w-28 shrink-0">
                    <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                      <circle cx="60" cy="60" r="52" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-700" />
                      <circle
                        cx="60" cy="60" r="52" fill="none" strokeWidth="8" strokeLinecap="round"
                        strokeDasharray={`${2 * Math.PI * 52}`}
                        strokeDashoffset={`${2 * Math.PI * 52 * (1 - budget.semesterProgress.percent / 100)}`}
                        style={{ transition: "stroke-dashoffset 1s ease-out" }}
                        stroke="url(#semesterGrad)"
                      />
                      <defs>
                        <linearGradient id="semesterGrad" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#4f46e5" />
                          <stop offset="100%" stopColor="#60a5fa" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-[24px] font-bold text-slate-950 dark:text-white">{budget.semesterProgress.percent}%</span>
                      <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">done</span>
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="mb-1 flex items-center gap-2">
                      <GraduationCap className="h-5 w-5 text-indigo-500" />
                      <h3 className="m-0 text-[16px] font-semibold text-slate-950 dark:text-white">Semester Progress</h3>
                    </div>
                    <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">
                      {budget.semesterProgress.daysRemaining > 0
                        ? `${budget.semesterProgress.daysRemaining} days remaining`
                        : budget.semesterProgress.label}
                    </p>
                    <div className="mt-3 h-2 w-full max-w-[200px] overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                      <div
                        className="h-full rounded-full bg-[linear-gradient(90deg,#4f46e5,#60a5fa)] transition-all duration-700"
                        style={{ width: `${budget.semesterProgress.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </Card>
            </section>
          </div>
        )}

        {/* ═══════════════════════════════════════ */}
        {/* TAB: Analytics                         */}
        {/* ═══════════════════════════════════════ */}
        {activeTab === "analytics" && (
          <div className="space-y-6">
            <section className="grid gap-8 xl:grid-cols-[1.3fr_0.9fr]">
              <Card className="p-7">
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="m-0 text-[24px] font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">Budget vs actual</h2>
                    <p className="mt-2 text-[14px] leading-6 text-slate-500 dark:text-slate-400">See where spending is above plan.</p>
                  </div>
                  <Link href="/budget" className="text-[14px] font-medium text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
                    Edit budget limits <span aria-hidden="true">→</span>
                  </Link>
                </div>
                {hasTransactions ? (
                  <BudgetComparisonChart data={budgetRows} />
                ) : (
                  <EmptyState
                    title="No spending data yet"
                    description="Add an expense to compare spending against your plan."
                    action={<EmptyStateButton onClick={() => setTransactionMode("expense")}>Add expense</EmptyStateButton>}
                  />
                )}
              </Card>

              <Card className="p-7">
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="m-0 text-[24px] font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">Spending by category</h2>
                    <p className="mt-2 text-[14px] leading-6 text-slate-500 dark:text-slate-400">See where most of your money goes.</p>
                  </div>
                  <Link href="/transactions" className="text-[14px] font-medium text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
                    View transactions <span aria-hidden="true">→</span>
                  </Link>
                </div>
                {hasCategoryData ? (
                  <CategoryDonutChart data={categoryMix} />
                ) : (
                  <EmptyState
                    title="No category data yet"
                    description="Add a few expenses to see your main spending categories."
                    action={<EmptyStateButton onClick={() => setTransactionMode("expense")}>Add expense</EmptyStateButton>}
                  />
                )}
              </Card>
            </section>

            {/* Summary cards on analytics tab too for context */}
            <section className="grid gap-5 xl:grid-cols-4" aria-label="Financial summary">
              <SummaryCard
                label="Spent this month"
                value={formatCurrency(totalSpending, currency)}
                hint={hasTransactions ? "Recorded expenses" : "No expenses yet"}
                icon={<BanknoteArrowDown className="h-5 w-5" />}
                tone="warning"
              />
              <SummaryCard
                label="Income this month"
                value={formatCurrency(totalIncome, currency)}
                hint={effectiveProfile.income_type === "Variable" ? "Variable income" : "Fixed income"}
                icon={<BanknoteArrowUp className="h-5 w-5" />}
                tone="neutral"
              />
              <SummaryCard
                label="Savings progress"
                value={hasGoals ? formatPercent(primaryGoalProgress) : budget.savingsTarget > 0 ? formatPercent(budget.progressPercent) : "No goal set"}
                hint={hasGoals ? primaryGoal?.title ?? "Primary goal" : "Track one goal"}
                icon={<PiggyBank className="h-5 w-5" />}
                tone={hasGoals && primaryGoalProgress >= 60 ? "positive" : "neutral"}
              />
              <SummaryCard
                label="Budget health"
                value={budgetHealth.label}
                hint="Current cycle status"
                icon={<CircleAlert className="h-5 w-5" />}
                tone={budgetHealth.tone === "danger" ? "warning" : budgetHealth.tone === "warning" ? "warning" : "positive"}
              />
            </section>
          </div>
        )}

        {/* ═══════════════════════════════════════ */}
        {/* TAB: Activity                          */}
        {/* ═══════════════════════════════════════ */}
        {activeTab === "activity" && (
          <div className="space-y-6">
            <section className="grid gap-8 xl:grid-cols-[1.15fr_0.85fr]">
              <Card className="p-7">
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="m-0 text-[24px] font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">Recent transactions</h2>
                    <p className="mt-2 text-[14px] leading-6 text-slate-500 dark:text-slate-400">Latest income and expenses from this month.</p>
                  </div>
                  <Link href="/transactions" className="text-[14px] font-medium text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
                    View all <span aria-hidden="true">→</span>
                  </Link>
                </div>
                {hasTransactions ? (
                  <div className="space-y-3">
                    {currentMonthTransactions.slice(0, 8).map((item) => (
                      <div key={item.id} className="flex items-center justify-between rounded-[24px] border border-border bg-white/80 px-4 py-4 transition hover:bg-white dark:bg-slate-800/60 dark:hover:bg-slate-800">
                        <div className="min-w-0">
                          <div className="mb-1 flex items-center gap-2">
                            <p className="truncate text-[15px] font-medium text-slate-950 dark:text-white">{item.title}</p>
                            {item.is_recurring && (
                              <span className="inline-flex items-center rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-medium text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300" aria-label="Recurring transaction">
                                🔄 {item.recurrence_interval ?? "recurring"}
                              </span>
                            )}
                          </div>
                          <p className="m-0 truncate text-[13px] text-slate-500 dark:text-slate-400">
                            {item.category} · {item.date}
                          </p>
                        </div>
                        <div className={`shrink-0 text-[15px] font-semibold ${item.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-slate-900 dark:text-slate-200"}`}>
                          {item.type === "income" ? "+" : "-"}
                          {formatCurrency(item.amount, currency)}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    title="No transactions yet"
                    description="Add your first expense or income to begin tracking."
                    action={<EmptyStateButton onClick={() => setTransactionMode("expense")}>Add expense</EmptyStateButton>}
                    secondary={<EmptyStateButton variant="secondary" onClick={() => setTransactionMode("income")}>Add income</EmptyStateButton>}
                  />
                )}
              </Card>

              <Card className="p-7">
                <div className="mb-6">
                  <h2 className="m-0 text-[24px] font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">Monthly review</h2>
                  <p className="mt-2 text-[14px] leading-6 text-slate-500 dark:text-slate-400">One quick summary for this month.</p>
                </div>
                <div className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-[24px] border border-border bg-white/80 p-4 dark:bg-slate-800/60">
                      <p className="mb-1 text-[12px] uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Top category</p>
                      <p className="m-0 text-[16px] font-medium text-slate-950 dark:text-white">{monthlyReview.topCategory}</p>
                    </div>

                    <div className="rounded-[24px] border border-border bg-white/80 p-4 dark:bg-slate-800/60">
                      <p className="mb-1 text-[12px] uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Remaining balance</p>
                      <p className="m-0 text-[16px] font-medium text-slate-950 dark:text-white">{formatCurrency(monthlyReview.remainingBalance, currency)}</p>
                    </div>
                  </div>

                  <div className="rounded-[24px] border border-border bg-white/80 p-4 dark:bg-slate-800/60">
                    <p className="mb-1 text-[12px] uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Recommendation</p>
                    <p className="m-0 text-[14px] leading-6 text-slate-700 dark:text-slate-300">{monthlyReview.recommendation}</p>
                  </div>

                  <div>
                    <Link href="/insights" className="text-[14px] font-medium text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
                      Review insights <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </div>
              </Card>
            </section>
          </div>
        )}
      </div>

      <TransactionModal
        open={transactionMode !== null}
        mode={transactionMode ?? "expense"}
        onClose={() => setTransactionMode(null)}
        onSubmit={addTransaction}
      />
      <GoalModal open={goalOpen} onClose={() => setGoalOpen(false)} onSubmit={addGoal} />
    </AppShell>
  );
}
