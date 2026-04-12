"use client";

import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { Button, Input, Select, Textarea } from "@/components/ui";
import { studentCategories } from "@/lib/mock-data";
import type { RecurrenceInterval, WorkspaceTransaction } from "@/lib/types";

type TransactionFormValues = {
  title: string;
  description: string;
  type: "income" | "expense";
  amount: string;
  category: string;
  date: string;
  is_recurring: boolean;
  recurrence_interval: RecurrenceInterval | "";
};

function initialValues(mode: "income" | "expense"): TransactionFormValues {
  return {
    title: "",
    description: "",
    type: mode,
    amount: "",
    category: mode === "income" ? "Income" : "Food",
    date: new Date().toISOString().slice(0, 10),
    is_recurring: false,
    recurrence_interval: ""
  };
}

export function TransactionModal({
  open,
  mode,
  initialTransaction,
  onClose,
  onSubmit
}: {
  open: boolean;
  mode: "income" | "expense";
  initialTransaction?: WorkspaceTransaction | null;
  onClose: () => void;
  onSubmit: (values: Omit<WorkspaceTransaction, "id">) => void;
}) {
  const seed = useMemo(() => {
    if (!initialTransaction) {
      return initialValues(mode);
    }

    return {
      title: initialTransaction.title,
      description: initialTransaction.description,
      type: initialTransaction.type,
      amount: String(initialTransaction.amount),
      category: initialTransaction.category,
      date: initialTransaction.date,
      is_recurring: initialTransaction.is_recurring ?? false,
      recurrence_interval: (initialTransaction.recurrence_interval ?? "") as RecurrenceInterval | ""
    };
  }, [initialTransaction, mode]);

  const [values, setValues] = useState<TransactionFormValues>(seed);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setValues(seed);
    setError(null);
  }, [seed, open]);

  // Trap focus in modal
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  function update<K extends keyof TransactionFormValues>(key: K, value: TransactionFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit() {
    const amount = Number(values.amount);
    if (!values.title.trim()) {
      setError("Add a title so the transaction is easy to recognise.");
      return;
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid amount greater than zero.");
      return;
    }

    onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      type: values.type,
      amount,
      category: values.type === "income" ? "Income" : values.category,
      date: values.date,
      is_recurring: values.is_recurring,
      recurrence_interval: values.is_recurring && values.recurrence_interval ? values.recurrence_interval as RecurrenceInterval : null
    });

    setValues(initialValues(mode));
    setError(null);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={initialTransaction ? "Edit transaction" : values.type === "income" ? "Add income" : "Add expense"}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      {/* Modal */}
      <div className="relative w-full max-w-3xl animate-[fadeInScale_0.2s_ease-out] rounded-[28px] border border-white/50 bg-white/95 shadow-[0_40px_80px_rgba(15,23,42,0.2)] backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/95 dark:shadow-[0_40px_80px_rgba(0,0,0,0.4)] md:overflow-hidden">
        <div className="grid md:grid-cols-2">
          {/* ── Left panel — context ── */}
          <div className="relative overflow-hidden bg-[linear-gradient(135deg,#eef2ff,#f8fbff)] p-7 dark:bg-[linear-gradient(135deg,rgba(99,102,241,0.08),rgba(30,41,59,0.95))]">
            {/* Decorative orb */}
            <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/10" />

            <div className="relative">
              <p className="mb-2 text-[13px] uppercase tracking-[0.1em] text-indigo-500 dark:text-indigo-400">
                {initialTransaction ? "Update entry" : values.type === "income" ? "Add income" : "Add expense"}
              </p>
              <h3 className="m-0 text-[26px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">
                {initialTransaction ? "Edit transaction" : values.type === "income" ? "Record incoming money" : "Record a new expense"}
              </h3>
              <p className="mt-3 text-[14px] leading-6 text-slate-500 dark:text-slate-400">
                {values.type === "income"
                  ? "Track salary, allowance, freelance, or any incoming funds to keep your balance accurate."
                  : "Log spending so your budget engine can detect risks and suggest adjustments in real time."}
              </p>

              {/* Recurring toggle — visually belongs in the context panel */}
              <div className="mt-6 rounded-[16px] border border-white/60 bg-white/70 p-4 dark:border-slate-700/50 dark:bg-slate-800/50">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="mb-1 text-[14px] font-medium text-slate-900 dark:text-slate-200">Recurring transaction</p>
                    <p className="m-0 text-[13px] leading-6 text-slate-500 dark:text-slate-400">Mark if this repeats regularly (e.g. monthly salary, weekly groceries).</p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={values.is_recurring}
                    aria-label="Toggle recurring transaction"
                    onClick={() => update("is_recurring", !values.is_recurring)}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                      values.is_recurring ? "bg-indigo-600 dark:bg-indigo-500" : "bg-slate-300 dark:bg-slate-600"
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform ${
                        values.is_recurring ? "translate-x-6" : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
                {values.is_recurring && (
                  <div className="mt-3 space-y-2">
                    <label htmlFor="tx-recurrence" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">Frequency</label>
                    <Select
                      id="tx-recurrence"
                      value={values.recurrence_interval}
                      onChange={(event) => update("recurrence_interval", event.target.value as RecurrenceInterval | "")}
                      aria-label="Recurrence interval"
                    >
                      <option value="">Select interval</option>
                      <option value="weekly">Weekly</option>
                      <option value="fortnightly">Fortnightly</option>
                      <option value="monthly">Monthly</option>
                      <option value="semesterly">Semesterly</option>
                    </Select>
                  </div>
                )}
              </div>

              {/* Description in left panel */}
              <div className="mt-4 space-y-2">
                <label htmlFor="tx-description" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">Description</label>
                <Textarea id="tx-description" value={values.description} onChange={(event) => update("description", event.target.value)} placeholder="Optional notes for this entry" aria-label="Transaction description" />
              </div>
            </div>
          </div>

          {/* ── Right panel — form fields ── */}
          <div className="p-7">
            <div className="flex items-start justify-between">
              <p className="mb-4 text-[13px] font-medium uppercase tracking-[0.1em] text-slate-400 dark:text-slate-500">Details</p>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:border-slate-700 dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                aria-label="Close modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="tx-title" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">Title</label>
                <Input id="tx-title" value={values.title} onChange={(event) => update("title", event.target.value)} placeholder="Groceries, salary, tuition..." aria-label="Transaction title" />
              </div>

              {/* Amount with slider + input */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label htmlFor="tx-amount" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">Amount</label>
                  <span className="text-[13px] font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                    {Number(values.amount) > 0 ? Number(values.amount).toLocaleString() : "0"}
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="50000"
                  step="100"
                  value={Number(values.amount) || 0}
                  onChange={(event) => update("amount", event.target.value)}
                  className="w-full cursor-pointer accent-indigo-600 dark:accent-indigo-400"
                  aria-label="Amount slider"
                />
                <Input
                  id="tx-amount"
                  type="number"
                  min="0"
                  step="0.01"
                  value={values.amount}
                  onChange={(event) => update("amount", event.target.value)}
                  placeholder="Or type exact amount"
                  aria-label="Transaction amount"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="tx-date" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">Date</label>
                <Input id="tx-date" type="date" value={values.date} onChange={(event) => update("date", event.target.value)} aria-label="Transaction date" />
              </div>

              <div className="grid gap-4 grid-cols-2">
                <div className="space-y-2">
                  <label htmlFor="tx-type" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">Type</label>
                  <Select id="tx-type" value={values.type} onChange={(event) => update("type", event.target.value as "income" | "expense")} aria-label="Transaction type">
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </Select>
                </div>
                {values.type === "expense" ? (
                  <div className="space-y-2">
                    <label htmlFor="tx-category" className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">Category</label>
                    <Select id="tx-category" value={values.category} onChange={(event) => update("category", event.target.value)} aria-label="Expense category">
                      {studentCategories.map((category) => (
                        <option key={category}>{category}</option>
                      ))}
                    </Select>
                  </div>
                ) : (
                  <div />
                )}
              </div>
            </div>

            {error ? <p className="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-[14px] text-rose-700 dark:bg-rose-950/30 dark:text-rose-300" role="alert">{error}</p> : null}

            <div className="mt-6 flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5 dark:border-slate-700/50">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cancel
              </Button>
              <Button type="button" onClick={handleSubmit}>
                {initialTransaction ? "Save changes" : "Save transaction"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
