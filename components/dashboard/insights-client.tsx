"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { WorkspaceLoading } from "@/components/dashboard/workspace-loading";
import { SignOutButton } from "@/components/sign-out-button";
import { Badge, Card } from "@/components/ui";
import { calculateBudget, calculateEmergencyFund } from "@/lib/budget";
import type { Profile } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useWorkspaceData } from "@/hooks/use-workspace-data";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Banknote,
  BarChart3,
  Calendar,
  CheckCircle2,
  Compass,
  GraduationCap,
  Home,
  Hourglass,
  RotateCcw,
  SlidersHorizontal,
  Lightbulb,
  Scale,
  Shield,
  Sparkles,
  Target,
  Wallet,
  XCircle,
  Zap,
} from "lucide-react";

const tabs = [
  { id: "alerts", label: "Alerts", icon: AlertTriangle },
  { id: "priorities", label: "Priorities", icon: BarChart3 },
  { id: "context", label: "Context", icon: Compass },
  { id: "emergency", label: "Emergency Fund", icon: Shield },
  { id: "scenarios", label: "What-If", icon: SlidersHorizontal },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function InsightsClient({ userId, profile }: { userId: string; profile: Profile }) {
  const { workspace, insights, isHydrated, budget, effectiveProfile, currency, alertsEnabled } = useWorkspaceData({ userId, profile });

  const emergencyFund = calculateEmergencyFund(effectiveProfile);
  const [activeTab, setActiveTab] = useState<TabId>("alerts");

  if (!isHydrated) {
    return (
      <AppShell currentPath="/insights" title="Insights" subtitle="See what needs attention and why." topAction={<SignOutButton />}>
        <WorkspaceLoading message="Loading your latest insights..." />
      </AppShell>
    );
  }

  return (
    <AppShell currentPath="/insights" title="Insights" subtitle="See what needs attention and why." topAction={<SignOutButton />}>
      <div className="space-y-6">
        {!alertsEnabled ? (
          <div className="rounded-[24px] border border-amber-200 bg-amber-50 px-4 py-3 text-[14px] text-amber-800 dark:border-amber-800/40 dark:bg-amber-950/30 dark:text-amber-300" role="alert">
            Alerts are turned off. Turn them back on in{" "}
            <Link href="/settings" className="font-medium underline underline-offset-2">
              Settings
            </Link>
            {" "}to show warnings on the dashboard.
          </div>
        ) : null}

        {/* ── Tab bar ── */}
        <div className="flex gap-1 overflow-x-auto rounded-2xl border border-border bg-white/60 p-1 backdrop-blur-sm dark:border-slate-700/50 dark:bg-slate-800/50">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`group flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-[14px] font-medium transition-all ${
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

        {/* ── Alerts tab ── */}
        {activeTab === "alerts" && (
          <div className="space-y-4">
            {insights.length > 0 ? (
              <div className="grid gap-4 xl:grid-cols-3">
                {insights.map((item) => {
                  const toneColor = item.tone === "warning" ? "amber" : item.tone === "success" ? "emerald" : "indigo";
                  return (
                    <Card key={item.id} className="relative overflow-hidden p-0">
                      <div className={`h-1 w-full ${
                        toneColor === "amber" ? "bg-gradient-to-r from-amber-500 to-amber-400"
                        : toneColor === "emerald" ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                        : "bg-gradient-to-r from-indigo-600 to-blue-500"
                      }`} />
                      <div className="p-5">
                        <div className="mb-3 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                              toneColor === "amber" ? "bg-amber-50 dark:bg-amber-950/30"
                              : toneColor === "emerald" ? "bg-emerald-50 dark:bg-emerald-950/30"
                              : "bg-indigo-50 dark:bg-indigo-950/30"
                            }`}>
                              {toneColor === "amber" ? <AlertTriangle className="h-4 w-4 text-amber-500" />
                              : toneColor === "emerald" ? <Sparkles className="h-4 w-4 text-emerald-500" />
                              : <Zap className="h-4 w-4 text-indigo-500" />}
                            </div>
                            <h3 className="m-0 text-[15px] font-semibold text-slate-950 dark:text-white">{item.title}</h3>
                          </div>
                          <Badge tone={item.tone === "warning" ? "warning" : item.tone === "success" ? "success" : "default"}>{item.tone}</Badge>
                        </div>
                        <p className="mb-2 text-[14px] leading-6 text-slate-600 dark:text-slate-300">{item.body}</p>
                        <p className="m-0 text-[12px] leading-5 text-slate-400 dark:text-slate-500">{item.reason}</p>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/30">
                    <Sparkles className="h-5 w-5 text-emerald-500" />
                  </div>
                  <div>
                    <p className="m-0 text-[16px] font-semibold text-slate-950 dark:text-white">No alerts right now</p>
                    <p className="mt-1 text-[14px] text-slate-500 dark:text-slate-400">
                      {workspace.transactions.length === 0 ? "Add transactions to unlock rule-based alerts." : "Keep logging spending to surface new alerts."}
                    </p>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )}

        {/* ── Priorities tab ── */}
        {activeTab === "priorities" && (
          <Card className="relative overflow-hidden p-6">
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-500/8 blur-3xl dark:bg-indigo-500/5" />
            <div className="relative">
              <div className="mb-5">
                <h2 className="m-0 text-[20px] font-semibold text-slate-950 dark:text-white">Budget Priorities</h2>
                <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">Tuition, living costs, savings, then discretionary spending.</p>
              </div>

              <div className="grid gap-3">
                {budget.ruleSteps.map((step) => (
                  <div key={step.level} className="rounded-2xl border border-border bg-white/60 p-4 dark:border-slate-700/50 dark:bg-slate-800/40">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                          step.status === "allocated" ? "bg-emerald-50 dark:bg-emerald-950/30"
                          : step.status === "adjusted" ? "bg-amber-50 dark:bg-amber-950/30"
                          : step.status === "blocked" ? "bg-slate-100 dark:bg-slate-700"
                          : "bg-rose-50 dark:bg-rose-950/30"
                        }`}>
                          {step.status === "allocated" ? <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                          : step.status === "adjusted" ? <AlertTriangle className="h-4 w-4 text-amber-500" />
                          : step.status === "blocked" ? <Ban className="h-4 w-4 text-slate-400" />
                          : <XCircle className="h-4 w-4 text-rose-500" />}
                        </div>
                        <div>
                          <p className="m-0 text-[15px] font-semibold text-slate-950 dark:text-white">{step.title}</p>
                          <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">{step.detail}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[14px] font-bold tabular-nums text-slate-950 dark:text-white">{formatCurrency(step.allocated, currency)}</span>
                        <Badge tone={step.status === "alert" ? "danger" : step.status === "adjusted" ? "warning" : "default"}>{step.status}</Badge>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Context modifiers */}
              {budget.contextModifiers.length > 0 && (
                <div className="mt-5 rounded-2xl border border-indigo-200/50 bg-indigo-50/50 p-4 dark:border-indigo-800/30 dark:bg-indigo-950/20">
                  <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-indigo-600 dark:text-indigo-400">Active modifiers</p>
                  <ul className="m-0 list-none space-y-1 p-0">
                    {budget.contextModifiers.map((mod, idx) => (
                      <li key={idx} className="text-[13px] leading-6 text-indigo-700 dark:text-indigo-300">{mod}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Suggested actions */}
              {budget.recommendedActions.length > 0 && (
                <div className="mt-5">
                  <p className="mb-3 flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                    <Lightbulb className="h-4 w-4 text-amber-500" />
                    Suggested actions
                  </p>
                  <div className="grid gap-2">
                    {budget.recommendedActions.slice(0, 4).map((action) => (
                      <div key={action} className="flex items-start gap-2 rounded-xl border border-border bg-white/60 px-4 py-3 dark:border-slate-700/50 dark:bg-slate-800/40">
                        <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-500" />
                        <span className="text-[14px] leading-6 text-slate-700 dark:text-slate-300">{action}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
        )}

        {/* ── Context tab ── */}
        {activeTab === "context" && (
          <Card className="relative overflow-hidden p-6">
            <div className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-blue-500/8 blur-3xl dark:bg-blue-500/5" />
            <div className="relative">
              <div className="mb-5">
                <h2 className="m-0 text-[20px] font-semibold text-slate-950 dark:text-white">Current Context</h2>
                <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">These settings shape current recommendations.</p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { label: "Living situation", value: effectiveProfile.living_situation, Icon: Home, color: "text-indigo-500" },
                  { label: "Term stage", value: effectiveProfile.semester_phase, Icon: Calendar, color: "text-blue-500" },
                  { label: "Income type", value: effectiveProfile.income_type, Icon: Wallet, color: "text-emerald-500" },
                  { label: "Tuition due", value: budget.tuitionCountdown.dueDateLabel, Icon: GraduationCap, color: "text-violet-500" },
                  { label: "Semester progress", value: `${budget.semesterProgress.percent}% complete`, Icon: BarChart3, color: "text-amber-500" },
                  { label: "Current goal", value: workspace.goals[0]?.title ?? "No goal set", Icon: Target, color: "text-rose-500" }
                ].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-border bg-white/60 p-4 dark:border-slate-700/50 dark:bg-slate-800/40">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-700">
                        <item.Icon className={`h-4 w-4 ${item.color}`} />
                      </div>
                      <div>
                        <p className="mb-1 text-[12px] font-medium uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">{item.label}</p>
                        <p className="m-0 text-[15px] font-semibold text-slate-950 dark:text-white">{item.value}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <Link href="/settings" className="inline-flex items-center gap-1.5 text-[14px] font-medium text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300">
                  Update settings <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </Card>
        )}

        {/* ── Emergency Fund tab ── */}
        {activeTab === "emergency" && (
          <Card className="relative overflow-hidden p-6">
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-emerald-500/8 blur-3xl dark:bg-emerald-500/5" />
            <div className="relative">
              <div className="mb-5">
                <h2 className="m-0 text-[20px] font-semibold text-slate-950 dark:text-white">Emergency Fund</h2>
                <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">How long could you cover essentials without income?</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/30">
                    <Banknote className="h-4 w-4 text-rose-500" />
                  </div>
                  <p className="mb-1 text-[12px] font-medium uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">Monthly essentials</p>
                  <p className="m-0 text-[22px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">{formatCurrency(emergencyFund.monthlyEssentials, currency)}</p>
                </div>

                <div className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40">
                  <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                    <Shield className="h-4 w-4 text-emerald-500" />
                  </div>
                  <p className="mb-1 text-[12px] font-medium uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">Recommended (3 mo)</p>
                  <p className="m-0 text-[22px] font-bold tracking-[-0.04em] text-emerald-600 dark:text-emerald-400">{formatCurrency(emergencyFund.recommendedFund, currency)}</p>
                </div>

                <div className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40">
                  <div className="mb-2 flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/30">
                      <Hourglass className="h-4 w-4 text-blue-500" />
                    </div>
                    <Badge tone={emergencyFund.monthsCovered <= 3 ? "warning" : "success"}>{emergencyFund.fundLabel}</Badge>
                  </div>
                  <p className="mb-1 text-[12px] font-medium uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">Months covered</p>
                  <p className="m-0 text-[22px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">{emergencyFund.monthsCovered} months</p>
                </div>
              </div>
            </div>
          </Card>
        )}



        {/* ── Scenarios tab — Interactive What-If Simulator ── */}
        {activeTab === "scenarios" && (
          <ScenarioSimulator
            effectiveProfile={effectiveProfile}
            currency={currency}
          />
        )}
      </div>
    </AppShell>
  );
}

/* ─────────────────────────────────────────────────────
   Interactive What-If Scenario Simulator
   ───────────────────────────────────────────────────── */

interface SliderDef {
  key: string;
  label: string;
  icon: React.ElementType;
  min: number;
  max: number;
  step: number;
  unit: string;
  color: string;
}

const sliders: SliderDef[] = [
  { key: "income", label: "Monthly Income", icon: Wallet, min: -50, max: 50, step: 5, unit: "%", color: "accent-indigo-600 dark:accent-indigo-400" },
  { key: "food", label: "Food Budget", icon: Banknote, min: -50, max: 50, step: 5, unit: "%", color: "accent-emerald-500 dark:accent-emerald-400" },
  { key: "transport", label: "Transport", icon: ArrowRight, min: -50, max: 50, step: 5, unit: "%", color: "accent-blue-500 dark:accent-blue-400" },
  { key: "tuition", label: "Tuition Fees", icon: GraduationCap, min: -30, max: 50, step: 5, unit: "%", color: "accent-violet-500 dark:accent-violet-400" },
  { key: "savings", label: "Savings Goal", icon: Target, min: -10, max: 15, step: 1, unit: "pp", color: "accent-amber-500 dark:accent-amber-400" },
];

const presets: { label: string; values: Record<string, number> }[] = [
  { label: "Tight Month", values: { income: -20, food: -15, transport: -10, tuition: 0, savings: -3 } },
  { label: "Tuition Hike", values: { income: 0, food: 0, transport: 0, tuition: 20, savings: 0 } },
  { label: "Savings Push", values: { income: 0, food: -10, transport: -10, tuition: 0, savings: 5 } },
  { label: "Emergency", values: { income: -30, food: -20, transport: -25, tuition: 10, savings: -5 } },
];

function ScenarioSimulator({ effectiveProfile, currency }: { effectiveProfile: Profile; currency: string }) {
  const [adjustments, setAdjustments] = useState<Record<string, number>>({ income: 0, food: 0, transport: 0, tuition: 0, savings: 0 });

  const currentBudget = useMemo(() => calculateBudget(effectiveProfile), [effectiveProfile]);

  const simulatedBudget = useMemo(() => {
    const modified: Profile = {
      ...effectiveProfile,
      monthly_income: Math.max(0, effectiveProfile.monthly_income * (1 + adjustments.income / 100)),
      food_budget: Math.max(0, effectiveProfile.food_budget * (1 + adjustments.food / 100)),
      transport_budget: Math.max(0, effectiveProfile.transport_budget * (1 + adjustments.transport / 100)),
      tuition_fees: Math.max(0, effectiveProfile.tuition_fees * (1 + adjustments.tuition / 100)),
      savings_goal_percent: Math.max(0, Math.min(50, effectiveProfile.savings_goal_percent + adjustments.savings)),
    };
    return calculateBudget(modified);
  }, [effectiveProfile, adjustments]);

  const handleReset = () => setAdjustments({ income: 0, food: 0, transport: 0, tuition: 0, savings: 0 });
  const isModified = Object.values(adjustments).some((v) => v !== 0);

  const comparisons = [
    { label: "Academic", current: currentBudget.academicObligations, simulated: simulatedBudget.academicObligations, color: "from-violet-500 to-violet-400" },
    { label: "Essentials", current: currentBudget.essentials, simulated: simulatedBudget.essentials, color: "from-blue-500 to-blue-400" },
    { label: "Savings", current: currentBudget.savingsAllocated, simulated: simulatedBudget.savingsAllocated, color: "from-emerald-500 to-emerald-400" },
    { label: "Discretionary", current: currentBudget.discretionaryBalance, simulated: simulatedBudget.discretionaryBalance, color: "from-amber-500 to-amber-400" },
    { label: "Remaining", current: currentBudget.remainingBalance, simulated: simulatedBudget.remainingBalance, color: "from-indigo-600 to-blue-500" },
  ];

  // Donut chart data
  const donutSegments = [
    { label: "Academic", value: simulatedBudget.academicObligations, cls: "text-violet-500" },
    { label: "Essentials", value: simulatedBudget.essentials, cls: "text-blue-500" },
    { label: "Savings", value: simulatedBudget.savingsAllocated, cls: "text-emerald-500" },
    { label: "Discretionary", value: simulatedBudget.discretionaryBalance, cls: "text-amber-500" },
  ];
  const donutTotal = Math.max(1, donutSegments.reduce((s, d) => s + d.value, 0));

  return (
    <Card className="relative overflow-hidden p-6">
      <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-violet-500/8 blur-3xl dark:bg-violet-500/5" />
      <div className="relative">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="m-0 text-[20px] font-semibold text-slate-950 dark:text-white">What-If Simulator</h2>
            <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">Adjust sliders to see how changes affect your budget in real time.</p>
          </div>
          {isModified && (
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-[13px] font-medium text-slate-500 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          )}
        </div>

        {/* Presets */}
        <div className="mb-6 flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => setAdjustments(p.values)}
              className="rounded-xl border border-border bg-white/60 px-3 py-1.5 text-[12px] font-semibold text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/30 dark:hover:text-indigo-400"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid gap-8 xl:grid-cols-[1fr_1fr]">
          {/* Left: Sliders */}
          <div className="space-y-5">
            {sliders.map((s) => {
              const val = adjustments[s.key] ?? 0;
              return (
                <div key={s.key} className="rounded-2xl border border-border bg-white/60 p-4 dark:border-slate-700/50 dark:bg-slate-800/40">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <s.icon className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                      <span className="text-[13px] font-medium text-slate-700 dark:text-slate-300">{s.label}</span>
                    </div>
                    <span className={`min-w-[52px] text-right text-[14px] font-bold tabular-nums ${val > 0 ? "text-emerald-600 dark:text-emerald-400" : val < 0 ? "text-rose-600 dark:text-rose-400" : "text-slate-500 dark:text-slate-400"}`}>
                      {val > 0 ? "+" : ""}{val}{s.unit}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={val}
                    onChange={(e) => setAdjustments((prev) => ({ ...prev, [s.key]: Number(e.target.value) }))}
                    className={`w-full cursor-pointer ${s.color}`}
                  />
                  <div className="mt-1 flex justify-between text-[11px] text-slate-400 dark:text-slate-500">
                    <span>{s.min > 0 ? "+" : ""}{s.min}{s.unit}</span>
                    <span>0</span>
                    <span>+{s.max}{s.unit}</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right: Results */}
          <div className="space-y-5">
            {/* Status badge */}
            <div className="flex items-center gap-3">
              <Badge tone={simulatedBudget.isInsufficient ? "danger" : simulatedBudget.statusLabel === "Needs Adjustment" ? "warning" : "success"}>
                {simulatedBudget.statusLabel}
              </Badge>
              <span className="text-[13px] text-slate-500 dark:text-slate-400">
                Simulated income: <span className="font-semibold text-slate-950 dark:text-white">{formatCurrency(simulatedBudget.income, currency)}</span>
              </span>
            </div>

            {/* Allocation comparison */}
            <div className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40">
              <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">Allocations vs Current</p>
              <div className="space-y-3">
                {comparisons.map((c) => {
                  const diff = c.simulated - c.current;
                  const pctOfIncome = simulatedBudget.income > 0 ? Math.round((c.simulated / simulatedBudget.income) * 100) : 0;
                  return (
                    <div key={c.label}>
                      <div className="mb-1 flex items-center justify-between text-[13px]">
                        <span className="font-medium text-slate-700 dark:text-slate-300">{c.label}</span>
                        <div className="flex items-center gap-2">
                          <span className="font-bold tabular-nums text-slate-950 dark:text-white">{formatCurrency(c.simulated, currency)}</span>
                          {diff !== 0 && (
                            <span className={`text-[11px] font-semibold tabular-nums ${diff > 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                              {diff > 0 ? "+" : ""}{formatCurrency(diff, currency)}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${c.color} transition-all`}
                          style={{ width: `${Math.min(100, pctOfIncome)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Donut chart */}
            <div className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40">
              <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">Allocation Split</p>
              <div className="flex items-center gap-6">
                <div className="relative flex h-[100px] w-[100px] shrink-0 items-center justify-center">
                  <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                    {(() => {
                      let offset = 0;
                      return donutSegments.map((seg) => {
                        const pct = (seg.value / donutTotal) * 100;
                        const dashArray = `${pct * 2.513} 251.3`;
                        const el = (
                          <circle
                            key={seg.label}
                            cx="50" cy="50" r="40" fill="none" strokeWidth="8" strokeLinecap="round"
                            strokeDasharray={dashArray}
                            strokeDashoffset={-offset * 2.513}
                            className={seg.cls}
                            stroke="currentColor"
                          />
                        );
                        offset += pct;
                        return el;
                      });
                    })()}
                  </svg>
                  <span className="absolute text-[14px] font-bold text-slate-950 dark:text-white">
                    {formatCurrency(donutTotal, currency)}
                  </span>
                </div>
                <div className="flex-1 space-y-2">
                  {donutSegments.map((seg) => (
                    <div key={seg.label} className="flex items-center justify-between text-[13px]">
                      <div className="flex items-center gap-2">
                        <div className={`h-2.5 w-2.5 rounded-full ${seg.cls.replace("text-", "bg-")}`} />
                        <span className="text-slate-600 dark:text-slate-400">{seg.label}</span>
                      </div>
                      <span className="font-semibold tabular-nums text-slate-950 dark:text-white">
                        {Math.round((seg.value / donutTotal) * 100)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Outcome summary */}
            <div className={`rounded-2xl border p-4 ${
              simulatedBudget.isInsufficient
                ? "border-rose-200/50 bg-rose-50/50 dark:border-rose-800/30 dark:bg-rose-950/20"
                : "border-emerald-200/50 bg-emerald-50/50 dark:border-emerald-800/30 dark:bg-emerald-950/20"
            }`}>
              <p className={`mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] ${
                simulatedBudget.isInsufficient ? "text-rose-600 dark:text-rose-400" : "text-emerald-600 dark:text-emerald-400"
              }`}>
                {simulatedBudget.isInsufficient ? "Warning" : "Outcome"}
              </p>
              <p className={`m-0 text-[14px] leading-6 ${
                simulatedBudget.isInsufficient ? "text-rose-700 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"
              }`}>
                {simulatedBudget.isInsufficient
                  ? "This scenario puts your budget at risk. Academic obligations or essentials can't be fully covered. Consider reducing adjustments or finding additional income."
                  : simulatedBudget.savingsAllocated < simulatedBudget.savingsTarget
                    ? `Your savings goal is partially met (${formatCurrency(simulatedBudget.savingsAllocated, currency)} of ${formatCurrency(simulatedBudget.savingsTarget, currency)}). Higher-priority categories take precedence.`
                    : `Budget is balanced. All priorities are covered with ${formatCurrency(simulatedBudget.discretionaryBalance, currency)} available for discretionary spending.`
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
