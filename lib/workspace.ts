import type {
  AlertRecord,
  Profile,
  WorkspaceBudgetLimit,
  WorkspaceGoal,
  WorkspaceInsight,
  WorkspacePreferences,
  WorkspaceState,
  WorkspaceTransaction
} from "@/lib/types";
import { safeNumber, safePercent, monthKey } from "@/lib/utils";

export const STORAGE_PREFIX = "smartbudget-u:workspace";

export function getWorkspaceStorageKey(userId: string) {
  return `${STORAGE_PREFIX}:${userId}`;
}

export function createDefaultPreferences(profile: Profile): WorkspacePreferences {
  return {
    preferredBudgetCycle: profile.preferred_budget_cycle ?? "monthly",
    currency: profile.preferred_currency ?? "MUR",
    reminderPreference: profile.reminder_preference ?? "weekly",
    notificationAlerts: profile.notification_alerts ?? true,
    livingSituation: profile.living_situation,
    academicTerm: profile.semester_phase || "Regular weeks",
    darkMode: false
  };
}

export function createEmptyWorkspace(profile: Profile): WorkspaceState {
  return {
    transactions: [],
    goals: [],
    budgets: [],
    alerts: [],
    preferences: createDefaultPreferences(profile)
  };
}

function sanitizeTransaction(item: Partial<WorkspaceTransaction>): WorkspaceTransaction | null {
  if (!item.id || !item.title || !item.type || !item.date) {
    return null;
  }

  return {
    id: item.id,
    title: item.title,
    description: item.description ?? "",
    type: item.type === "income" ? "income" : "expense",
    amount: safeNumber(item.amount, 0),
    category: item.category ?? "Other",
    date: item.date,
    is_recurring: item.is_recurring ?? false,
    recurrence_interval: item.recurrence_interval ?? null
  };
}

function sanitizeGoal(item: Partial<WorkspaceGoal>): WorkspaceGoal | null {
  if (!item.id || !item.title) {
    return null;
  }

  return {
    id: item.id,
    title: item.title,
    targetAmount: safeNumber(item.targetAmount, 0),
    currentAmount: safeNumber(item.currentAmount, 0),
    deadline: item.deadline ?? ""
  };
}

function sanitizeBudget(item: Partial<WorkspaceBudgetLimit>): WorkspaceBudgetLimit | null {
  if (!item.id || !item.category || !item.cycleKey) {
    return null;
  }

  return {
    id: item.id,
    category: item.category,
    limitAmount: safeNumber(item.limitAmount, 0),
    cycleKey: item.cycleKey
  };
}

export function normalizeProfile(profile: Profile): Profile {
  return {
    ...profile,
    full_name: profile.full_name ?? "",
    email: profile.email ?? "",
    university: profile.university ?? "",
    income_type: profile.income_type || "Fixed",
    monthly_income: safeNumber(profile.monthly_income, 0),
    tuition_fees: safeNumber(profile.tuition_fees, 0),
    mandatory_academic_costs: safeNumber(profile.mandatory_academic_costs, 0),
    accommodation_cost: safeNumber(profile.accommodation_cost, 0),
    utilities_budget: safeNumber(profile.utilities_budget, 0),
    food_budget: safeNumber(profile.food_budget, 0),
    transport_budget: safeNumber(profile.transport_budget, 0),
    savings_goal_percent: safeNumber(profile.savings_goal_percent, 0),
    preferred_budget_cycle: profile.preferred_budget_cycle ?? "monthly",
    preferred_currency: profile.preferred_currency ?? "MUR",
    reminder_preference: profile.reminder_preference ?? "weekly",
    notification_alerts: profile.notification_alerts ?? true,
    tuition_due_day: safeNumber(profile.tuition_due_day, 1),
    semester_start_date: profile.semester_start_date ?? "",
    semester_end_date: profile.semester_end_date ?? "",
    minimum_expected_income: safeNumber(profile.minimum_expected_income, 0)
  };
}

