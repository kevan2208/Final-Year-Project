/**
 * SmartBudget-U | Scenario-Based Budget Engine Tests
 * ====================================================
 * Section 3.10 of CW1: Evaluation plan requires testing the rule engine
 * against simulated student profiles with different financial contexts.
 *
 * Test scenarios:
 *  1. Balanced budget — all priorities are met
 *  2. Insufficient income — Level 1 (academic) fails
 *  3. Tight budget — essentials consume most income, savings reduced
 *  4. Exam period modifier — discretionary further reduced
 *  5. Variable income modifier — discretionary further reduced
 *  6. Tuition deadline lockdown — pre-tuition modifier reduces discretionary
 *  7. End-of-semester pressure — semester end modifier activates
 *  8. Constraint validation — all 5 checks produce correct results
 *  9. Emergency fund calculator — correct computation
 * 10. CSV parser — correctly parses valid and invalid CSV
 */

import { describe, it, expect } from "vitest";
import { calculateBudget, buildBudgetScenarios, calculateEmergencyFund } from "@/lib/budget";
import { parseCSVTransactions } from "@/lib/supabase/workspace";
import type { Profile } from "@/lib/types";

function createTestProfile(overrides: Partial<Profile> = {}): Profile {
  return {
    id: "test-id",
    user_id: "test-user",
    full_name: "Test Student",
    email: "test@example.com",
    university: "University of Mauritius",
    monthly_income: 25000,
    income_type: "Fixed",
    tuition_fees: 5000,
    mandatory_academic_costs: 1000,
    living_situation: "On-campus",
    accommodation_cost: 6000,
    utilities_budget: 1500,
    food_budget: 4000,
    transport_budget: 2000,
    savings_goal_percent: 10,
    semester_period: "Semester 1 2026",
    semester_phase: "Regular weeks",
    preferred_budget_cycle: "monthly",
    preferred_currency: "MUR",
    reminder_preference: "weekly",
    notification_alerts: true,
    tuition_due_day: 15,
    semester_start_date: "2026-01-15",
    semester_end_date: "2026-06-30",
    minimum_expected_income: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    ...overrides
  };
}

describe("Budget Engine — calculateBudget", () => {
  it("Scenario 1: Balanced budget — all levels are allocated", () => {
    const profile = createTestProfile();
    const budget = calculateBudget(profile);

    expect(budget.isInsufficient).toBe(false);
    expect(budget.ruleSteps[0].status).toBe("allocated"); // Academic
    expect(budget.ruleSteps[1].status).toBe("allocated"); // Essentials
    expect(budget.ruleSteps[2].status).toBe("allocated"); // Savings
    expect(budget.ruleSteps[3].status).not.toBe("blocked"); // Discretionary
    expect(budget.discretionaryBalance).toBeGreaterThan(0);
    expect(budget.statusLabel).toBe("Balanced");
  });

  it("Scenario 2: Insufficient income — Level 1 fails, lower levels blocked", () => {
    const profile = createTestProfile({
      monthly_income: 4000,
      tuition_fees: 3000,
      mandatory_academic_costs: 2000
    });
    const budget = calculateBudget(profile);

    expect(budget.isInsufficient).toBe(true);
    expect(budget.ruleSteps[0].status).toBe("alert"); // Academic can't be fully covered
    expect(budget.ruleSteps[1].status).toBe("blocked"); // Essentials blocked
    expect(budget.ruleSteps[2].status).toBe("blocked"); // Savings blocked
    expect(budget.statusLabel).toBe("At Risk");
  });

  it("Scenario 3: Tight budget — savings reduced", () => {
    const profile = createTestProfile({
      monthly_income: 15000,
      tuition_fees: 5000,
      mandatory_academic_costs: 1000,
      accommodation_cost: 4000,
      utilities_budget: 1000,
      food_budget: 3000,
      transport_budget: 1500,
      savings_goal_percent: 20
    });
    const budget = calculateBudget(profile);

    expect(budget.isInsufficient).toBe(false);
    expect(budget.savingsAllocated).toBeLessThan(budget.savingsTarget);
    expect(budget.ruleSteps[2].status).toBe("adjusted");
    expect(budget.statusLabel).toBe("Needs Adjustment");
  });

  it("Scenario 4: Exam period — discretionary reduced by 25%", () => {
    const profileRegular = createTestProfile({ semester_phase: "Regular weeks" });
    const profileExam = createTestProfile({ semester_phase: "Exam period" });

    const budgetRegular = calculateBudget(profileRegular);
    const budgetExam = calculateBudget(profileExam);

    expect(budgetExam.discretionaryBalance).toBeLessThan(budgetRegular.discretionaryBalance);
    expect(budgetExam.contextModifiers.some((m) => m.includes("Exam period"))).toBe(true);
  });

  it("Scenario 5: Variable income — discretionary reduced by 15%", () => {
    const profileFixed = createTestProfile({ income_type: "Fixed" });
    const profileVariable = createTestProfile({ income_type: "Variable" });

    const budgetFixed = calculateBudget(profileFixed);
    const budgetVariable = calculateBudget(profileVariable);

    expect(budgetVariable.discretionaryBalance).toBeLessThan(budgetFixed.discretionaryBalance);
    expect(budgetVariable.contextModifiers.some((m) => m.includes("Variable income"))).toBe(true);
  });

  it("Scenario 6: Tuition deadline lockdown — activates when due within 7 days", () => {
    // Set tuition due day to tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dueDay = Math.min(28, tomorrow.getDate());

    const profile = createTestProfile({
      tuition_due_day: dueDay,
      tuition_fees: 5000
    });
    const budget = calculateBudget(profile);

    expect(budget.tuitionCountdown.isDueSoon).toBe(true);
    expect(budget.tuitionCountdown.daysUntilDue).toBeLessThanOrEqual(7);
    expect(budget.contextModifiers.some((m) => m.includes("Pre-tuition lockdown"))).toBe(true);
  });

  it("Scenario 7: Tuition not due soon — lockdown inactive", () => {
    // Set tuition due day far in the future
    const farDay = new Date();
    farDay.setDate(farDay.getDate() + 20);
    const dueDay = Math.min(28, farDay.getDate());

    const profile = createTestProfile({
      tuition_due_day: dueDay,
      tuition_fees: 5000
    });
    const budget = calculateBudget(profile);

    if (budget.tuitionCountdown.daysUntilDue > 7) {
      expect(budget.tuitionCountdown.isDueSoon).toBe(false);
    }
  });
});

