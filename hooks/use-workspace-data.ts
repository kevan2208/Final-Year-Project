"use client";

import { useEffect, useMemo, useState } from "react";
import { calculateBudget } from "@/lib/budget";
import { createClient } from "@/lib/supabase/browser";
import {
  createAlertRecord,
  createGoalRecord,
  createTransaction,
  deleteGoalRecord,
  deleteTransactionRecord,
  dismissAlertRecord,
  fetchWorkspaceSnapshot,
  parseCSVTransactions,
  saveBudgetLimits as persistBudgetLimits,
  savePreferences,
  saveProfileFields,
  updateGoalRecord,
  updateTransactionRecord
} from "@/lib/supabase/workspace";
import type {
  AlertRecord,
  Profile,
  WorkspaceBudgetLimit,
  WorkspaceGoal,
  WorkspacePreferences,
  WorkspaceState,
  WorkspaceTransaction
} from "@/lib/types";
import { safeNumber } from "@/lib/utils";
import {
  buildBudgetRows,
  buildCategoryMixFromTransactions,
  buildEffectiveProfile,
  buildWeeklyTrendFromTransactions,
  buildWorkspaceInsights,
  createEmptyWorkspace,
  filterTransactionsForBudgetCycle,
  filterTransactionsForCurrentMonth,
  generateAlerts,
  getBudgetCycleKey,
  getBudgetCycleLabel,
  normalizeProfile,
  sortTransactionsByDate
} from "@/lib/workspace";

type BudgetHealth = {
  label: "Stable" | "Watch closely" | "At risk";
  tone: "success" | "warning" | "danger";
  reason: string;
};

type MonthlyReview = {
  topCategory: string;
  remainingBalance: number;
  recommendation: string;
};

