"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { BudgetComparisonChart } from "@/components/charts/budget-comparison-chart";
import { EmptyState } from "@/components/dashboard/empty-state";
import { WorkspaceLoading } from "@/components/dashboard/workspace-loading";
import { SignOutButton } from "@/components/sign-out-button";
import { Badge, Button, Card, Input } from "@/components/ui";
import type { Profile } from "@/lib/types";
import { formatCurrency, safeNumber } from "@/lib/utils";
import { useWorkspaceData } from "@/hooks/use-workspace-data";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BarChart3,
  Check,
  Save,
  Settings2,
  ShieldCheck,
  TrendingDown,
  X,
} from "lucide-react";

const tabs = [
  { id: "overview", label: "Budget Overview", icon: BarChart3 },
  { id: "categories", label: "Set Budgets", icon: Settings2 },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function BudgetClient({ userId, profile }: { userId: string; profile: Profile }) {
  const {
    budgetRows,
    isHydrated,
    currency,
    budgetCycleLabel,
    saveBudgetLimits,
    lastMessage,
    clearMessage
  } = useWorkspaceData({ userId, profile });

  const [activeTab, setActiveTab] = useState<TabId>("overview");
  const [draftLimits, setDraftLimits] = useState<Record<string, string>>({});
  const hasAnyBudget = budgetRows.some((row) => row.budgeted > 0);
  const hasAnyActual = budgetRows.some((row) => row.actual > 0);

  useEffect(() => {
    setDraftLimits(
      Object.fromEntries(
        budgetRows.map((row) => [row.category, String(safeNumber(row.budgeted, 0))])
      )
    );
  }, [budgetRows]);

  if (!isHydrated) {
    return (
      <AppShell currentPath="/budget" title="Budget" subtitle="Set limits and compare them with spending." topAction={<SignOutButton />}>
        <WorkspaceLoading message="Loading your monthly budget view..." />
      </AppShell>
    );
  }

  const handleSave = () =>
    saveBudgetLimits(
      budgetRows.map((row) => ({
        category: row.category,
        limitAmount: safeNumber(draftLimits[row.category], 0)
      }))
    );

  const totalBudgeted = budgetRows.reduce((sum, r) => sum + r.budgeted, 0);
  const totalActual = budgetRows.reduce((sum, r) => sum + r.actual, 0);
  const totalRemaining = totalBudgeted - totalActual;
  const overBudgetCount = budgetRows.filter((r) => r.tone === "over").length;

  return (
    <AppShell
      currentPath="/budget"
      title="Budget"
      subtitle="Set limits and compare them with spending."
      topAction={<SignOutButton />}
    >
      <div className="space-y-6">
        {/* ── Success banner ── */}
        {lastMessage && (
          <div className="rounded-2xl border border-emerald-200/50 bg-emerald-50/80 px-5 py-3.5 dark:border-emerald-800/30 dark:bg-emerald-950/20" role="status">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <span className="text-[14px] font-medium text-emerald-700 dark:text-emerald-300">{lastMessage}</span>
              </div>
              <button type="button" onClick={clearMessage} className="flex h-7 w-7 items-center justify-center rounded-lg text-emerald-500 transition hover:bg-emerald-100 dark:hover:bg-emerald-900/30" aria-label="Dismiss">
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {/* ── Summary strip ── */}
        <section className="grid gap-4 md:grid-cols-4" aria-label="Budget summary">
          <Card className="relative overflow-hidden p-5">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-500/8 blur-2xl dark:bg-indigo-500/5" />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/30">
                  <BarChart3 className="h-4 w-4 text-indigo-500" />
                </div>
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Total Budget</p>
              </div>
              <p className="m-0 text-[24px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">{formatCurrency(totalBudgeted, currency)}</p>
            </div>
          </Card>

          <Card className="relative overflow-hidden p-5">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-violet-500/8 blur-2xl dark:bg-violet-500/5" />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 dark:bg-violet-950/30">
                  <TrendingDown className="h-4 w-4 text-violet-500" />
                </div>
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Total Spent</p>
              </div>
              <p className="m-0 text-[24px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">{formatCurrency(totalActual, currency)}</p>
            </div>
          </Card>

          <Card className="relative overflow-hidden p-5">
            <div className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl ${totalRemaining >= 0 ? "bg-emerald-500/8 dark:bg-emerald-500/5" : "bg-rose-500/8 dark:bg-rose-500/5"}`} />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${totalRemaining >= 0 ? "bg-emerald-50 dark:bg-emerald-950/30" : "bg-rose-50 dark:bg-rose-950/30"}`}>
                  {totalRemaining >= 0 ? <ArrowDown className="h-4 w-4 text-emerald-500" /> : <ArrowUp className="h-4 w-4 text-rose-500" />}
                </div>
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Remaining</p>
              </div>
              <p className={`m-0 text-[24px] font-bold tracking-[-0.04em] ${totalRemaining >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                {totalRemaining >= 0 ? formatCurrency(totalRemaining, currency) : `-${formatCurrency(Math.abs(totalRemaining), currency)}`}
              </p>
            </div>
          </Card>

          <Card className="relative overflow-hidden p-5">
            <div className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full blur-2xl ${overBudgetCount > 0 ? "bg-amber-500/8 dark:bg-amber-500/5" : "bg-emerald-500/8 dark:bg-emerald-500/5"}`} />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${overBudgetCount > 0 ? "bg-amber-50 dark:bg-amber-950/30" : "bg-emerald-50 dark:bg-emerald-950/30"}`}>
                  {overBudgetCount > 0 ? <AlertTriangle className="h-4 w-4 text-amber-500" /> : <ShieldCheck className="h-4 w-4 text-emerald-500" />}
                </div>
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Over Budget</p>
              </div>
              <p className={`m-0 text-[24px] font-bold tracking-[-0.04em] ${overBudgetCount > 0 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600 dark:text-emerald-400"}`}>
                {overBudgetCount} {overBudgetCount === 1 ? "category" : "categories"}
              </p>
            </div>
          </Card>
        </section>

        {/* ── Tab bar ── */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex gap-1 rounded-2xl border border-border bg-white/60 p-1 backdrop-blur-sm dark:border-slate-700/50 dark:bg-slate-800/50">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`group flex items-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-medium transition-all ${
                    isActive
                      ? "bg-white text-indigo-600 shadow-sm dark:bg-slate-700 dark:text-indigo-400"
                      : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                  }`}
                >
                  <Icon className={`h-4 w-4 transition ${isActive ? "text-indigo-500 dark:text-indigo-400" : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"}`} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <Badge>{budgetCycleLabel}</Badge>
            {activeTab === "categories" && (
              <Button onClick={handleSave}>
                <Save className="mr-2 h-4 w-4" />
                Save limits
              </Button>
            )}
          </div>
        </div>

        {/* ── Overview tab ── */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            {/* Budget vs Spending chart */}
            <Card className="relative overflow-hidden p-6">
              <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-500/8 blur-3xl dark:bg-indigo-500/5" />
              <div className="relative">
                <div className="mb-5">
                  <h2 className="m-0 text-[20px] font-semibold text-slate-950 dark:text-white">Budget vs Actual Spending</h2>
                  <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">Visual comparison of your budgeted amounts against actual spending this cycle.</p>
                </div>

                {hasAnyBudget || hasAnyActual ? (
                  <BudgetComparisonChart data={budgetRows} />
                ) : (
                  <EmptyState
                    title="No data yet"
                    description="Switch to 'Set Budgets' tab to enter your budgeted amounts for each category."
                  />
                )}
              </div>
            </Card>

            {/* Category breakdown table */}
            {(hasAnyBudget || hasAnyActual) && (
              <Card className="relative overflow-hidden p-6">
                <div className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-violet-500/8 blur-3xl dark:bg-violet-500/5" />
                <div className="relative">
                  <div className="mb-5">
                    <h2 className="m-0 text-[20px] font-semibold text-slate-950 dark:text-white">Category Breakdown</h2>
                    <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">Detailed comparison per category with variance analysis.</p>
                  </div>

                  {/* Header row */}
                  <div className="mb-3 hidden items-center gap-3 rounded-xl bg-slate-50/80 px-5 py-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-400 sm:grid dark:bg-slate-800/40 dark:text-slate-500" style={{ gridTemplateColumns: "1fr 120px 120px 120px 80px" }}>
                    <span>Category</span>
                    <span className="text-right">Budgeted</span>
                    <span className="text-right">Actual</span>
                    <span className="text-right">Variance</span>
                    <span className="text-right">Status</span>
                  </div>

                  <div className="space-y-2">
                    {budgetRows.map((row) => {
                      const variance = row.budgeted - row.actual;
                      const pct = row.budgeted > 0 ? Math.round((row.actual / row.budgeted) * 100) : 0;
                      return (
                        <div
                          key={row.category}
                          className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40"
                        >
                          {/* Mobile layout */}
                          <div className="sm:hidden">
                            <div className="mb-2 flex items-center justify-between">
                              <p className="m-0 text-[15px] font-semibold text-slate-950 dark:text-white">{row.category}</p>
                              <Badge tone={row.tone === "over" ? "danger" : row.tone === "warning" ? "warning" : row.tone === "safe" ? "success" : "default"}>
                                {row.tone === "over" ? "Over" : row.tone === "warning" ? "Near limit" : row.tone === "safe" ? "On track" : "No budget"}
                              </Badge>
                            </div>
                            <div className="grid grid-cols-3 gap-2 text-[13px]">
                              <div>
                                <p className="mb-0.5 text-[11px] text-slate-400">Budget</p>
                                <p className="m-0 font-semibold text-slate-700 dark:text-slate-300">{formatCurrency(row.budgeted, currency)}</p>
                              </div>
                              <div>
                                <p className="mb-0.5 text-[11px] text-slate-400">Actual</p>
                                <p className={`m-0 font-semibold ${row.tone === "over" ? "text-rose-600 dark:text-rose-400" : "text-slate-700 dark:text-slate-300"}`}>{formatCurrency(row.actual, currency)}</p>
                              </div>
                              <div>
                                <p className="mb-0.5 text-[11px] text-slate-400">Variance</p>
                                <p className={`m-0 font-semibold ${variance >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                                  {variance >= 0 ? `+${formatCurrency(variance, currency)}` : `-${formatCurrency(Math.abs(variance), currency)}`}
                                </p>
                              </div>
                            </div>
                            {/* Progress bar */}
                            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                              <div
                                className={`h-full rounded-full transition-all ${
                                  row.tone === "over"
                                    ? "bg-gradient-to-r from-rose-500 to-rose-400"
                                    : row.tone === "warning"
                                    ? "bg-gradient-to-r from-amber-500 to-amber-400"
                                    : "bg-gradient-to-r from-indigo-600 to-blue-500"
                                }`}
                                style={{ width: `${Math.min(100, pct)}%` }}
                              />
                            </div>
                          </div>

                          {/* Desktop layout */}
                          <div className="hidden items-center gap-3 sm:grid" style={{ gridTemplateColumns: "1fr 120px 120px 120px 80px" }}>
                            <div className="flex items-center gap-3">
                              <div className="flex-1">
                                <p className="m-0 text-[15px] font-semibold text-slate-950 dark:text-white">{row.category}</p>
                                <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                                  <div
                                    className={`h-full rounded-full transition-all ${
                                      row.tone === "over"
                                        ? "bg-gradient-to-r from-rose-500 to-rose-400"
                                        : row.tone === "warning"
                                        ? "bg-gradient-to-r from-amber-500 to-amber-400"
                                        : "bg-gradient-to-r from-indigo-600 to-blue-500"
                                    }`}
                                    style={{ width: `${Math.min(100, pct)}%` }}
                                  />
                                </div>
                              </div>
                            </div>
                            <p className="m-0 text-right text-[14px] font-semibold tabular-nums text-slate-600 dark:text-slate-300">{formatCurrency(row.budgeted, currency)}</p>
                            <p className={`m-0 text-right text-[14px] font-semibold tabular-nums ${row.tone === "over" ? "text-rose-600 dark:text-rose-400" : "text-slate-700 dark:text-slate-300"}`}>{formatCurrency(row.actual, currency)}</p>
                            <p className={`m-0 text-right text-[14px] font-semibold tabular-nums ${variance >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                              {variance >= 0 ? `+${formatCurrency(variance, currency)}` : `-${formatCurrency(Math.abs(variance), currency)}`}
                            </p>
                            <div className="flex justify-end">
                              <Badge tone={row.tone === "over" ? "danger" : row.tone === "warning" ? "warning" : row.tone === "safe" ? "success" : "default"}>
                                {row.tone === "over" ? "Over" : row.tone === "warning" ? "Near" : row.tone === "safe" ? "OK" : "—"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* ── Set Budgets tab ── */}
        {activeTab === "categories" && (
          <Card className="relative overflow-hidden p-6">
            <div className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-blue-500/8 blur-3xl dark:bg-blue-500/5" />

            <div className="relative">
              <div className="mb-5">
                <h2 className="m-0 text-[20px] font-semibold text-slate-950 dark:text-white">Set Category Budgets</h2>
                <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">Enter the amount you plan to spend per category. Hit Save limits when done.</p>
              </div>

              <div className="grid gap-3">
                {budgetRows.map((item) => {
                  const draftVal = safeNumber(draftLimits[item.category], 0);
                  const pct = draftVal > 0 ? Math.min(100, Math.round((item.actual / draftVal) * 100)) : 0;
                  const variance = draftVal - item.actual;
                  return (
                    <div
                      key={item.category}
                      className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40"
                    >
                      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="mb-1 text-[15px] font-semibold text-slate-950 dark:text-white">{item.category}</p>
                            <Badge tone={item.tone === "over" ? "danger" : item.tone === "warning" ? "warning" : item.tone === "safe" ? "success" : "default"}>
                              {item.tone === "over" ? "Over budget" : item.tone === "warning" ? "Near limit" : item.tone === "safe" ? "On track" : "No budget"}
                            </Badge>
                          </div>

                          {/* Spending info */}
                          <div className="mt-1 flex items-center gap-3 text-[13px]">
                            <span className="text-slate-500 dark:text-slate-400">
                              Spent: <span className={`font-semibold ${item.tone === "over" ? "text-rose-600 dark:text-rose-400" : "text-slate-700 dark:text-slate-300"}`}>{formatCurrency(item.actual, currency)}</span>
                            </span>
                            {draftVal > 0 && (
                              <>
                                <span className="text-slate-300 dark:text-slate-600">·</span>
                                <span className={`font-semibold ${variance >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                                  {variance >= 0 ? `${formatCurrency(variance, currency)} left` : `${formatCurrency(Math.abs(variance), currency)} over`}
                                </span>
                              </>
                            )}
                          </div>

                          {/* Progress bar */}
                          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                            <div
                              className={`h-full rounded-full transition-all ${
                                item.tone === "over"
                                  ? "bg-gradient-to-r from-rose-500 to-rose-400"
                                  : item.tone === "warning"
                                  ? "bg-gradient-to-r from-amber-500 to-amber-400"
                                  : "bg-gradient-to-r from-indigo-600 to-blue-500"
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="w-full md:w-[160px]">
                            <label className="mb-1 block text-[11px] font-medium uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">
                              Budget amount
                            </label>
                            <Input
                              type="number"
                              min="0"
                              step="100"
                              value={draftLimits[item.category] ?? "0"}
                              onChange={(event) =>
                                setDraftLimits((current) => ({
                                  ...current,
                                  [item.category]: event.target.value
                                }))
                              }
                              aria-label={`Budget for ${item.category}`}
                            />
                          </div>
                          {draftVal > 0 && (
                            <span className={`min-w-[40px] text-right text-[13px] font-bold tabular-nums ${
                              item.tone === "over" ? "text-rose-600 dark:text-rose-400"
                              : item.tone === "warning" ? "text-amber-600 dark:text-amber-400"
                              : "text-emerald-600 dark:text-emerald-400"
                            }`}>
                              {pct}%
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Total summary row */}
              <div className="mt-4 rounded-2xl border border-indigo-200/50 bg-indigo-50/50 p-5 dark:border-indigo-800/30 dark:bg-indigo-950/20">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="m-0 text-[14px] font-semibold text-indigo-800 dark:text-indigo-200">Total budgeted</p>
                    <p className="mt-0.5 text-[12px] text-indigo-600 dark:text-indigo-400">
                      Across {budgetRows.length} categories
                    </p>
                  </div>
                  <p className="m-0 text-[22px] font-bold tracking-[-0.04em] text-indigo-700 dark:text-indigo-300">
                    {formatCurrency(
                      budgetRows.reduce((sum, r) => sum + safeNumber(draftLimits[r.category], 0), 0),
                      currency
                    )}
                  </p>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