export function normalizeWorkspaceState(
  input: Partial<WorkspaceState> | null | undefined,
  profile: Profile
): WorkspaceState {
  const transactions = Array.isArray(input?.transactions)
    ? (input.transactions.map(sanitizeTransaction).filter(Boolean) as WorkspaceTransaction[])
    : [];

  const goals = Array.isArray(input?.goals) ? (input.goals.map(sanitizeGoal).filter(Boolean) as WorkspaceGoal[]) : [];
  const budgets = Array.isArray(input?.budgets) ? (input.budgets.map(sanitizeBudget).filter(Boolean) as WorkspaceBudgetLimit[]) : [];
  const alerts = Array.isArray(input?.alerts) ? input.alerts : [];
  const preferences = {
    ...createDefaultPreferences(profile),
    ...(input?.preferences ?? {})
  };

  return {
    transactions,
    goals,
    budgets,
    alerts,
    preferences
  };
}

function resolveSemesterPhase(academicTerm: string, fallback: Profile["semester_phase"]): Profile["semester_phase"] {
  const normalized = academicTerm.trim().toLowerCase();

  if (normalized.includes("exam")) {
    return "Exam period";
  }

  if (normalized.includes("regular")) {
    return "Regular weeks";
  }

  return fallback;
}

export function buildEffectiveProfile(profile: Profile, preferences: WorkspacePreferences): Profile {
  return {
    ...profile,
    living_situation: preferences.livingSituation || profile.living_situation,
    semester_phase: resolveSemesterPhase(preferences.academicTerm, profile.semester_phase)
  };
}

export function sortTransactionsByDate(transactions: WorkspaceTransaction[]) {
  return [...transactions].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function filterTransactionsForCurrentMonth(transactions: WorkspaceTransaction[]) {
  const currentMonth = monthKey(new Date().toISOString());
  return transactions.filter((item) => monthKey(item.date) === currentMonth);
}

export function getBudgetCycleKey(preferences: WorkspacePreferences, profile: Profile, dateValue = new Date().toISOString()) {
  if (preferences.preferredBudgetCycle === "semester") {
    return `semester:${profile.semester_period || profile.semester_phase || "current"}`;
  }

  return monthKey(dateValue);
}

export function getBudgetCycleLabel(preferences: WorkspacePreferences, profile: Profile, date = new Date()) {
  if (preferences.preferredBudgetCycle === "semester") {
    return profile.semester_period || "Current semester";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric"
  }).format(date);
}

export function filterTransactionsForBudgetCycle(
  transactions: WorkspaceTransaction[],
  preferences: WorkspacePreferences
) {
  return preferences.preferredBudgetCycle === "semester" ? transactions : filterTransactionsForCurrentMonth(transactions);
}

export function buildBudgetRows(
  profile: Profile,
  transactions: WorkspaceTransaction[],
  budgets: WorkspaceBudgetLimit[] = [],
  cycleKey?: string
) {
  const budgetOverrides = budgets.reduce<Record<string, number>>((acc, item) => {
    if (!cycleKey || item.cycleKey === cycleKey) {
      acc[item.category] = safeNumber(item.limitAmount, 0);
    }

    return acc;
  }, {});

  const actualByCategory = transactions
    .filter((item) => item.type === "expense")
    .reduce<Record<string, number>>((acc, item) => {
      const next = safeNumber(acc[item.category], 0) + safeNumber(item.amount, 0);
      acc[item.category] = next;
      return acc;
    }, {});

  const rows = [
    {
      category: "Food",
      budgeted: safeNumber(budgetOverrides["Food"], safeNumber(profile.food_budget, 0)),
      actual: safeNumber(actualByCategory["Food"], 0)
    },
    {
      category: "Transport",
      budgeted: safeNumber(budgetOverrides["Transport"], safeNumber(profile.transport_budget, 0)),
      actual: safeNumber(actualByCategory["Transport"], 0)
    },
    {
      category: "Rent / Accommodation",
      budgeted: safeNumber(budgetOverrides["Rent / Accommodation"], safeNumber(profile.accommodation_cost, 0)),
      actual: safeNumber(actualByCategory["Rent / Accommodation"], 0)
    },
    {
      category: "Utilities",
      budgeted: safeNumber(budgetOverrides["Utilities"], safeNumber(profile.utilities_budget, 0)),
      actual: safeNumber(actualByCategory["Utilities"], 0)
    },
    {
      category: "Tuition / Fees",
      budgeted: safeNumber(
        budgetOverrides["Tuition / Fees"],
        safeNumber(profile.tuition_fees, 0) + safeNumber(profile.mandatory_academic_costs, 0)
      ),
      actual: safeNumber(actualByCategory["Tuition / Fees"], 0)
    }
  ];

  return rows.map((row) => ({
    ...row,
    tone: row.budgeted <= 0 ? "neutral" : row.actual > row.budgeted ? "over" : row.actual >= row.budgeted * 0.8 ? "warning" : "safe"
  }));
}

