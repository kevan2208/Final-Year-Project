import type { BudgetScenario, BudgetSummary, Profile } from "@/lib/types";
import { safeNumber } from "@/lib/utils";

type BudgetInput = Pick<
  Profile,
  | "monthly_income"
  | "income_type"
  | "tuition_fees"
  | "mandatory_academic_costs"
  | "living_situation"
  | "accommodation_cost"
  | "utilities_budget"
  | "food_budget"
  | "transport_budget"
  | "savings_goal_percent"
  | "semester_phase"
  | "tuition_due_day"
  | "semester_start_date"
  | "semester_end_date"
  | "minimum_expected_income"
>;

/* ── Tuition countdown helpers ─────────────────────── */

function computeTuitionCountdown(dueDay: number): BudgetSummary["tuitionCountdown"] {
  const today = new Date();
  const currentDay = today.getDate();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  const safeDueDay = Math.max(1, Math.min(28, dueDay || 1));

  let dueDate: Date;
  if (currentDay <= safeDueDay) {
    dueDate = new Date(currentYear, currentMonth, safeDueDay);
  } else {
    dueDate = new Date(currentYear, currentMonth + 1, safeDueDay);
  }

  const diffMs = dueDate.getTime() - today.getTime();
  const daysUntilDue = Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));

  return {
    daysUntilDue,
    isDueSoon: daysUntilDue <= 7,
    dueDateLabel: dueDate.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
  };
}

/* ── Semester progress helpers ─────────────────────── */

