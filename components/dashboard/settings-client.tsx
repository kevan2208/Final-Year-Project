"use client";

import { useEffect, useRef, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { SignOutButton } from "@/components/sign-out-button";
import { Badge, Button, Card, Input, Select } from "@/components/ui";
import type { Profile } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";
import { useWorkspaceData } from "@/hooks/use-workspace-data";
import { WorkspaceLoading } from "@/components/dashboard/workspace-loading";
import {
  Bell,
  BellOff,
  BookOpen,
  Calendar,
  Check,
  CreditCard,
  Download,
  FileSpreadsheet,
  GraduationCap,
  Home,
  Mail,
  Moon,
  Palette,
  Pencil,
  Save,
  Settings2,
  Sun,
  Upload,
  User,
  X,
} from "lucide-react";

const tabs = [
  { id: "account", label: "Account", icon: User },
  { id: "preferences", label: "Preferences", icon: Settings2 },
  { id: "data", label: "Data", icon: FileSpreadsheet },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function SettingsClient({ userId, profile, email }: { userId: string; profile: Profile; email: string }) {
  const { profile: liveProfile, workspace, updatePreferences, updateProfileFields, lastMessage, clearMessage, isHydrated, importCSV, currentMonthTransactions, currency, budget, budgetRows, totalIncome, totalSpending, totalBalance } = useWorkspaceData({ userId, profile });
  const [draft, setDraft] = useState(workspace.preferences);
  const [activeTab, setActiveTab] = useState<TabId>("account");
  const [showImportModal, setShowImportModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [profileDraft, setProfileDraft] = useState({
    full_name: liveProfile.full_name ?? "",
    university: liveProfile.university ?? "",
    semester_period: liveProfile.semester_period ?? "",
    income_type: liveProfile.income_type,
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    setDraft(workspace.preferences);
  }, [workspace.preferences]);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleDarkMode = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("smartbudget-dark-mode", String(next));
  };

  function handleCSVImport(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text === "string") {
        importCSV(text);
        setShowImportModal(false);
      }
    };
    reader.readAsText(file);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleExportPDF() {
    setShowExportModal(false);

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
    const goals = workspace.goals;

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>SmartBudget-U Report — ${liveProfile.full_name ?? "Student"}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; color: #1e293b; padding: 40px; max-width: 800px; margin: 0 auto; font-size: 13px; }
    h1 { font-size: 22px; color: #4f46e5; margin-bottom: 4px; }
    .subtitle { color: #64748b; font-size: 12px; margin-bottom: 28px; }
    .section { margin-bottom: 28px; }
    .section-title { font-size: 15px; font-weight: 700; color: #1e293b; margin-bottom: 12px; padding-bottom: 6px; border-bottom: 2px solid #e2e8f0; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    th { text-align: left; padding: 8px 10px; background: #f1f5f9; color: #475569; font-weight: 600; font-size: 11px; text-transform: uppercase; letter-spacing: 0.05em; }
    td { padding: 8px 10px; border-bottom: 1px solid #f1f5f9; }
    tr:last-child td { border-bottom: none; }
    .text-right { text-align: right; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 6px; font-size: 10px; font-weight: 600; }
    .badge-success { background: #dcfce7; color: #15803d; }
    .badge-warning { background: #fef9c3; color: #a16207; }
    .badge-danger { background: #fecaca; color: #dc2626; }
    .badge-neutral { background: #f1f5f9; color: #64748b; }
    .summary-grid { display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; gap: 12px; margin-bottom: 28px; }
    .summary-card { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 14px; }
    .summary-card .label { font-size: 10px; text-transform: uppercase; letter-spacing: 0.06em; color: #94a3b8; margin-bottom: 4px; }
    .summary-card .value { font-size: 18px; font-weight: 700; color: #1e293b; }
    .progress-bar { height: 8px; background: #e2e8f0; border-radius: 4px; overflow: hidden; margin-top: 4px; }
    .progress-fill { height: 100%; border-radius: 4px; }
    .check-pass { color: #15803d; } .check-fail { color: #dc2626; }
    .footer { margin-top: 36px; padding-top: 12px; border-top: 1px solid #e2e8f0; color: #94a3b8; font-size: 10px; text-align: center; }
    @media print { body { padding: 20px; } }
  </style>
</head>
<body>
  <h1>SmartBudget-U Financial Report</h1>
  <p class="subtitle">${liveProfile.full_name ?? "Student"} &bull; ${liveProfile.university ?? ""} &bull; Generated on ${dateStr}</p>

  <!-- Summary Cards -->
  <div class="summary-grid">
    <div class="summary-card">
      <div class="label">Total Income</div>
      <div class="value">${formatCurrency(totalIncome, currency)}</div>
    </div>
    <div class="summary-card">
      <div class="label">Total Spending</div>
      <div class="value">${formatCurrency(totalSpending, currency)}</div>
    </div>
    <div class="summary-card">
      <div class="label">Balance</div>
      <div class="value" style="color:${totalBalance >= 0 ? '#15803d' : '#dc2626'}">${formatCurrency(totalBalance, currency)}</div>
    </div>
    <div class="summary-card">
      <div class="label">Savings Goal</div>
      <div class="value">${budget.savingsAllocated > 0 ? formatCurrency(budget.savingsAllocated, currency) : 'Rs 0'}</div>
    </div>
  </div>

  <!-- Budget Allocations -->
  <div class="section">
    <div class="section-title">Budget Allocations</div>
    <table>
      <thead><tr><th>Category</th><th class="text-right">Budgeted</th><th class="text-right">Actual</th><th class="text-right">Variance</th><th>Status</th></tr></thead>
      <tbody>
        ${budgetRows.map(r => {
          const v = r.budgeted - r.actual;
          const badge = r.tone === 'over' ? 'danger' : r.tone === 'warning' ? 'warning' : r.tone === 'safe' ? 'success' : 'neutral';
          const label = r.tone === 'over' ? 'Over' : r.tone === 'warning' ? 'Near' : r.tone === 'safe' ? 'OK' : '—';
          return `<tr><td>${r.category}</td><td class="text-right">${formatCurrency(r.budgeted, currency)}</td><td class="text-right">${formatCurrency(r.actual, currency)}</td><td class="text-right" style="color:${v >= 0 ? '#15803d' : '#dc2626'}">${v >= 0 ? '+' : ''}${formatCurrency(Math.abs(v), currency)}</td><td><span class="badge badge-${badge}">${label}</span></td></tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>

  <!-- Transaction History -->
  <div class="section">
    <div class="section-title">Transaction History (${currentMonthTransactions.length} this month)</div>
    <table>
      <thead><tr><th>Date</th><th>Title</th><th>Category</th><th class="text-right">Amount</th><th>Type</th></tr></thead>
      <tbody>
        ${currentMonthTransactions.slice(0, 50).map(t => {
          const d = new Date(t.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
          return `<tr><td>${d}</td><td>${t.title}</td><td>${t.category}</td><td class="text-right">${formatCurrency(t.amount, currency)}</td><td><span class="badge badge-${t.type === 'income' ? 'success' : 'neutral'}">${t.type}</span></td></tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>

  <!-- Rule Validation -->
  <div class="section">
    <div class="section-title">Rule Validation Results</div>
    <table>
      <thead><tr><th>Check</th><th>Result</th><th>Detail</th></tr></thead>
      <tbody>
        ${budget.constraintChecks.map(c => `<tr><td>${c.label}</td><td class="${c.passed ? 'check-pass' : 'check-fail'}" style="font-weight:600">${c.passed ? '✓ Passed' : '✗ Failed'}</td><td>${c.detail}</td></tr>`).join('')}
      </tbody>
    </table>
  </div>

  <!-- Savings Goal Progress -->
  <div class="section">
    <div class="section-title">Savings Goal Progress</div>
    ${goals.length === 0 ? '<p style="color:#94a3b8">No goals set yet.</p>' : ''}
    <table>
      ${goals.length > 0 ? '<thead><tr><th>Goal</th><th class="text-right">Saved</th><th class="text-right">Target</th><th>Progress</th><th>Deadline</th></tr></thead>' : ''}
      <tbody>
        ${goals.map(g => {
          const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.currentAmount / g.targetAmount) * 100)) : 0;
          const color = pct >= 80 ? '#22c55e' : pct >= 40 ? '#f59e0b' : '#ef4444';
          const dl = g.deadline ? new Date(g.deadline).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
          return `<tr><td>${g.title}</td><td class="text-right">${formatCurrency(g.currentAmount, currency)}</td><td class="text-right">${formatCurrency(g.targetAmount, currency)}</td><td><div style="display:flex;align-items:center;gap:6px"><div class="progress-bar" style="flex:1"><div class="progress-fill" style="width:${pct}%;background:${color}"></div></div><span style="font-size:11px;font-weight:600;min-width:32px;text-align:right">${pct}%</span></div></td><td>${dl}</td></tr>`;
        }).join('')}
      </tbody>
    </table>
  </div>

  <div class="footer">
    SmartBudget-U &bull; Financial Report &bull; ${dateStr} &bull; This report was auto-generated and is for personal use only.
  </div>
</body>
</html>`;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(html);
      printWindow.document.close();
      setTimeout(() => printWindow.print(), 400);
    }
  }

  if (!isHydrated) {
    return (
      <AppShell currentPath="/settings" title="Settings" subtitle="Choose what changes the dashboard, alerts, and budget comparisons." topAction={<SignOutButton />}>
        <WorkspaceLoading message="Loading your settings..." />
      </AppShell>
    );
  }

  const accountFields = [
    { label: "Full name", value: liveProfile.full_name ?? "Not set", icon: User },
    { label: "Email address", value: email, icon: Mail },
    { label: "University", value: liveProfile.university ?? "Not set", icon: GraduationCap },
    { label: "Living situation", value: liveProfile.living_situation, icon: Home },
    { label: "Current term", value: liveProfile.semester_period || liveProfile.semester_phase, icon: Calendar },
    { label: "Income type", value: liveProfile.income_type, icon: CreditCard },
  ];

  const hasChanges = JSON.stringify(draft) !== JSON.stringify(workspace.preferences);

  return (
    <AppShell
      currentPath="/settings"
      title="Settings"
      subtitle="Choose what changes the dashboard, alerts, and budget comparisons."
      topAction={<SignOutButton />}
    >
      <div className="space-y-6">
        {/* ── Success banner ── */}
        {lastMessage && (
          <div className="animate-in slide-in-from-top-2 rounded-2xl border border-emerald-200/50 bg-emerald-50/80 px-5 py-3.5 dark:border-emerald-800/30 dark:bg-emerald-950/20" role="status">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 dark:bg-emerald-900/40">
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                </div>
                <span className="text-[14px] font-medium text-emerald-700 dark:text-emerald-300">{lastMessage}</span>
              </div>
              <button
                type="button"
                onClick={clearMessage}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-emerald-500 transition hover:bg-emerald-100 dark:hover:bg-emerald-900/30"
                aria-label="Dismiss message"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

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
        </div>

        {/* ── Account tab ── */}
        {activeTab === "account" && (
          <Card className="relative overflow-hidden p-6">
            <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-indigo-500/8 blur-3xl dark:bg-indigo-500/5" />
            <div className="relative">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="m-0 text-[20px] font-semibold text-slate-950 dark:text-white">Your Profile</h2>
                  <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">Account information. Click edit to update your details.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileDraft({
                      full_name: liveProfile.full_name ?? "",
                      university: liveProfile.university ?? "",
                      semester_period: liveProfile.semester_period ?? "",
                      income_type: liveProfile.income_type,
                    });
                    setShowEditProfile(true);
                  }}
                  className="flex items-center gap-1.5 rounded-xl border border-border bg-white/80 px-3 py-2 text-[13px] font-medium text-indigo-600 transition hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800/60 dark:text-indigo-400 dark:hover:bg-indigo-950/30"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit profile
                </button>
              </div>

              {/* Avatar + name header */}
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-blue-500 text-[22px] font-bold text-white">
                  {(liveProfile.full_name ?? "U").charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="m-0 text-[18px] font-bold text-slate-950 dark:text-white truncate">{liveProfile.full_name ?? "Student"}</p>
                  <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400 truncate">{email}</p>
                </div>
              </div>

              {/* Profile fields grid */}
              <div className="grid gap-3 sm:grid-cols-2">
                {accountFields.map((field) => (
                  <div key={field.label} className="rounded-2xl border border-border bg-white/60 p-4 dark:border-slate-700/50 dark:bg-slate-800/40">
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-100 dark:bg-slate-700">
                        <field.icon className="h-4 w-4 text-slate-400 dark:text-slate-500" />
                      </div>
                      <div>
                        <p className="mb-1 text-[12px] font-medium uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">{field.label}</p>
                        <p className="m-0 text-[15px] font-semibold text-slate-950 dark:text-white">{field.value || <span className="italic text-slate-400">Not set</span>}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        )}

        {/* ── Preferences tab ── */}
        {activeTab === "preferences" && (
          <Card className="relative overflow-hidden p-6">
            <div className="pointer-events-none absolute -left-12 -top-12 h-40 w-40 rounded-full bg-violet-500/8 blur-3xl dark:bg-violet-500/5" />
            <div className="relative">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="m-0 text-[20px] font-semibold text-slate-950 dark:text-white">Budget Preferences</h2>
                  <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">Changes update your dashboard after you save.</p>
                </div>
                {hasChanges && (
                  <Badge tone="warning">Unsaved changes</Badge>
                )}
              </div>

              <div className="grid gap-5 xl:grid-cols-2">
                {/* Dropdowns section */}
                <div className="space-y-4">
                  <div className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40">
                    <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">Budget Settings</p>
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label htmlFor="pref-cycle" className="flex items-center gap-2 text-[13px] font-medium text-slate-700 dark:text-slate-300">
                          <Calendar className="h-3.5 w-3.5 text-slate-400" />
                          Preferred budget cycle
                        </label>
                        <Select
                          id="pref-cycle"
                          value={draft.preferredBudgetCycle}
                          onChange={(event) => setDraft((current) => ({ ...current, preferredBudgetCycle: event.target.value as "monthly" | "semester" }))}
                          aria-label="Budget cycle"
                        >
                          <option value="monthly">Monthly</option>
                          <option value="semester">Semester</option>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="pref-currency" className="flex items-center gap-2 text-[13px] font-medium text-slate-700 dark:text-slate-300">
                          <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                          Preferred currency
                        </label>
                        <Select
                          id="pref-currency"
                          value={draft.currency}
                          onChange={(event) => setDraft((current) => ({ ...current, currency: event.target.value as "MUR" | "USD" | "EUR" }))}
                          aria-label="Preferred currency"
                        >
                          <option>MUR</option>
                          <option>USD</option>
                          <option>EUR</option>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="pref-living" className="flex items-center gap-2 text-[13px] font-medium text-slate-700 dark:text-slate-300">
                          <Home className="h-3.5 w-3.5 text-slate-400" />
                          Living situation
                        </label>
                        <Select
                          id="pref-living"
                          value={draft.livingSituation}
                          onChange={(event) =>
                            setDraft((current) => ({
                              ...current,
                              livingSituation: event.target.value as Profile["living_situation"]
                            }))
                          }
                          aria-label="Living situation override"
                        >
                          <option value="On-campus">On-campus</option>
                          <option value="Off-campus">Off-campus</option>
                          <option value="With family">With family</option>
                          <option value="Other">Other</option>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <label htmlFor="pref-term" className="flex items-center gap-2 text-[13px] font-medium text-slate-700 dark:text-slate-300">
                          <BookOpen className="h-3.5 w-3.5 text-slate-400" />
                          Current term stage
                        </label>
                        <Select id="pref-term" value={draft.academicTerm} onChange={(event) => setDraft((current) => ({ ...current, academicTerm: event.target.value }))} aria-label="Academic term stage">
                          <option value="Regular weeks">Regular weeks</option>
                          <option value="Exam period">Exam period</option>
                        </Select>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Toggles section */}
                <div className="space-y-4">
                  <div className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40">
                    <p className="mb-4 text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">Notifications & Display</p>
                    <div className="space-y-4">
                      {/* Budget alerts toggle */}
                      <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white/80 p-4 dark:border-slate-600/40 dark:bg-slate-800/60">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 dark:bg-amber-950/30">
                            {draft.notificationAlerts ? <Bell className="h-4 w-4 text-amber-500" /> : <BellOff className="h-4 w-4 text-slate-400" />}
                          </div>
                          <div>
                            <p className="m-0 text-[14px] font-medium text-slate-900 dark:text-white">Budget alerts</p>
                            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">Warn when spending nears limits</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={draft.notificationAlerts}
                          aria-label="Toggle budget alerts"
                          onClick={() => setDraft((current) => ({ ...current, notificationAlerts: !current.notificationAlerts }))}
                          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
                            draft.notificationAlerts ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-600"
                          }`}
                        >
                          <span className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition ${
                            draft.notificationAlerts ? "translate-x-6" : "translate-x-1"
                          }`} />
                        </button>
                      </div>

                      {/* Dark mode toggle */}
                      <div className="flex items-center justify-between gap-4 rounded-xl border border-border bg-white/80 p-4 dark:border-slate-600/40 dark:bg-slate-800/60">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950/30">
                            {isDark ? <Moon className="h-4 w-4 text-indigo-500" /> : <Sun className="h-4 w-4 text-amber-500" />}
                          </div>
                          <div>
                            <p className="m-0 text-[14px] font-medium text-slate-900 dark:text-white">Dark mode</p>
                            <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">Reduce eye strain with darker theme</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isDark}
                          aria-label="Toggle dark mode"
                          onClick={toggleDarkMode}
                          className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition ${
                            isDark ? "bg-indigo-600" : "bg-slate-300 dark:bg-slate-600"
                          }`}
                        >
                          <span className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition ${
                            isDark ? "translate-x-6" : "translate-x-1"
                          }`} />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Affects badges */}
                  <div className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40">
                    <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">These settings affect</p>
                    <div className="flex flex-wrap gap-2">
                      {["Dashboard", "Insights", "Budget comparisons", "Alerts", "Scenarios"].map((area) => (
                        <span key={area} className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1 text-[12px] font-medium text-indigo-600 dark:bg-indigo-950/30 dark:text-indigo-400">
                          <Palette className="h-3 w-3" />
                          {area}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Save button */}
              <div className="mt-6 flex items-center gap-3">
                <Button onClick={() => updatePreferences(draft)}>
                  <Save className="mr-2 h-4 w-4" />
                  Save changes
                </Button>
                {hasChanges && (
                  <button
                    type="button"
                    onClick={() => setDraft(workspace.preferences)}
                    className="text-[13px] font-medium text-slate-500 transition hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                  >
                    Discard
                  </button>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* ── Data tab ── */}
        {activeTab === "data" && (
          <Card className="relative overflow-hidden p-6">
            <div className="pointer-events-none absolute -right-12 -bottom-12 h-40 w-40 rounded-full bg-emerald-500/8 blur-3xl dark:bg-emerald-500/5" />
            <div className="relative">
              <div className="mb-6">
                <h2 className="m-0 text-[20px] font-semibold text-slate-950 dark:text-white">Data Management</h2>
                <p className="mt-1 text-[13px] text-slate-500 dark:text-slate-400">Import transactions or export a budget report.</p>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {/* CSV import card */}
                <div className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/30">
                      <Upload className="h-5 w-5 text-indigo-500" />
                    </div>
                    <div>
                      <h3 className="m-0 text-[16px] font-semibold text-slate-950 dark:text-white">Import CSV</h3>
                      <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">Bulk-add transactions from a file</p>
                    </div>
                  </div>
                  <p className="mb-4 text-[13px] leading-6 text-slate-500 dark:text-slate-400">
                    Upload a CSV with headers: <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium dark:bg-slate-700">title, amount, date, type, category</code>
                  </p>
                  <Button variant="secondary" onClick={() => setShowImportModal(true)}>
                    <Upload className="mr-2 h-4 w-4" />
                    Import transactions
                  </Button>
                </div>

                {/* PDF export card */}
                <div className="rounded-2xl border border-border bg-white/60 p-5 dark:border-slate-700/50 dark:bg-slate-800/40">
                  <div className="mb-3 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/30">
                      <Download className="h-5 w-5 text-emerald-500" />
                    </div>
                    <div>
                      <h3 className="m-0 text-[16px] font-semibold text-slate-950 dark:text-white">Export Report</h3>
                      <p className="mt-0.5 text-[12px] text-slate-500 dark:text-slate-400">Printable budget summary</p>
                    </div>
                  </div>
                  <p className="mb-4 text-[13px] leading-6 text-slate-500 dark:text-slate-400">
                    Generate a summary of your current budget, transactions, and rule validation results.
                  </p>
                  <Button variant="secondary" onClick={() => setShowExportModal(true)}>
                    <Download className="mr-2 h-4 w-4" />
                    Export budget report
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* ── Import CSV Modal ── */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowImportModal(false)} />
          <div className="relative w-full max-w-md animate-[fadeInScale_0.2s_ease] rounded-3xl border border-border bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setShowImportModal(false)}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
              aria-label="Close import modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/30">
                <Upload className="h-5 w-5 text-indigo-500" />
              </div>
              <div>
                <h3 className="m-0 text-[18px] font-bold text-slate-950 dark:text-white">Import Transactions</h3>
                <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">Upload a CSV file to bulk-add transactions.</p>
              </div>
            </div>

            {/* Format guide */}
            <div className="mb-5 rounded-2xl border border-indigo-200/50 bg-indigo-50/50 p-4 dark:border-indigo-800/30 dark:bg-indigo-950/20">
              <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-indigo-600 dark:text-indigo-400">Required CSV format</p>
              <div className="mt-2 overflow-x-auto rounded-xl bg-white p-3 dark:bg-slate-800">
                <code className="block whitespace-nowrap text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  title, amount, date, type, category
                </code>
                <code className="mt-1 block whitespace-nowrap text-[11px] text-slate-400 dark:text-slate-500">
                  Groceries, 450, 2026-04-01, expense, Food
                </code>
              </div>
            </div>

            {/* Drop zone */}
            <div
              className="mb-5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/80 py-8 transition hover:border-indigo-300 hover:bg-indigo-50/30 dark:border-slate-700 dark:bg-slate-800/40 dark:hover:border-indigo-700"
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 dark:bg-indigo-950/40">
                <FileSpreadsheet className="h-6 w-6 text-indigo-500" />
              </div>
              <p className="m-0 text-[14px] font-medium text-slate-700 dark:text-slate-300">Click to select your CSV file</p>
              <p className="mt-1 text-[12px] text-slate-400 dark:text-slate-500">.csv files only</p>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleCSVImport}
              aria-label="Upload CSV file"
            />

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowImportModal(false)}
                className="rounded-xl px-4 py-2 text-[14px] font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <Button onClick={() => fileInputRef.current?.click()}>
                <Upload className="mr-2 h-4 w-4" />
                Choose file
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Export Report Modal ── */}
      {showExportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowExportModal(false)} />
          <div className="relative w-full max-w-md animate-[fadeInScale_0.2s_ease] rounded-3xl border border-border bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setShowExportModal(false)}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
              aria-label="Close export modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/30">
                <Download className="h-5 w-5 text-emerald-500" />
              </div>
              <div>
                <h3 className="m-0 text-[18px] font-bold text-slate-950 dark:text-white">Export Budget Report</h3>
                <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">Generate a printable PDF of your budget.</p>
              </div>
            </div>

            {/* Included sections */}
            <div className="mb-5 rounded-2xl border border-border bg-white/60 p-4 dark:border-slate-700/50 dark:bg-slate-800/40">
              <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.08em] text-slate-400 dark:text-slate-500">Report includes</p>
              <div className="space-y-2">
                {[
                  { label: "Budget summary & allocations", icon: CreditCard },
                  { label: "Transaction history", icon: FileSpreadsheet },
                  { label: "Rule validation results", icon: Check },
                  { label: "Savings goal progress", icon: BookOpen },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2 text-[13px]">
                    <div className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-50 dark:bg-emerald-950/30">
                      <item.icon className="h-3 w-3 text-emerald-500" />
                    </div>
                    <span className="text-slate-600 dark:text-slate-300">{item.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowExportModal(false)}
                className="rounded-xl px-4 py-2 text-[14px] font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <Button onClick={handleExportPDF}>
                <Download className="mr-2 h-4 w-4" />
                Print / Save as PDF
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Edit Profile Modal ── */}
      {showEditProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowEditProfile(false)} />
          <div className="relative w-full max-w-lg animate-[fadeInScale_0.2s_ease] rounded-3xl border border-border bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setShowEditProfile(false)}
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
              aria-label="Close edit profile modal"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 dark:bg-indigo-950/30">
                <Pencil className="h-5 w-5 text-indigo-500" />
              </div>
              <div>
                <h3 className="m-0 text-[18px] font-bold text-slate-950 dark:text-white">Edit Profile</h3>
                <p className="mt-0.5 text-[13px] text-slate-500 dark:text-slate-400">Update your account information.</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="edit-name" className="flex items-center gap-2 text-[13px] font-medium text-slate-700 dark:text-slate-300">
                  <User className="h-3.5 w-3.5 text-slate-400" />
                  Full name
                </label>
                <Input
                  id="edit-name"
                  value={profileDraft.full_name}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, full_name: e.target.value }))}
                  aria-label="Full name"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="edit-uni" className="flex items-center gap-2 text-[13px] font-medium text-slate-700 dark:text-slate-300">
                  <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
                  University
                </label>
                <Input
                  id="edit-uni"
                  value={profileDraft.university}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, university: e.target.value }))}
                  aria-label="University"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="edit-term" className="flex items-center gap-2 text-[13px] font-medium text-slate-700 dark:text-slate-300">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Current term
                </label>
                <Input
                  id="edit-term"
                  value={profileDraft.semester_period}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, semester_period: e.target.value }))}
                  placeholder="e.g. semester 2 2026"
                  aria-label="Current term"
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="edit-income-type" className="flex items-center gap-2 text-[13px] font-medium text-slate-700 dark:text-slate-300">
                  <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                  Income type
                </label>
                <Select
                  id="edit-income-type"
                  value={profileDraft.income_type}
                  onChange={(e) => setProfileDraft((p) => ({ ...p, income_type: e.target.value as Profile["income_type"] }))}
                  aria-label="Income type"
                >
                  <option value="Fixed">Fixed</option>
                  <option value="Variable">Variable</option>
                </Select>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowEditProfile(false)}
                className="rounded-xl px-4 py-2 text-[14px] font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <Button
                onClick={() => {
                  void updateProfileFields(profileDraft);
                  setShowEditProfile(false);
                }}
              >
                <Save className="mr-2 h-4 w-4" />
                Save changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