export function buildCategoryMixFromTransactions(transactions: WorkspaceTransaction[]) {
  const grouped = transactions
    .filter((item) => item.type === "expense")
    .reduce<Record<string, number>>((acc, item) => {
      acc[item.category] = safeNumber(acc[item.category], 0) + safeNumber(item.amount, 0);
      return acc;
    }, {});

  const colors = ["#4f46e5", "#7c3aed", "#60a5fa", "#22c55e", "#f59e0b", "#ef4444", "#14b8a6"];

  return Object.entries(grouped)
    .filter(([, value]) => safeNumber(value, 0) > 0)
    .map(([name, value], index) => ({
      name,
      value: safeNumber(value, 0),
      color: colors[index % colors.length]
    }));
}

export function buildWeeklyTrendFromTransactions(transactions: WorkspaceTransaction[]) {
  const currentMonthTransactions = transactions.filter((item) => monthKey(item.date) === monthKey(new Date().toISOString()));
  const base = [1, 2, 3, 4].map((week) => ({ week: `W${week}`, spending: 0, income: 0 }));

  currentMonthTransactions.forEach((item) => {
    const date = new Date(item.date);
    if (Number.isNaN(date.getTime())) {
      return;
    }

    const weekIndex = Math.min(3, Math.floor((date.getDate() - 1) / 7));
    if (item.type === "income") {
      base[weekIndex].income += safeNumber(item.amount, 0);
    } else {
      base[weekIndex].spending += safeNumber(item.amount, 0);
    }
  });

  return base;
}

export function buildWorkspaceInsights({
  profile,
  transactions,
  budgetRows,
  goals,
  remainingBalance
}: {
  profile: Profile;
  transactions: WorkspaceTransaction[];
  budgetRows: ReturnType<typeof buildBudgetRows>;
  goals: WorkspaceGoal[];
  remainingBalance: number;
}): WorkspaceInsight[] {
  const insights: WorkspaceInsight[] = [];

  budgetRows.forEach((row) => {
    if (row.budgeted > 0 && row.actual > row.budgeted) {
      insights.push({
        id: `budget-over-${row.category}`,
        title: `${row.category} over budget`,
        body: "Spending has already passed the limit for this month.",
        reason: "Actual spend is above the category budget.",
        tone: "warning"
      });
    } else if (row.budgeted > 0 && row.actual >= row.budgeted * 0.8) {
      insights.push({
        id: `budget-near-${row.category}`,
        title: `${row.category} nearing limit`,
        body: "You are getting close to the limit for this month.",
        reason: "More than 80% of the category budget is already used.",
        tone: "info"
      });
    }
  });

  const discretionaryTransactions = transactions.filter((item) =>
    ["Entertainment", "Shopping", "Personal Care", "Other"].includes(item.category)
  );
  const discretionarySpend = discretionaryTransactions.reduce((sum, item) => sum + safeNumber(item.amount, 0), 0);

  if (discretionaryTransactions.length >= 4 && discretionarySpend > 0) {
    insights.push({
      id: "discretionary-pattern",
      title: "Small extras are adding up",
      body: "Repeated non-essential spending is starting to reduce your balance.",
      reason: "Several discretionary transactions were recorded this month.",
      tone: "info"
    });
  }

  if (remainingBalance <= safeNumber(profile.monthly_income, 0) * 0.15) {
    insights.push({
      id: "low-balance",
      title: "Low remaining balance",
      body: "You may need to reduce non-essential spending.",
      reason: "Less than 15% of monthly income remains.",
      tone: "warning"
    });
  }

  const primaryGoal = goals[0];
  if (primaryGoal && primaryGoal.targetAmount > 0) {
    const progress = safePercent((primaryGoal.currentAmount / primaryGoal.targetAmount) * 100, 0);
    if (progress >= 60) {
      insights.push({
        id: "goal-on-track",
        title: "Savings goal on track",
        body: `${primaryGoal.title} is progressing well.`,
        reason: "Goal progress is above 60%.",
        tone: "success"
      });
    } else if (progress > 0 && progress < 35) {
      insights.push({
        id: "goal-behind",
        title: "Savings goal behind target",
        body: `${primaryGoal.title} needs more regular contributions.`,
        reason: "Goal progress is below 35%.",
        tone: "warning"
      });
    }
  }

  if (profile.semester_phase === "Exam period") {
    insights.push({
      id: "semester-phase",
      title: "Exam period pressure",
      body: "Keep extra room for printing, travel, and study materials.",
      reason: "Current term stage is set to exam period.",
      tone: "info"
    });
  }

  if (profile.living_situation === "Off-campus") {
    insights.push({
      id: "living-off-campus",
      title: "Off-campus costs need attention",
      body: "Keep rent, utilities, and commuting visible.",
      reason: "Off-campus living usually increases fixed monthly costs.",
      tone: "info"
    });
  }

  return insights.slice(0, 5);
}

