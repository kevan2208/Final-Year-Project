export type LivingSituation = "On-campus" | "Off-campus" | "With family" | "Other";
export type IncomeType = "Fixed" | "Variable";
export type SemesterPhase = "Regular weeks" | "Exam period";
export type RecurrenceInterval = "weekly" | "fortnightly" | "monthly" | "semesterly";
export type AlertSeverity = "info" | "warning" | "critical";

export type Profile = {
  id: string;
  user_id: string;
  full_name?: string | null;
  email?: string | null;
  university?: string | null;
  monthly_income: number;
  income_type: IncomeType;
  tuition_fees: number;
  mandatory_academic_costs: number;
  living_situation: LivingSituation;
  accommodation_cost: number;
  utilities_budget: number;
  food_budget: number;
  transport_budget: number;
  savings_goal_percent: number;
  semester_period: string;
  semester_phase: SemesterPhase;
  preferred_budget_cycle: "monthly" | "semester";
  preferred_currency: "MUR" | "USD" | "EUR";
  reminder_preference: "weekly" | "monthly" | "off";
  notification_alerts: boolean;
  /* — new dissertation fields — */
  tuition_due_day: number;
  semester_start_date: string;
  semester_end_date: string;
  minimum_expected_income: number;
  /* — end — */
  created_at: string;
  updated_at: string;
};

export type ProfileInput = Omit<Profile, "id" | "created_at" | "updated_at">;

export type BudgetSummary = {
  income: number;
  tuition: number;
  academicObligations: number;
  essentials: number;
  savingsTarget: number;
  savingsAllocated: number;
  remainingBalance: number;
  discretionaryBalance: number;
  protectedBuffer: number;
  isInsufficient: boolean;
  progressPercent: number;
  statusLabel: string;
  insights: string[];
  explanations: string[];
  recommendedActions: string[];
  contextModifiers: string[];
  ruleSteps: Array<{
    level: number;
    title: string;
    allocated: number;
    status: "allocated" | "adjusted" | "blocked" | "alert";
    detail: string;
  }>;
  chartSegments: Array<{
    label: string;
    value: number;
    color: string;
  }>;
  /* — new constraint validation — */
  constraintChecks: Array<{
    label: string;
    passed: boolean;
    detail: string;
  }>;
  tuitionCountdown: {
    daysUntilDue: number;
    isDueSoon: boolean;
    dueDateLabel: string;
  };
  semesterProgress: {
    percent: number;
    label: string;
    daysRemaining: number;
  };
};

export type BudgetScenario = {
  name: string;
  description: string;
  budget: Pick<
    BudgetSummary,
    "savingsAllocated" | "discretionaryBalance" | "remainingBalance" | "progressPercent" | "isInsufficient" | "statusLabel"
  >;
};

export type WorkspaceTransaction = {
  id: string;
  title: string;
  description: string;
  type: "income" | "expense";
  amount: number;
  category: string;
  date: string;
  is_recurring: boolean;
  recurrence_interval: RecurrenceInterval | null;
};

export type WorkspaceGoal = {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  deadline: string;
};

export type WorkspaceBudgetLimit = {
  id: string;
  category: string;
  limitAmount: number;
  cycleKey: string;
};

export type WorkspacePreferences = {
  preferredBudgetCycle: "monthly" | "semester";
  currency: "MUR" | "USD" | "EUR";
  reminderPreference: "weekly" | "monthly" | "off";
  notificationAlerts: boolean;
  livingSituation: LivingSituation;
  academicTerm: string;
  darkMode: boolean;
};

export type WorkspaceInsight = {
  id: string;
  title: string;
  body: string;
  reason: string;
  tone: "info" | "warning" | "success";
};

export type AlertRecord = {
  id: string;
  type: "tuition_risk" | "essential_risk" | "savings_risk" | "overspend" | "low_balance" | "tuition_due_soon" | "budget_exceeded" | "budget_warning";
  severity: AlertSeverity;
  title: string;
  message: string;
  dismissed: boolean;
  created_at: string;
};

export type WorkspaceState = {
  transactions: WorkspaceTransaction[];
  goals: WorkspaceGoal[];
  budgets: WorkspaceBudgetLimit[];
  alerts: AlertRecord[];
  preferences: WorkspacePreferences;
};