export function useWorkspaceData({ userId, profile }: { userId: string; profile: Profile }) {
  const supabase = useMemo(() => createClient(), []);
  const [profileState, setProfileState] = useState<Profile>(() => normalizeProfile(profile));
  const [workspace, setWorkspace] = useState<WorkspaceState>(() => createEmptyWorkspace(normalizeProfile(profile)));
  const [isHydrated, setIsHydrated] = useState(false);
  const [lastMessage, setLastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setIsHydrated(false);

      try {
        const snapshot = await fetchWorkspaceSnapshot(supabase, userId, normalizeProfile(profile));
        if (!active) return;

        setProfileState(snapshot.profile);
        setWorkspace({
          transactions: snapshot.transactions,
          goals: snapshot.goals,
          budgets: snapshot.budgets,
          alerts: snapshot.alerts,
          preferences: createEmptyWorkspace(snapshot.profile).preferences
        });

        if (snapshot.issues.length > 0) {
          setLastMessage(snapshot.issues[0]);
        }
      } catch {
        if (!active) return;
        setProfileState(normalizeProfile(profile));
        setWorkspace(createEmptyWorkspace(normalizeProfile(profile)));
        setLastMessage("Unable to load your latest data right now.");
      } finally {
        if (active) {
          setIsHydrated(true);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [profile, supabase, userId]);

  async function addTransaction(transaction: Omit<WorkspaceTransaction, "id">) {
    try {
      const created = await createTransaction(supabase, userId, transaction);
      setWorkspace((current) => ({
        ...current,
        transactions: sortTransactionsByDate([created, ...current.transactions])
      }));
      setLastMessage(`${transaction.type === "income" ? "Income" : "Expense"} added successfully.`);
    } catch (error) {
      setLastMessage(error instanceof Error ? error.message : typeof error === "object" && error !== null && "message" in error ? String(error.message) : "Unable to save the transaction.");
    }
  }

  async function updateTransaction(transactionId: string, patch: Partial<WorkspaceTransaction>) {
    try {
      const updated = await updateTransactionRecord(supabase, userId, transactionId, patch);
      setWorkspace((current) => ({
        ...current,
        transactions: sortTransactionsByDate(current.transactions.map((item) => (item.id === transactionId ? updated : item)))
      }));
      setLastMessage("Transaction updated.");
    } catch (error) {
      setLastMessage(error instanceof Error ? error.message : typeof error === "object" && error !== null && "message" in error ? String(error.message) : "Unable to update the transaction.");
    }
  }

  async function deleteTransaction(transactionId: string) {
    try {
      await deleteTransactionRecord(supabase, userId, transactionId);
      setWorkspace((current) => ({
        ...current,
        transactions: current.transactions.filter((item) => item.id !== transactionId)
      }));
      setLastMessage("Transaction removed.");
    } catch (error) {
      setLastMessage(error instanceof Error ? error.message : typeof error === "object" && error !== null && "message" in error ? String(error.message) : "Unable to remove the transaction.");
    }
  }

  async function addGoal(goal: Omit<WorkspaceGoal, "id">) {
    try {
      const created = await createGoalRecord(supabase, userId, goal);
      setWorkspace((current) => ({
        ...current,
        goals: [...current.goals, created]
      }));
      setLastMessage("Savings goal created.");
    } catch (error) {
      setLastMessage(error instanceof Error ? error.message : typeof error === "object" && error !== null && "message" in error ? String(error.message) : "Unable to save the goal.");
    }
  }

  async function updateGoal(goalId: string, goal: Omit<WorkspaceGoal, "id">) {
    try {
      const updated = await updateGoalRecord(supabase, userId, goalId, goal);
      setWorkspace((current) => ({
        ...current,
        goals: current.goals.map((item) => (item.id === goalId ? updated : item))
      }));
      setLastMessage("Goal updated.");
    } catch (error) {
      setLastMessage(error instanceof Error ? error.message : typeof error === "object" && error !== null && "message" in error ? String(error.message) : "Unable to update the goal.");
    }
  }

  async function deleteGoal(goalId: string) {
    try {
      await deleteGoalRecord(supabase, userId, goalId);
      setWorkspace((current) => ({
        ...current,
        goals: current.goals.filter((item) => item.id !== goalId)
      }));
      setLastMessage("Goal removed.");
    } catch (error) {
      setLastMessage(error instanceof Error ? error.message : typeof error === "object" && error !== null && "message" in error ? String(error.message) : "Unable to remove the goal.");
    }
  }

  async function updatePreferences(preferences: Partial<WorkspacePreferences>) {
    const nextPreferences = {
      ...workspace.preferences,
      ...preferences
    };

    try {
      const nextProfile = await savePreferences(supabase, userId, nextPreferences);
      setProfileState(nextProfile);
      setWorkspace((current) => ({
        ...current,
        preferences: {
          ...current.preferences,
          ...nextPreferences
        }
      }));
      setLastMessage("Settings updated.");
    } catch (error) {
      setLastMessage(error instanceof Error ? error.message : typeof error === "object" && error !== null && "message" in error ? String(error.message) : "Unable to save your settings.");
    }
  }

  async function updateProfileFields(fields: Partial<Pick<Profile, "full_name" | "university" | "semester_period" | "income_type" | "monthly_income" | "tuition_fees" | "accommodation_cost" | "food_budget" | "transport_budget" | "savings_goal_percent">>) {
    try {
      const nextProfile = await saveProfileFields(supabase, userId, fields);
      setProfileState(nextProfile);
      setLastMessage("Profile updated.");
    } catch (error) {
      setLastMessage(error instanceof Error ? error.message : typeof error === "object" && error !== null && "message" in error ? String(error.message) : "Unable to update profile.");
    }
  }

  async function saveBudgetLimits(limits: Array<{ category: string; limitAmount: number }>) {
    const effectiveProfile = buildEffectiveProfile(profileState, workspace.preferences);
    const cycleKey = getBudgetCycleKey(workspace.preferences, effectiveProfile);

    try {
      const saved = await persistBudgetLimits(supabase, userId, cycleKey, limits);
      setWorkspace((current) => ({
        ...current,
        budgets: [...current.budgets.filter((item) => item.cycleKey !== cycleKey), ...saved]
      }));
      setLastMessage("Budget limits saved.");
    } catch (error) {
      setLastMessage(error instanceof Error ? error.message : typeof error === "object" && error !== null && "message" in error ? String(error.message) : "Unable to save budget limits.");
    }
  }

  async function dismissAlert(alertId: string) {
    await dismissAlertRecord(supabase, userId, alertId);
    setWorkspace((current) => ({
      ...current,
      alerts: current.alerts.map((a) => a.id === alertId ? { ...a, dismissed: true } : a)
    }));
  }

  async function importCSV(csvText: string) {
    const parsed = parseCSVTransactions(csvText);
    if (parsed.length === 0) {
      setLastMessage("No valid transactions found in CSV. Ensure headers include: title, amount, date.");
      return 0;
    }

    let imported = 0;
    for (const tx of parsed) {
      try {
        await addTransaction(tx);
        imported++;
      } catch {
        // skip failed rows
      }
    }
    setLastMessage(`Imported ${imported} of ${parsed.length} transactions from CSV.`);
    return imported;
  }

  const derived = useMemo(() => {
    const effectiveProfile = buildEffectiveProfile(profileState, workspace.preferences);
    const currentMonthTransactions = filterTransactionsForCurrentMonth(workspace.transactions);
    const cycleTransactions = filterTransactionsForBudgetCycle(workspace.transactions, workspace.preferences);
    const budgetCycleKey = getBudgetCycleKey(workspace.preferences, effectiveProfile);
    const budgetCycleLabel = getBudgetCycleLabel(workspace.preferences, effectiveProfile);

    const totalIncome = currentMonthTransactions
      .filter((item) => item.type === "income")
      .reduce((sum, item) => sum + safeNumber(item.amount, 0), 0);

    const totalSpending = currentMonthTransactions
      .filter((item) => item.type === "expense")
      .reduce((sum, item) => sum + safeNumber(item.amount, 0), 0);

    const totalBalance = totalIncome - totalSpending;
    const budgetRows = buildBudgetRows(effectiveProfile, cycleTransactions, workspace.budgets, budgetCycleKey);
    const categoryMix = buildCategoryMixFromTransactions(currentMonthTransactions);
    const weeklyTrend = buildWeeklyTrendFromTransactions(currentMonthTransactions);
    const budget = calculateBudget(effectiveProfile);
    const insights = workspace.preferences.notificationAlerts
      ? buildWorkspaceInsights({
          profile: effectiveProfile,
          transactions: currentMonthTransactions,
          budgetRows,
          goals: workspace.goals,
          remainingBalance: totalBalance
        })
      : [];

    const activeAlerts = workspace.alerts.filter((a) => !a.dismissed);
    const generatedAlerts = generateAlerts(effectiveProfile, budget, budgetRows);

    const largestCategory = [...categoryMix].sort((a, b) => b.value - a.value)[0];
    const recommendation =
      insights.find((item) => item.tone === "warning")?.body ??
      budget.recommendedActions[0] ??
      "Keep tracking your spending so the dashboard stays accurate.";

    const budgetHealth: BudgetHealth = budget.isInsufficient || totalBalance < 0
      ? {
          label: "At risk",
          tone: "danger",
          reason: "Core costs are taking more than the current income can support."
        }
      : budgetRows.some((row) => row.tone === "over") || insights.some((item) => item.tone === "warning")
        ? {
            label: "Watch closely",
            tone: "warning",
            reason: "One or more categories need attention this cycle."
          }
        : {
            label: "Stable",
            tone: "success",
            reason: "Spending is currently within a manageable range."
          };

    const monthlyReview: MonthlyReview = {
      topCategory: largestCategory?.name ?? "No spending yet",
      remainingBalance: totalBalance,
      recommendation
    };

    return {
      effectiveProfile,
      budget,
      budgetHealth,
      monthlyReview,
      currentMonthTransactions,
      budgetCycleKey,
      budgetCycleLabel,
      currency: workspace.preferences.currency,
      alertsEnabled: workspace.preferences.notificationAlerts,
      preferredBudgetCycle: workspace.preferences.preferredBudgetCycle,
      darkMode: workspace.preferences.darkMode,
      totalIncome,
      totalSpending,
      totalBalance,
      budgetRows,
      categoryMix,
      weeklyTrend,
      insights,
      activeAlerts,
      generatedAlerts
    };
  }, [profileState, workspace]);

  return {
    profile: profileState,
    workspace,
    isHydrated,
    lastMessage,
    clearMessage: () => setLastMessage(null),
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addGoal,
    updateGoal,
    deleteGoal,
    updatePreferences,
    updateProfileFields,
    saveBudgetLimits,
    dismissAlert,
    importCSV,
    ...derived
  };
}