/* ── Alert generation from budget state ──────────── */

export function generateAlerts(
  profile: Profile,
  budget: ReturnType<typeof import("@/lib/budget").calculateBudget>,
  budgetRows: Array<{ category: string; budgeted: number; actual: number; tone: string }> = []
): Omit<AlertRecord, "id" | "created_at">[] {
  const alerts: Omit<AlertRecord, "id" | "created_at">[] = [];

  if (budget.isInsufficient) {
    alerts.push({
      type: "tuition_risk",
      severity: "critical",
      title: "Income cannot cover academic obligations",
      message: "Your monthly income is insufficient to fully cover tuition and mandatory academic costs. All lower-priority allocations have been halted.",
      dismissed: false
    });
  }

  if (budget.ruleSteps[1]?.status === "alert") {
    alerts.push({
      type: "essential_risk",
      severity: "critical",
      title: "Essential living costs exceed available funds",
      message: "After covering academic obligations, there is not enough remaining income to fully fund essential living expenses.",
      dismissed: false
    });
  }

  if (budget.ruleSteps[2]?.status === "adjusted") {
    alerts.push({
      type: "savings_risk",
      severity: "warning",
      title: "Savings goal partially met",
      message: `Your savings allocation was reduced from ${Math.round(budget.savingsTarget)} to ${Math.round(budget.savingsAllocated)} because higher-priority obligations took precedence.`,
      dismissed: false
    });
  }

  if (budget.tuitionCountdown.isDueSoon && budget.tuition > 0) {
    alerts.push({
      type: "tuition_due_soon",
      severity: "warning",
      title: `Tuition due in ${budget.tuitionCountdown.daysUntilDue} day(s)`,
      message: `Your next tuition payment is due on ${budget.tuitionCountdown.dueDateLabel}. Pre-tuition lockdown is active to preserve funds.`,
      dismissed: false
    });
  }

  /* ── Over-budget category alerts ── */
  for (const row of budgetRows) {
    if (row.budgeted <= 0) continue;

    if (row.tone === "over") {
      const overAmount = row.actual - row.budgeted;
      const pct = Math.round((row.actual / row.budgeted) * 100);
      alerts.push({
        type: "budget_exceeded",
        severity: "warning",
        title: `${row.category} over budget`,
        message: `You've spent ${pct}% of your ${row.category} budget. You are over by ${overAmount.toLocaleString()} this cycle.`,
        dismissed: false
      });
    } else if (row.tone === "warning") {
      const pct = Math.round((row.actual / row.budgeted) * 100);
      alerts.push({
        type: "budget_warning",
        severity: "info",
        title: `${row.category} nearing limit`,
        message: `You've used ${pct}% of your ${row.category} budget. Consider slowing spending in this category.`,
        dismissed: false
      });
    }
  }

  return alerts;
}