function computeSemesterProgress(startDate: string, endDate: string): BudgetSummary["semesterProgress"] {
  const today = new Date();
  const start = new Date(startDate);
  const end = new Date(endDate);

  if (!startDate || !endDate || isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) {
    return { percent: 0, label: "Semester dates not set", daysRemaining: 0 };
  }

  const totalDays = Math.max(1, (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const elapsed = Math.max(0, (today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  const percent = Math.max(0, Math.min(100, Math.round((elapsed / totalDays) * 100)));
  const daysRemaining = Math.max(0, Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)));

  let label: string;
  if (percent <= 0) label = "Semester has not started yet";
  else if (percent >= 100) label = "Semester has ended";
  else if (percent > 85) label = "Final weeks of semester";
  else if (percent > 50) label = "Second half of semester";
  else label = "First half of semester";

  return { percent, label, daysRemaining };
}

/* ── Main budget calculation ───────────────────────── */

function calculateBudgetFromInput(input: BudgetInput): BudgetSummary {
  const income = safeNumber(input.monthly_income, 0);
  const tuition = safeNumber(input.tuition_fees, 0);
  const academicObligations = safeNumber(input.tuition_fees, 0) + safeNumber(input.mandatory_academic_costs, 0);
  const essentialRequested =
    safeNumber(input.accommodation_cost, 0) +
    safeNumber(input.utilities_budget, 0) +
    safeNumber(input.food_budget, 0) +
    safeNumber(input.transport_budget, 0);
  const savingsTarget = Math.max(0, income * (safeNumber(input.savings_goal_percent, 0) / 100));

  const essentialThresholds: Record<Profile["living_situation"], number> = {
    "On-campus": 0.55,
    "Off-campus": 0.65,
    "With family": 0.4,
    Other: 0.5
  };

  const afterAcademic = income - academicObligations;
  const essentialsAllocated = Math.max(0, Math.min(essentialRequested, Math.max(0, afterAcademic)));
  const afterEssentials = afterAcademic - essentialsAllocated;
  const savingsAllocated = Math.max(0, Math.min(savingsTarget, Math.max(0, afterEssentials)));
  const remainingBalance = Math.max(0, income - academicObligations - essentialsAllocated - savingsAllocated);

  /* ── Context modifiers ─────────── */

  let discretionaryFactor = 1;
  const contextModifiers: string[] = [];

  if (input.semester_phase === "Exam period") {
    discretionaryFactor -= 0.25;
    contextModifiers.push("Exam period rule: discretionary allowance reduced by 25% to preserve funds for academic priorities.");
  }

  if (input.income_type === "Variable") {
    discretionaryFactor -= 0.15;
    contextModifiers.push("Variable income rule: discretionary allowance reduced by 15% to preserve a financial buffer.");
  }

  /* ── Tuition deadline modifier ─── */

  const tuitionCountdown = computeTuitionCountdown(safeNumber(input.tuition_due_day, 1));

  if (tuitionCountdown.isDueSoon && tuition > 0) {
    discretionaryFactor -= 0.20;
    contextModifiers.push(`Pre-tuition lockdown: tuition payment is due in ${tuitionCountdown.daysUntilDue} day(s). Discretionary allowance reduced by 20% to preserve funds.`);
  }

  /* ── Semester end modifier ─────── */

  const semesterProgress = computeSemesterProgress(input.semester_start_date ?? "", input.semester_end_date ?? "");

  if (semesterProgress.percent > 85 && semesterProgress.daysRemaining > 0) {
    discretionaryFactor -= 0.10;
    contextModifiers.push(`End-of-semester pressure: only ${semesterProgress.daysRemaining} day(s) remain. Discretionary allowance reduced by 10%.`);
  }

  const discretionaryBalance = Math.max(0, Number((remainingBalance * Math.max(0.3, discretionaryFactor)).toFixed(0)));
  const protectedBuffer = Math.max(0, remainingBalance - discretionaryBalance);
  const isInsufficient = afterAcademic < 0 || afterEssentials < 0;
  const statusLabel = isInsufficient
    ? "At Risk"
    : savingsAllocated < savingsTarget
      ? "Needs Adjustment"
      : "Balanced";

  const progressPercent =
    savingsTarget > 0 ? Math.max(0, Math.min(100, (savingsAllocated / savingsTarget) * 100)) : 100;

  /* ── Generate insights, explanations, actions ────── */

  const insights: string[] = [];
  const explanations: string[] = [];
  const recommendedActions: string[] = [];

  /* ── Rule steps ────────────────── */

  const ruleSteps: BudgetSummary["ruleSteps"] = [];

  ruleSteps.push({
    level: 1,
    title: "Academic Obligations",
    allocated: Math.max(0, Math.min(academicObligations, income)),
    status: afterAcademic < 0 ? "alert" : "allocated",
    detail:
      afterAcademic < 0
        ? "Income is insufficient to fully cover tuition and mandatory academic costs."
        : "Tuition and mandatory academic costs were fully allocated before any lower-priority category."
  });

  ruleSteps.push({
    level: 2,
    title: "Essential Living Expenses",
    allocated: essentialsAllocated,
    status: afterAcademic < 0 ? "blocked" : afterEssentials < 0 ? "alert" : essentialsAllocated < essentialRequested ? "adjusted" : "allocated",
    detail:
      afterAcademic < 0
        ? "Essential expenses were not evaluated because Level 1 failed."
        : afterEssentials < 0
          ? "Essential living costs exceed what remains after academic obligations."
          : "Accommodation, utilities, food, and transport were allocated after academic obligations."
  });

  ruleSteps.push({
    level: 3,
    title: "Savings Allocation",
    allocated: savingsAllocated,
    status: afterEssentials < 0 ? "blocked" : savingsAllocated < savingsTarget ? "adjusted" : "allocated",
    detail:
      afterEssentials < 0
        ? "Savings were blocked because higher-priority categories consumed the available income."
        : savingsAllocated < savingsTarget
          ? "Savings were adjusted downward because higher-priority commitments took precedence."
          : "The requested savings percentage was allocated after essentials."
  });

  ruleSteps.push({
    level: 4,
    title: "Discretionary Spending",
    allocated: discretionaryBalance,
    status: remainingBalance <= 0 ? "blocked" : discretionaryBalance < remainingBalance ? "adjusted" : "allocated",
    detail:
      remainingBalance <= 0
        ? "No funds remained for discretionary spending after higher-priority allocations."
        : discretionaryBalance < remainingBalance
          ? "Context modifiers reduced discretionary spending and preserved a protected buffer."
          : "All remaining funds were available for discretionary spending."
  });

  /* ── Constraint validation checks (FR8) ────── */

  const constraintChecks: BudgetSummary["constraintChecks"] = [
    {
      label: "Total allocations ≤ income",
      passed: (academicObligations + essentialsAllocated + savingsAllocated + discretionaryBalance) <= income,
      detail: `Total allocated: ${Math.round(academicObligations + essentialsAllocated + savingsAllocated + discretionaryBalance)} / Income: ${income}`
    },
    {
      label: "No negative balances",
      passed: remainingBalance >= 0 && discretionaryBalance >= 0,
      detail: remainingBalance >= 0 ? "All balances are non-negative." : "A negative balance was detected and corrected."
    },
    {
      label: "Academic obligations covered",
      passed: afterAcademic >= 0,
      detail: afterAcademic >= 0 ? "Tuition and academic costs fit within income." : `Shortfall of ${Math.abs(Math.round(afterAcademic))} detected.`
    },
    {
      label: "Essential expenses covered",
      passed: afterEssentials >= 0,
      detail: afterEssentials >= 0 ? "All essential living costs fit within remaining income." : `Shortfall of ${Math.abs(Math.round(afterEssentials))} after essentials.`
    },
    {
      label: "Savings goal achievable",
      passed: savingsAllocated >= savingsTarget,
      detail: savingsAllocated >= savingsTarget ? "Full savings target met." : `Savings reduced from ${Math.round(savingsTarget)} to ${Math.round(savingsAllocated)}.`
    }
  ];

  /* ── Insight generation ────────── */

  if (academicObligations > income * 0.45) {
    insights.push("Academic obligations take a large share of your monthly income.");
    explanations.push("The model flags academic obligations when they use more than 45% of monthly income because they sharply reduce room for essentials and savings.");
  }

  if (essentialRequested > income * essentialThresholds[input.living_situation]) {
    insights.push("Your essential living expenses are high for your current living situation.");
    explanations.push(
      `Essential expenses are checked against a living-situation threshold. For ${input.living_situation.toLowerCase()} students, the current threshold is ${Math.round(
        essentialThresholds[input.living_situation] * 100
      )}% of monthly income.`
    );
  }

  if (afterAcademic < 0) {
    insights.push("Your income does not cover tuition and mandatory academic costs. Lower-priority allocations have been halted.");
    recommendedActions.push("Increase available income or reduce the monthly tuition instalment before planning other categories.");
    recommendedActions.push("Treat non-essential spending as zero until academic obligations are covered.");
  } else if (afterEssentials < 0) {
    insights.push("Your income covers academic obligations but not your full essential living costs. Savings and discretionary allocations have been restricted.");
    recommendedActions.push("Reduce accommodation, utility, food, or transport costs before maintaining savings targets.");
    recommendedActions.push("If possible, revise fixed living costs such as rent or campus transport commitments.");
  } else if (savingsAllocated < savingsTarget) {
    insights.push("Your current budget does not fully meet your savings goal. Lower-priority allocations were reduced to protect higher-priority commitments.");
    recommendedActions.push("Keep the current priority order and lower non-essential spending until the savings goal becomes achievable.");
    recommendedActions.push("If this semester is financially heavy, temporarily lower the savings percentage.");
  } else {
    insights.push("Your current inputs satisfy the full priority hierarchy: academic costs, essentials, savings, then discretionary spending.");
    recommendedActions.push("Keep monitoring your essential costs so the current allocation order remains sustainable.");
    recommendedActions.push("Use the remaining discretionary amount as a ceiling rather than a spending target.");
  }

  if (input.semester_phase === "Exam period") {
    insights.push("Exam period context reduces discretionary spending to preserve funds for academic needs.");
    recommendedActions.push("Reserve part of the remaining balance for exam-related printing, materials, or travel.");
  }

  if (input.income_type === "Variable") {
    insights.push("Variable income increases risk, so the system preserves part of the remaining balance as a buffer.");
    recommendedActions.push("Recalculate your profile whenever your monthly income changes.");
  }

  if (tuitionCountdown.isDueSoon && tuition > 0) {
    insights.push(`Tuition payment is due in ${tuitionCountdown.daysUntilDue} day(s). Pre-tuition lockdown is active.`);
    recommendedActions.push("Avoid any non-essential spending until the tuition payment has been made.");
  }

  if (semesterProgress.percent > 85 && semesterProgress.daysRemaining > 0) {
    insights.push(`Only ${semesterProgress.daysRemaining} day(s) remain in the semester. End-of-semester spending pressure is active.`);
    recommendedActions.push("Prioritise final academic expenses and reduce discretionary spending for the remaining weeks.");
  }

  if (input.living_situation === "Off-campus") {
    insights.push("Off-campus living often adds hidden monthly costs. Track rent, utilities, and commuting carefully.");
    explanations.push("Living situation changes expected cost patterns, so off-campus students receive stronger cautionary guidance.");
  } else if (input.living_situation === "With family") {
    explanations.push("With-family living usually lowers accommodation pressure, so the system expects a lower share of income to be used by essentials.");
  }

  if (input.income_type === "Variable" && safeNumber(input.minimum_expected_income, 0) > 0) {
    const minIncome = safeNumber(input.minimum_expected_income, 0);
    if (income > minIncome * 1.3) {
      insights.push("Your current income is significantly above your minimum expected amount. Consider saving the surplus.");
      recommendedActions.push(`Your minimum expected income is ${minIncome}. Consider directing the extra ${Math.round(income - minIncome)} toward savings or an emergency fund.`);
    }
  }

  if (!explanations.length) {
    explanations.push("The budget is prioritised in a fixed order: academic obligations, essential living costs, savings target, then discretionary spending.");
  }

  if (!contextModifiers.length) {
    contextModifiers.push("No additional context modifier reduced discretionary spending in this profile.");
  }

  return {
    income,
    tuition,
    academicObligations,
    essentials: essentialsAllocated,
    savingsTarget,
    savingsAllocated,
    remainingBalance,
    discretionaryBalance,
    protectedBuffer,
    isInsufficient,
    progressPercent,
    statusLabel,
    insights,
    explanations,
    recommendedActions,
    contextModifiers,
    ruleSteps,
    constraintChecks,
    tuitionCountdown,
    semesterProgress,
    chartSegments: [
      { label: "Academic", value: Math.max(academicObligations, 0), color: "#9f4a45" },
      { label: "Essentials", value: Math.max(essentialsAllocated, 0), color: "#d94b42" },
      { label: "Savings", value: Math.max(savingsAllocated, 0), color: "#c86a62" },
      { label: "Discretionary", value: Math.max(discretionaryBalance, 0), color: "#edd0cd" }
    ]
  };
}

export function calculateBudget(profile: Profile): BudgetSummary {
  return calculateBudgetFromInput(profile);
}

export function buildBudgetScenarios(profile: Profile): BudgetScenario[] {
  const leanerEssentials = calculateBudgetFromInput({
    ...profile,
    food_budget: Number((profile.food_budget * 0.9).toFixed(0)),
    transport_budget: Number((profile.transport_budget * 0.9).toFixed(0))
  });

  const savingsFirst = calculateBudgetFromInput({
    ...profile,
    savings_goal_percent: Math.min(profile.savings_goal_percent + 5, 30),
    food_budget: Number((profile.food_budget * 0.95).toFixed(0))
  });

  const semesterPressure = calculateBudgetFromInput({
    ...profile,
    tuition_fees: Number((profile.tuition_fees * 1.1).toFixed(0))
  });

  const emergencyScenario = calculateBudgetFromInput({
    ...profile,
    monthly_income: Number((profile.monthly_income * 0.7).toFixed(0))
  });

  return [
    {
      name: "Current Plan",
      description: "Your saved budgeting inputs without adjustments.",
      budget: calculateBudget(profile)
    },
    {
      name: "Leaner Essentials",
      description: "Food and transport reduced by 10% to test affordability.",
      budget: leanerEssentials
    },
    {
      name: "Tuition Pressure",
      description: "A stress-test where tuition increases by 10% during the semester.",
      budget: semesterPressure
    },
    {
      name: "Savings First",
      description: "A more ambitious savings target with a small food-budget reduction.",
      budget: savingsFirst
    },
    {
      name: "Emergency (30% Income Drop)",
      description: "What happens if your income drops by 30%? Tests financial resilience.",
      budget: emergencyScenario
    }
  ];
}

/* ── Emergency fund calculator ──── */

export function calculateEmergencyFund(profile: Profile): {
  monthlyEssentials: number;
  recommendedFund: number;
  monthsCovered: number;
  fundLabel: string;
} {
  const monthlyEssentials =
    safeNumber(profile.tuition_fees, 0) +
    safeNumber(profile.mandatory_academic_costs, 0) +
    safeNumber(profile.accommodation_cost, 0) +
    safeNumber(profile.utilities_budget, 0) +
    safeNumber(profile.food_budget, 0) +
    safeNumber(profile.transport_budget, 0);

  const recommendedFund = monthlyEssentials * 3;
  const currentSavings = safeNumber(profile.monthly_income, 0) * (safeNumber(profile.savings_goal_percent, 0) / 100);
  const monthsCovered = currentSavings > 0 ? Math.round(recommendedFund / currentSavings) : 0;

  let fundLabel: string;
  if (monthsCovered <= 0) fundLabel = "No savings allocated";
  else if (monthsCovered <= 3) fundLabel = "Building toward target";
  else if (monthsCovered <= 6) fundLabel = "On track";
  else fundLabel = "Well covered";

  return {
    monthlyEssentials,
    recommendedFund,
    monthsCovered,
    fundLabel
  };
}