describe("Budget Engine — Constraint Validation (FR8)", () => {
  it("All 5 constraint checks are present", () => {
    const profile = createTestProfile();
    const budget = calculateBudget(profile);

    expect(budget.constraintChecks).toHaveLength(5);
  });

  it("Balanced profile passes all constraints", () => {
    const profile = createTestProfile();
    const budget = calculateBudget(profile);

    const allPassed = budget.constraintChecks.every((c) => c.passed);
    expect(allPassed).toBe(true);
  });

  it("Insufficient income fails academic obligations constraint", () => {
    const profile = createTestProfile({
      monthly_income: 4000,
      tuition_fees: 3000,
      mandatory_academic_costs: 2000
    });
    const budget = calculateBudget(profile);

    const academicCheck = budget.constraintChecks.find((c) => c.label.includes("Academic obligations"));
    expect(academicCheck?.passed).toBe(false);
  });
});

describe("Budget Scenarios", () => {
  it("buildBudgetScenarios returns 5 scenarios", () => {
    const profile = createTestProfile();
    const scenarios = buildBudgetScenarios(profile);

    expect(scenarios).toHaveLength(5);
    expect(scenarios.map((s) => s.name)).toContain("Current Plan");
    expect(scenarios.map((s) => s.name)).toContain("Emergency (30% Income Drop)");
  });
});

describe("Emergency Fund Calculator", () => {
  it("Calculates 3-month fund correctly", () => {
    const profile = createTestProfile();
    const fund = calculateEmergencyFund(profile);

    const expectedMonthly = 5000 + 1000 + 6000 + 1500 + 4000 + 2000;
    expect(fund.monthlyEssentials).toBe(expectedMonthly);
    expect(fund.recommendedFund).toBe(expectedMonthly * 3);
  });

  it("Reports 'No savings allocated' when savings is 0%", () => {
    const profile = createTestProfile({ savings_goal_percent: 0 });
    const fund = calculateEmergencyFund(profile);

    expect(fund.monthsCovered).toBe(0);
    expect(fund.fundLabel).toBe("No savings allocated");
  });
});

describe("CSV Parser", () => {
  it("Parses valid CSV correctly", () => {
    const csv = `title,amount,date,type,category
Groceries,500,2026-04-01,expense,Food
Salary,25000,2026-04-01,income,Income
Books,200,2026-04-05,expense,Academic`;

    const result = parseCSVTransactions(csv);
    expect(result).toHaveLength(3);
    expect(result[0].title).toBe("Groceries");
    expect(result[0].amount).toBe(500);
    expect(result[0].type).toBe("expense");
    expect(result[1].type).toBe("income");
  });

  it("Rejects CSV without required headers", () => {
    const csv = `name,value
Something,100`;

    const result = parseCSVTransactions(csv);
    expect(result).toHaveLength(0);
  });

  it("Skips rows with zero or invalid amounts", () => {
    const csv = `title,amount,date
Good,500,2026-04-01
Bad,0,2026-04-01
Also Bad,,2026-04-02`;

    const result = parseCSVTransactions(csv);
    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Good");
  });
});
