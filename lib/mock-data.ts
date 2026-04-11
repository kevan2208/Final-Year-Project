import type { Profile } from "@/lib/types";

export type DemoTransaction = {
  id: string;
  title: string;
  description: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  date: string;
};

export type DemoGoal = {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
};

export type DemoNotification = {
  id: string;
  title: string;
  body: string;
  tone: "info" | "warning" | "success";
};

export const studentCategories = [
  "Food",
  "Transport",
  "Rent / Accommodation",
  "Utilities",
  "Tuition / Fees",
  "Books / Study Materials",
  "Personal Care",
  "Entertainment",
  "Shopping",
  "Health",
  "Family Support",
  "Other"
];

export function buildDemoTransactions(profile?: Profile | null): DemoTransaction[] {
  const income = profile?.monthly_income ?? 25000;
  const accommodation = profile?.accommodation_cost ?? 8000;
  const utilities = profile?.utilities_budget ?? 1200;
  const food = profile?.food_budget ?? 4200;
  const transport = profile?.transport_budget ?? 1800;
  const tuition = profile?.tuition_fees ?? 6500;

  return [
    { id: "tx1", title: "Part-time Salary", description: "Campus job payment", type: "income", amount: income * 0.65, category: "Income", date: "2026-04-01" },
    { id: "tx2", title: "Family Support", description: "Monthly transfer", type: "income", amount: income * 0.35, category: "Income", date: "2026-04-03" },
    { id: "tx3", title: "Tuition Instalment", description: "Semester fee allocation", type: "expense", amount: tuition, category: "Tuition / Fees", date: "2026-04-04" },
    { id: "tx4", title: "Accommodation", description: "Monthly housing payment", type: "expense", amount: accommodation, category: "Rent / Accommodation", date: "2026-04-05" },
    { id: "tx5", title: "Groceries", description: "Weekly supermarket spend", type: "expense", amount: food * 0.45, category: "Food", date: "2026-04-08" },
    { id: "tx6", title: "Bus and Metro", description: "Transport top-up", type: "expense", amount: transport * 0.55, category: "Transport", date: "2026-04-10" },
    { id: "tx7", title: "Utilities", description: "Electricity and internet", type: "expense", amount: utilities, category: "Utilities", date: "2026-04-12" },
    { id: "tx8", title: "Study Materials", description: "Printing and lab sheets", type: "expense", amount: 750, category: "Books / Study Materials", date: "2026-04-15" },
    { id: "tx9", title: "Coffee Runs", description: "Small repeated discretionary spend", type: "expense", amount: 420, category: "Entertainment", date: "2026-04-17" },
    { id: "tx10", title: "Pharmacy", description: "Basic health expenses", type: "expense", amount: 380, category: "Health", date: "2026-04-18" }
  ];
}

export function buildBudgetLimits(profile?: Profile | null) {
  const accommodation = profile?.accommodation_cost ?? 8000;
  const utilities = profile?.utilities_budget ?? 1200;
  const food = profile?.food_budget ?? 4200;
  const transport = profile?.transport_budget ?? 1800;
  const tuition = profile?.tuition_fees ?? 6500;

  return [
    { category: "Food", budgeted: food, actual: Math.round(food * 1.08), tone: "warning" as const },
    { category: "Transport", budgeted: transport, actual: Math.round(transport * 0.92), tone: "safe" as const },
    { category: "Rent / Accommodation", budgeted: accommodation, actual: accommodation, tone: "safe" as const },
    { category: "Utilities", budgeted: utilities, actual: Math.round(utilities * 1.04), tone: "warning" as const },
    { category: "Tuition / Fees", budgeted: tuition, actual: tuition, tone: "safe" as const }
  ];
}

export function buildSavingsGoals(profile?: Profile | null): DemoGoal[] {
  const income = profile?.monthly_income ?? 25000;
  return [
    { id: "goal1", title: "Emergency Buffer", targetAmount: income * 1.5, currentAmount: income * 0.42, deadline: "2026-08-30" },
    { id: "goal2", title: "Next Semester Deposit", targetAmount: income * 2.2, currentAmount: income * 0.9, deadline: "2026-09-15" }
  ];
}

export function buildNotifications(profile?: Profile | null): DemoNotification[] {
  const variable = profile?.income_type === "Variable";
  return [
    {
      id: "note1",
      title: "Budget checkpoint",
      body: "Your food spending is slightly above the monthly budget range. Review weekly purchases before month-end.",
      tone: "warning"
    },
    {
      id: "note2",
      title: variable ? "Income variability detected" : "Savings progress is steady",
      body: variable
        ? "Because your income is variable, SmartBudget-U keeps a stronger protected buffer before discretionary spending."
        : "You are currently on track to meet your baseline savings target.",
      tone: variable ? "info" : "success"
    }
  ];
}

export function buildWeeklyTrend(profile?: Profile | null) {
  const income = profile?.monthly_income ?? 25000;
  return [
    { week: "W1", spending: income * 0.22, income: income * 0.3 },
    { week: "W2", spending: income * 0.19, income: income * 0.25 },
    { week: "W3", spending: income * 0.27, income: income * 0.25 },
    { week: "W4", spending: income * 0.14, income: income * 0.2 }
  ];
}

export function buildCategoryMix(profile?: Profile | null) {
  const budgets = buildBudgetLimits(profile);
  const colors = ["#4f46e5", "#7c3aed", "#60a5fa", "#22c55e", "#f59e0b"];
  return budgets.map((item, index) => ({
    name: item.category,
    value: item.actual,
    color: colors[index % colors.length]
  }));
}

export function buildRuleBasedInsights(profile?: Profile | null) {
  const limits = buildBudgetLimits(profile);
  const lowHeadroom = limits.filter((item) => item.actual >= item.budgeted * 0.95);
  const insights: Array<{
    title: string;
    body: string;
    tone: "info" | "warning" | "success";
  }> = [
    {
      title: "Food spending is trending high",
      body: "Your food spend is above budget this month. Small reductions across the next two weeks would stabilise your monthly balance.",
      tone: "warning" as const
    },
    {
      title: "Savings target is still reachable",
      body: "Your current spending pattern still leaves room to hit your savings goal if discretionary costs stay controlled.",
      tone: "success" as const
    }
  ];

  if ((profile?.semester_phase ?? "Regular weeks") === "Exam period") {
    insights.push({
      title: "Exam-period protection active",
      body: "SmartBudget-U is reducing discretionary flexibility because exam periods often bring short-term academic costs.",
      tone: "info" as const
    });
  }

  if (lowHeadroom.length >= 3) {
    insights.push({
      title: "Budget pressure across multiple categories",
      body: "Several categories are close to or above budget. Review accommodation, food, and utilities before adding non-essential spend.",
      tone: "warning" as const
    });
  }

  return insights;
}
