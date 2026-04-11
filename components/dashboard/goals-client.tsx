"use client";

import { useState } from "react";
import { AppShell } from "@/components/app-shell";
import { EmptyState, EmptyStateButton } from "@/components/dashboard/empty-state";
import { GoalModal } from "@/components/dashboard/goal-modal";
import { WorkspaceLoading } from "@/components/dashboard/workspace-loading";
import { SignOutButton } from "@/components/sign-out-button";
import { Badge, Button, Card } from "@/components/ui";
import type { Profile, WorkspaceGoal } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useWorkspaceData } from "@/hooks/use-workspace-data";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  Target,
  Trash2,
  TrendingUp,
  Zap,
} from "lucide-react";

function getStatusInfo(pct: number, goal: WorkspaceGoal) {
  if (pct >= 100) return { label: "Completed", tone: "success" as const, icon: CheckCircle2, color: "emerald" };
  if (goal.deadline && new Date(goal.deadline) < new Date() && pct < 100) return { label: "Behind", tone: "danger" as const, icon: Clock, color: "rose" };
  if (pct >= 60) return { label: "On track", tone: "warning" as const, icon: TrendingUp, color: "amber" };
  return { label: "Building", tone: "default" as const, icon: Zap, color: "indigo" };
}

function daysUntil(dateStr: string) {
  const diff = Math.ceil((new Date(dateStr).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return diff;
}

export function GoalsClient({ userId, profile }: { userId: string; profile: Profile }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<WorkspaceGoal | null>(null);
  const { workspace, addGoal, updateGoal, deleteGoal, lastMessage, clearMessage, isHydrated, currency, effectiveProfile } = useWorkspaceData({
    userId,
    profile
  });

  if (!isHydrated) {
    return (
      <AppShell currentPath="/goals" title="Goals" subtitle="Track savings goals with realistic student targets." topAction={<SignOutButton />}>
        <WorkspaceLoading message="Loading your savings goals..." />
      </AppShell>
    );
  }

  const totalSaved = workspace.goals.reduce((sum, g) => sum + g.currentAmount, 0);
  const totalTarget = workspace.goals.reduce((sum, g) => sum + g.targetAmount, 0);
  const completedCount = workspace.goals.filter(g => g.targetAmount > 0 && g.currentAmount >= g.targetAmount).length;

  return (
    <AppShell
      currentPath="/goals"
      title="Goals"
      subtitle="Track one or more savings goals."
      topAction={
        <div className="flex items-center gap-3">
          <Button onClick={() => setOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            New goal
          </Button>
          <SignOutButton />
        </div>
      }
    >
      <div className="space-y-6">
        {lastMessage ? (
          <div className="rounded-[24px] border border-emerald-200 bg-emerald-50 px-4 py-3 text-[14px] text-emerald-700 dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-300">
            <div className="flex items-center justify-between gap-3">
              <span>{lastMessage}</span>
              <button type="button" onClick={clearMessage} className="font-medium">
                Dismiss
              </button>
            </div>
          </div>
        ) : null}

        {/* ── Summary strip ── */}
        {workspace.goals.length > 0 && (
          <section className="grid gap-4 md:grid-cols-3" aria-label="Goals summary">
            <Card className="relative overflow-hidden p-5">
              <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-500/8 blur-2xl dark:bg-indigo-500/5" />
              <div className="relative">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/30">
                    <Target className="h-4 w-4 text-indigo-500" />
                  </div>
                  <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Total Target</p>
                </div>
                <p className="m-0 text-[26px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">{formatCurrency(totalTarget, currency)}</p>
              </div>
            </Card>

            <Card className="relative overflow-hidden p-5">
              <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-emerald-500/8 blur-2xl dark:bg-emerald-500/5" />
              <div className="relative">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                    <TrendingUp className="h-4 w-4 text-emerald-500" />
                  </div>
                  <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Total Saved</p>
                </div>
                <p className="m-0 text-[26px] font-bold tracking-[-0.04em] text-emerald-600 dark:text-emerald-400">{formatCurrency(totalSaved, currency)}</p>
              </div>
            </Card>

            <Card className="relative overflow-hidden p-5">
              <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-blue-500/8 blur-2xl dark:bg-blue-500/5" />
              <div className="relative">
                <div className="mb-3 flex items-center gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/30">
                    <CheckCircle2 className="h-4 w-4 text-blue-500" />
                  </div>
                  <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Completed</p>
                </div>
                <p className="m-0 text-[26px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">
                  {completedCount}<span className="text-[16px] font-medium text-slate-400 dark:text-slate-500"> / {workspace.goals.length}</span>
                </p>
              </div>
            </Card>
          </section>
        )}

        {/* ── Goal cards ── */}
        {workspace.goals.length > 0 ? (
          <div className="grid gap-5 lg:grid-cols-2">
            {workspace.goals.map((goal) => {
              const pct = goal.targetAmount > 0 ? Math.round((goal.currentAmount / goal.targetAmount) * 100) : 0;
              const status = getStatusInfo(pct, goal);
              const StatusIcon = status.icon;
              const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
              const days = goal.deadline ? daysUntil(goal.deadline) : null;

              return (
                <Card key={goal.id} className="relative overflow-hidden p-0">
                  {/* Top colored accent bar */}
                  <div className={`h-1 w-full ${
                    status.color === "emerald" ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                    : status.color === "rose" ? "bg-gradient-to-r from-rose-500 to-rose-400"
                    : status.color === "amber" ? "bg-gradient-to-r from-amber-500 to-amber-400"
                    : "bg-gradient-to-r from-indigo-600 to-blue-500"
                  }`} />

                  <div className="p-6">
                    {/* Header */}
                    <div className="mb-4 flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                          status.color === "emerald" ? "bg-emerald-50 dark:bg-emerald-950/30"
                          : status.color === "rose" ? "bg-rose-50 dark:bg-rose-950/30"
                          : status.color === "amber" ? "bg-amber-50 dark:bg-amber-950/30"
                          : "bg-indigo-50 dark:bg-indigo-950/30"
                        }`}>
                          <StatusIcon className={`h-5 w-5 ${
                            status.color === "emerald" ? "text-emerald-500"
                            : status.color === "rose" ? "text-rose-500"
                            : status.color === "amber" ? "text-amber-500"
                            : "text-indigo-500"
                          }`} />
                        </div>
                        <div>
                          <h2 className="m-0 text-[18px] font-bold text-slate-950 dark:text-white">{goal.title}</h2>
                          <div className="mt-0.5 flex items-center gap-2 text-[13px] text-slate-500 dark:text-slate-400">
                            <CalendarClock className="h-3.5 w-3.5" />
                            {goal.deadline
                              ? days !== null && days >= 0
                                ? `${days} days left`
                                : "Past deadline"
                              : "No deadline"}
                          </div>
                        </div>
                      </div>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </div>

                    {/* Circular progress + stats */}
                    <div className="mb-5 flex items-center gap-6">
                      {/* SVG ring */}
                      <div className="relative flex h-[80px] w-[80px] shrink-0 items-center justify-center">
                        <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
                          <circle cx="40" cy="40" r="34" fill="none" stroke="currentColor" strokeWidth="6" className="text-slate-100 dark:text-slate-700" />
                          <circle
                            cx="40" cy="40" r="34" fill="none" strokeWidth="6" strokeLinecap="round"
                            strokeDasharray={`${Math.min(pct, 100) * 2.136} 213.6`}
                            className={
                              status.color === "emerald" ? "text-emerald-500"
                              : status.color === "rose" ? "text-rose-500"
                              : status.color === "amber" ? "text-amber-500"
                              : "text-indigo-500"
                            }
                            stroke="currentColor"
                          />
                        </svg>
                        <span className="absolute text-[18px] font-bold text-slate-950 dark:text-white">{Math.min(pct, 100)}%</span>
                      </div>

                      {/* Stats */}
                      <div className="flex-1 space-y-2">
                        <div className="flex items-baseline justify-between">
                          <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">Saved</span>
                          <span className="text-[15px] font-bold tabular-nums text-emerald-600 dark:text-emerald-400">{formatCurrency(goal.currentAmount, currency)}</span>
                        </div>
                        <div className="flex items-baseline justify-between">
                          <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">Target</span>
                          <span className="text-[15px] font-bold tabular-nums text-slate-950 dark:text-white">{formatCurrency(goal.targetAmount, currency)}</span>
                        </div>
                        {remaining > 0 && (
                          <div className="flex items-baseline justify-between">
                            <span className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">Remaining</span>
                            <span className="text-[15px] font-bold tabular-nums text-slate-500 dark:text-slate-400">{formatCurrency(remaining, currency)}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mb-5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                      <div
                        className={`h-full rounded-full transition-all ${
                          status.color === "emerald" ? "bg-gradient-to-r from-emerald-500 to-emerald-400"
                          : status.color === "rose" ? "bg-gradient-to-r from-rose-500 to-rose-400"
                          : status.color === "amber" ? "bg-gradient-to-r from-amber-500 to-amber-400"
                          : "bg-gradient-to-r from-indigo-600 to-blue-500"
                        }`}
                        style={{ width: `${Math.min(pct, 100)}%` }}
                      />
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => setEditing(goal)}
                        className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-medium text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 dark:text-slate-400 dark:hover:bg-indigo-950/30 dark:hover:text-indigo-400"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteGoal(goal.id)}
                        className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-medium text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title="No savings goal set"
            description={`Create a goal for your ${effectiveProfile.semester_phase === "Exam period" ? "exam period" : "next student milestone"}.`}
            action={<EmptyStateButton onClick={() => setOpen(true)}>Create your first goal</EmptyStateButton>}
          />
        )}
      </div>
      <GoalModal open={open} onClose={() => setOpen(false)} onSubmit={addGoal} />
      <GoalModal
        open={editing !== null}
        initialGoal={editing}
        onClose={() => setEditing(null)}
        onSubmit={(goal) => {
          if (editing) {
            updateGoal(editing.id, goal);
          }
          setEditing(null);
        }}
      />
    </AppShell>
  );
}
