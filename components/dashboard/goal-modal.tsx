"use client";

import { useEffect, useMemo, useState } from "react";
import { Target, X } from "lucide-react";
import { Button, Input } from "@/components/ui";
import type { WorkspaceGoal } from "@/lib/types";

export function GoalModal({
  open,
  initialGoal,
  onClose,
  onSubmit
}: {
  open: boolean;
  initialGoal?: WorkspaceGoal | null;
  onClose: () => void;
  onSubmit: (values: Omit<WorkspaceGoal, "id">) => void;
}) {
  const seed = useMemo(
    () => ({
      title: initialGoal?.title ?? "",
      targetAmount: initialGoal ? String(initialGoal.targetAmount) : "",
      currentAmount: initialGoal ? String(initialGoal.currentAmount) : "",
      deadline: initialGoal?.deadline ?? ""
    }),
    [initialGoal]
  );

  const [title, setTitle] = useState(seed.title);
  const [targetAmount, setTargetAmount] = useState(seed.targetAmount);
  const [currentAmount, setCurrentAmount] = useState(seed.currentAmount);
  const [deadline, setDeadline] = useState(seed.deadline);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setTitle(seed.title);
    setTargetAmount(seed.targetAmount);
    setCurrentAmount(seed.currentAmount);
    setDeadline(seed.deadline);
    setError(null);
  }, [seed, open]);

  // Escape to close
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  function handleSubmit() {
    const target = Number(targetAmount);
    const current = Number(currentAmount || 0);

    if (!title.trim()) {
      setError("Add a goal name so it is easy to track.");
      return;
    }

    if (!Number.isFinite(target) || target <= 0) {
      setError("Enter a valid target amount.");
      return;
    }

    onSubmit({
      title: title.trim(),
      targetAmount: target,
      currentAmount: Number.isFinite(current) ? current : 0,
      deadline
    });

    setTitle("");
    setTargetAmount("");
    setCurrentAmount("");
    setDeadline("");
    setError(null);
    onClose();
  }

  const pct = Number(targetAmount) > 0 ? Math.min(100, Math.round((Number(currentAmount || 0) / Number(targetAmount)) * 100)) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      {/* Modal */}
      <div className="relative w-full max-w-lg animate-[fadeInScale_0.2s_ease-out] rounded-[28px] border border-white/50 bg-white/95 shadow-[0_40px_80px_rgba(15,23,42,0.2)] backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/95 dark:shadow-[0_40px_80px_rgba(0,0,0,0.4)]">
        {/* Colored top bar */}
        <div className="h-1 w-full rounded-t-[28px] bg-gradient-to-r from-indigo-600 to-blue-500" />

        <div className="p-7">
          {/* Header */}
          <div className="mb-6 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/30">
                <Target className="h-5 w-5 text-indigo-500" />
              </div>
              <div>
                <p className="mb-0.5 text-[13px] uppercase tracking-[0.1em] text-indigo-500 dark:text-indigo-400">Savings goal</p>
                <h3 className="m-0 text-[22px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">
                  {initialGoal ? "Edit goal" : "Create a goal"}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:border-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300"
              aria-label="Close modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">Goal title</label>
              <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Emergency buffer, next semester deposit..." />
            </div>

            {/* Target with slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">Target amount</label>
                <span className="text-[13px] font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                  {Number(targetAmount) > 0 ? Number(targetAmount).toLocaleString() : "0"}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="100000"
                step="500"
                value={Number(targetAmount) || 0}
                onChange={(event) => setTargetAmount(event.target.value)}
                className="w-full cursor-pointer accent-indigo-600 dark:accent-indigo-400"
                aria-label="Target amount slider"
              />
              <Input type="number" min="0" step="0.01" value={targetAmount} onChange={(event) => setTargetAmount(event.target.value)} placeholder="Or type exact amount" />
            </div>

            {/* Current saved with slider */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">Current saved</label>
                <span className="text-[13px] font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {Number(currentAmount) > 0 ? Number(currentAmount).toLocaleString() : "0"}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max={Number(targetAmount) > 0 ? Number(targetAmount) : 100000}
                step="100"
                value={Number(currentAmount) || 0}
                onChange={(event) => setCurrentAmount(event.target.value)}
                className="w-full cursor-pointer accent-emerald-500 dark:accent-emerald-400"
                aria-label="Saved amount slider"
              />
              <Input type="number" min="0" step="0.01" value={currentAmount} onChange={(event) => setCurrentAmount(event.target.value)} placeholder="0" />
            </div>

            {/* Live progress preview */}
            {Number(targetAmount) > 0 && (
              <div className="rounded-2xl border border-border bg-slate-50/80 p-4 dark:border-slate-700/50 dark:bg-slate-800/50">
                <div className="mb-2 flex items-center justify-between text-[13px]">
                  <span className="font-medium text-slate-600 dark:text-slate-400">Progress</span>
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">{pct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-600">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-blue-500 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">Deadline</label>
              <Input type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} />
            </div>
          </div>

          {error ? <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-[14px] text-rose-700 dark:bg-rose-950/30 dark:text-rose-300" role="alert">{error}</p> : null}

          <div className="mt-6 flex items-center justify-end gap-3 border-t border-border pt-5 dark:border-slate-700/50">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSubmit}>
              {initialGoal ? "Save changes" : "Save goal"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
