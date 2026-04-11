"use client";

import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { EmptyState, EmptyStateButton } from "@/components/dashboard/empty-state";
import { TransactionModal } from "@/components/dashboard/transaction-modal";
import { WorkspaceLoading } from "@/components/dashboard/workspace-loading";
import { SignOutButton } from "@/components/sign-out-button";
import { Badge, Button, Card, Input, Select } from "@/components/ui";
import { studentCategories } from "@/lib/mock-data";
import type { Profile, WorkspaceTransaction } from "@/lib/types";
import { formatCurrency, monthKey } from "@/lib/utils";
import { useWorkspaceData } from "@/hooks/use-workspace-data";
import {
  ArrowDownRight,
  ArrowUpRight,
  Filter,
  Pencil,
  Search,
  Trash2,
  X,
} from "lucide-react";

export function TransactionsClient({ userId, profile }: { userId: string; profile: Profile }) {
  const [modalMode, setModalMode] = useState<"income" | "expense" | null>(null);
  const [editing, setEditing] = useState<WorkspaceTransaction | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState(monthKey(new Date().toISOString()));
  const [filterOpen, setFilterOpen] = useState(false);
  const { workspace, isHydrated, lastMessage, clearMessage, addTransaction, updateTransaction, deleteTransaction, currency, totalIncome, totalSpending, currentMonthTransactions } = useWorkspaceData({
    userId,
    profile
  });

  const activeFilterCount = [
    search ? 1 : 0,
    typeFilter !== "all" ? 1 : 0,
    categoryFilter !== "all" ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const filtered = useMemo(() => {
    return workspace.transactions.filter((item) => {
      const matchesSearch =
        !search ||
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.description.toLowerCase().includes(search.toLowerCase());
      const matchesType = typeFilter === "all" || item.type === typeFilter;
      const matchesCategory = categoryFilter === "all" || item.category === categoryFilter;
      const matchesMonth = !monthFilter || monthKey(item.date) === monthFilter;
      return matchesSearch && matchesType && matchesCategory && matchesMonth;
    });
  }, [workspace.transactions, search, typeFilter, categoryFilter, monthFilter]);

  const clearFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setCategoryFilter("all");
    setMonthFilter(monthKey(new Date().toISOString()));
  };

  if (!isHydrated) {
    return (
      <AppShell currentPath="/transactions" title="Transactions" subtitle="Add, filter, and review your activity." topAction={<SignOutButton />}>
        <WorkspaceLoading message="Loading your latest transactions..." />
      </AppShell>
    );
  }

  const netBalance = totalIncome - totalSpending;

  return (
    <AppShell
      currentPath="/transactions"
      title="Transactions"
      subtitle="Add, filter, and review your activity."
      topAction={
        <div className="flex items-center gap-3">
          <Button onClick={() => setModalMode("expense")}>Add expense</Button>
          <Button variant="secondary" onClick={() => setModalMode("income")}>
            Add income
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
        <section className="grid gap-4 md:grid-cols-4" aria-label="Transaction summary">
          {/* Expenses */}
          <Card className="relative overflow-hidden p-5">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-rose-500/8 blur-2xl dark:bg-rose-500/5" />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 dark:bg-rose-950/30">
                  <ArrowDownRight className="h-4 w-4 text-rose-500" />
                </div>
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Expenses</p>
              </div>
              <p className="m-0 text-[26px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">{formatCurrency(totalSpending, currency)}</p>
            </div>
          </Card>

          {/* Income */}
          <Card className="relative overflow-hidden p-5">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-emerald-500/8 blur-2xl dark:bg-emerald-500/5" />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-950/30">
                  <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                </div>
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Income</p>
              </div>
              <p className="m-0 text-[26px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">{formatCurrency(totalIncome, currency)}</p>
            </div>
          </Card>

          {/* Net */}
          <Card className="relative overflow-hidden p-5">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-indigo-500/8 blur-2xl dark:bg-indigo-500/5" />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/30">
                  <span className="text-[14px] font-bold text-indigo-500">±</span>
                </div>
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Net</p>
              </div>
              <p className={`m-0 text-[26px] font-bold tracking-[-0.04em] ${netBalance >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                {netBalance >= 0 ? "+" : ""}{formatCurrency(Math.abs(netBalance), currency)}
              </p>
            </div>
          </Card>

          {/* Entries */}
          <Card className="relative overflow-hidden p-5">
            <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-blue-500/8 blur-2xl dark:bg-blue-500/5" />
            <div className="relative">
              <div className="mb-3 flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 dark:bg-blue-950/30">
                  <span className="text-[14px] font-bold text-blue-500">#</span>
                </div>
                <p className="text-[12px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">Entries</p>
              </div>
              <p className="m-0 text-[26px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">{currentMonthTransactions.length}</p>
            </div>
          </Card>
        </section>

        {/* ── Transaction table ── */}
        <Card className="p-6">
          {/* Table header with filter button */}
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="m-0 text-[20px] font-semibold text-slate-950 dark:text-white">Activity</h2>
              <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">{filtered.length} of {workspace.transactions.length} transactions</p>
            </div>
            <div className="flex items-center gap-2">
              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1.5 text-[12px] font-medium text-rose-600 transition hover:bg-rose-100 dark:border-rose-800/40 dark:bg-rose-950/30 dark:text-rose-400 dark:hover:bg-rose-950/50"
                >
                  <X className="h-3 w-3" />
                  Clear filters
                </button>
              )}
              <button
                type="button"
                onClick={() => setFilterOpen(true)}
                className="group relative flex items-center gap-2 rounded-2xl border border-border bg-white/80 px-4 py-2.5 text-[14px] font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:shadow-md dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:border-indigo-500/50"
              >
                <Filter className="h-4 w-4 text-slate-400 transition group-hover:text-indigo-500 dark:group-hover:text-indigo-400" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-[11px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full border-separate border-spacing-y-2">
                <thead>
                  <tr className="text-left text-[12px] uppercase tracking-[0.1em] text-slate-400 dark:text-slate-500">
                    <th className="px-4 pb-2">Title</th>
                    <th className="px-4 pb-2">Category</th>
                    <th className="px-4 pb-2">Date</th>
                    <th className="px-4 pb-2">Type</th>
                    <th className="px-4 pb-2 text-right">Amount</th>
                    <th className="px-4 pb-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      className="group rounded-2xl bg-white/60 transition hover:bg-white hover:shadow-[0_8px_24px_rgba(99,102,241,0.06)] dark:bg-slate-800/40 dark:hover:bg-slate-800/70 dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.15)]"
                    >
                      <td className="rounded-l-2xl px-4 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${item.type === "income" ? "bg-emerald-50 dark:bg-emerald-950/30" : "bg-rose-50 dark:bg-rose-950/30"}`}>
                            {item.type === "income" ? (
                              <ArrowUpRight className="h-4 w-4 text-emerald-500" />
                            ) : (
                              <ArrowDownRight className="h-4 w-4 text-rose-500" />
                            )}
                          </div>
                          <div>
                            <div className="text-[14px] font-semibold text-slate-950 dark:text-white">{item.title}</div>
                            {item.description && (
                              <div className="text-[12px] text-slate-400 dark:text-slate-500">{item.description}</div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[12px] font-medium text-slate-600 dark:bg-slate-700 dark:text-slate-300">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-[13px] text-slate-500 dark:text-slate-400">{item.date}</td>
                      <td className="px-4 py-4">
                        <Badge tone={item.type === "income" ? "success" : "default"}>{item.type}</Badge>
                      </td>
                      <td className="px-4 py-4 text-right">
                        <span className={`text-[15px] font-bold tabular-nums ${item.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                          {item.type === "income" ? "+" : "-"}
                          {formatCurrency(item.amount, currency)}
                        </span>
                      </td>
                      <td className="rounded-r-2xl px-4 py-4">
                        <div className="flex items-center justify-end gap-1 opacity-0 transition group-hover:opacity-100">
                          <button
                            type="button"
                            onClick={() => setEditing(item)}
                            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-950/30 dark:hover:text-indigo-400"
                            aria-label={`Edit ${item.title}`}
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTransaction(item.id)}
                            className="flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                            aria-label={`Delete ${item.title}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title={workspace.transactions.length > 0 ? "No matching transactions" : "No transactions yet"}
              description={workspace.transactions.length > 0 ? "No transactions match these filters." : "Add your first income or expense to begin tracking."}
              action={<EmptyStateButton onClick={() => setModalMode("expense")}>Add expense</EmptyStateButton>}
              secondary={
                workspace.transactions.length > 0 ? undefined : (
                  <EmptyStateButton variant="secondary" onClick={() => setModalMode("income")}>
                    Add income
                  </EmptyStateButton>
                )
              }
            />
          )}
        </Card>
      </div>

      {/* ── Filter Modal ── */}
      {filterOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            onClick={() => setFilterOpen(false)}
            aria-hidden="true"
          />

          {/* Modal */}
          <div className="relative w-full max-w-lg animate-[fadeInScale_0.2s_ease-out] rounded-[28px] border border-white/50 bg-white/95 p-7 shadow-[0_40px_80px_rgba(15,23,42,0.15)] backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/95 dark:shadow-[0_40px_80px_rgba(0,0,0,0.4)]">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/30">
                  <Filter className="h-5 w-5 text-indigo-500" />
                </div>
                <div>
                  <h2 className="m-0 text-[18px] font-semibold text-slate-950 dark:text-white">Filter Activity</h2>
                  <p className="m-0 text-[13px] text-slate-500 dark:text-slate-400">Narrow results by search, type, or category</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFilterOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Filter fields */}
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <Input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search title or description"
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">Type</label>
                  <Select value={typeFilter} onChange={(event) => setTypeFilter(event.target.value)}>
                    <option value="all">All types</option>
                    <option value="income">Income</option>
                    <option value="expense">Expense</option>
                  </Select>
                </div>
                <div>
                  <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">Category</label>
                  <Select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                    <option value="all">All categories</option>
                    <option value="Income">Income</option>
                    {studentCategories.map((category) => (
                      <option key={category}>{category}</option>
                    ))}
                  </Select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-slate-300">Month</label>
                <Input type="month" value={monthFilter} onChange={(event) => setMonthFilter(event.target.value)} />
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
              <button
                type="button"
                onClick={clearFilters}
                className="text-[14px] font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Reset all
              </button>
              <Button onClick={() => setFilterOpen(false)}>
                Show {filtered.length} result{filtered.length !== 1 ? "s" : ""}
              </Button>
            </div>
          </div>
        </div>
      )}

      <TransactionModal open={modalMode !== null} mode={modalMode ?? "expense"} onClose={() => setModalMode(null)} onSubmit={addTransaction} />
      <TransactionModal
        open={editing !== null}
        mode={editing?.type ?? "expense"}
        initialTransaction={editing}
        onClose={() => setEditing(null)}
        onSubmit={(values) => {
          if (editing) {
            updateTransaction(editing.id, values);
          }
        }}
      />
    </AppShell>
  );
}
