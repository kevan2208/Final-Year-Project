import type { SupabaseClient } from "@supabase/supabase-js";
import type { AlertRecord, Profile, WorkspaceBudgetLimit, WorkspaceGoal, WorkspacePreferences, WorkspaceTransaction } from "@/lib/types";
import { normalizeProfile, sortTransactionsByDate } from "@/lib/workspace";
import { safeNumber } from "@/lib/utils";

function isMissingTableError(error: { code?: string | null; message?: string } | null) {
  return error?.code === "42P01" || error?.code === "PGRST205";
}

function mapTransactionRow(row: {
  id: string;
  title: string;
  description: string | null;
  type: "income" | "expense";
  amount: number | string;
  category: string;
  date: string;
  is_recurring?: boolean;
  recurrence_interval?: string | null;
}): WorkspaceTransaction {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    type: row.type,
    amount: safeNumber(row.amount, 0),
    category: row.category,
    date: row.date,
    is_recurring: row.is_recurring ?? false,
    recurrence_interval: (row.recurrence_interval as WorkspaceTransaction["recurrence_interval"]) ?? null
  };
}

function mapGoalRow(row: {
  id: string;
  title: string;
  target_amount: number | string;
  current_amount: number | string;
  deadline: string | null;
}): WorkspaceGoal {
  return {
    id: row.id,
    title: row.title,
    targetAmount: safeNumber(row.target_amount, 0),
    currentAmount: safeNumber(row.current_amount, 0),
    deadline: row.deadline ?? ""
  };
}

function mapBudgetRow(row: {
  id: string;
  category: string;
  limit_amount: number | string;
  month: string;
}): WorkspaceBudgetLimit {
  return {
    id: row.id,
    category: row.category,
    limitAmount: safeNumber(row.limit_amount, 0),
    cycleKey: row.month
  };
}

function mapAlertRow(row: {
  id: string;
  type: string;
  severity: string;
  title: string;
  message: string;
  dismissed: boolean;
  created_at: string;
}): AlertRecord {
  return {
    id: row.id,
    type: row.type as AlertRecord["type"],
    severity: row.severity as AlertRecord["severity"],
    title: row.title,
    message: row.message,
    dismissed: row.dismissed,
    created_at: row.created_at
  };
}

export async function fetchWorkspaceSnapshot(client: SupabaseClient, userId: string, fallbackProfile: Profile) {
  const issues: string[] = [];

  const [profileResponse, transactionsResponse, goalsResponse, budgetsResponse, alertsResponse] = await Promise.all([
    client.from("profiles").select("*").eq("user_id", userId).maybeSingle(),
    client.from("transactions").select("*").eq("user_id", userId).order("date", { ascending: false }),
    client.from("goals").select("*").eq("user_id", userId).order("created_at", { ascending: true }),
    client.from("budgets").select("*").eq("user_id", userId).order("category", { ascending: true }),
    client.from("alert_log").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(50).then(
      (res) => res,
      () => ({ data: null, error: { code: "PGRST205", message: "Table not found" } as { code: string; message: string } })
    )
  ]);

  if (transactionsResponse.error && !isMissingTableError(transactionsResponse.error)) {
    issues.push("Transactions could not be loaded.");
  }

  if (goalsResponse.error && !isMissingTableError(goalsResponse.error)) {
    issues.push("Goals could not be loaded.");
  }

  if (budgetsResponse.error && !isMissingTableError(budgetsResponse.error)) {
    issues.push("Budgets could not be loaded.");
  }

  const profile = normalizeProfile((profileResponse.data as Profile | null) ?? fallbackProfile);
  const transactions = transactionsResponse.error ? [] : sortTransactionsByDate((transactionsResponse.data ?? []).map(mapTransactionRow));
  const goals = goalsResponse.error ? [] : (goalsResponse.data ?? []).map(mapGoalRow);
  const budgets = budgetsResponse.error ? [] : (budgetsResponse.data ?? []).map(mapBudgetRow);
  const alerts = alertsResponse.error ? [] : (alertsResponse.data ?? []).map(mapAlertRow);

  return {
    profile,
    transactions,
    goals,
    budgets,
    alerts,
    issues
  };
}

export async function createTransaction(
  client: SupabaseClient,
  userId: string,
  transaction: Omit<WorkspaceTransaction, "id">
) {
  const response = await client
    .from("transactions")
    .insert({
      user_id: userId,
      title: transaction.title,
      description: transaction.description,
      type: transaction.type,
      amount: transaction.amount,
      category: transaction.category,
      date: transaction.date,
      is_recurring: transaction.is_recurring ?? false,
      recurrence_interval: transaction.recurrence_interval ?? null
    })
    .select("*")
    .single();

  if (response.error) {
    throw response.error;
  }

  return mapTransactionRow(response.data);
}

export async function updateTransactionRecord(
  client: SupabaseClient,
  userId: string,
  transactionId: string,
  patch: Partial<WorkspaceTransaction>
) {
  const response = await client
    .from("transactions")
    .update({
      title: patch.title,
      description: patch.description,
      type: patch.type,
      amount: patch.amount,
      category: patch.category,
      date: patch.date,
      is_recurring: patch.is_recurring,
      recurrence_interval: patch.recurrence_interval
    })
    .eq("id", transactionId)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (response.error) {
    throw response.error;
  }

  return mapTransactionRow(response.data);
}

export async function deleteTransactionRecord(client: SupabaseClient, userId: string, transactionId: string) {
  const response = await client.from("transactions").delete().eq("id", transactionId).eq("user_id", userId);
  if (response.error) {
    throw response.error;
  }
}

export async function createGoalRecord(client: SupabaseClient, userId: string, goal: Omit<WorkspaceGoal, "id">) {
  const response = await client
    .from("goals")
    .insert({
      user_id: userId,
      title: goal.title,
      target_amount: goal.targetAmount,
      current_amount: goal.currentAmount,
      deadline: goal.deadline || null
    })
    .select("*")
    .single();

  if (response.error) {
    throw response.error;
  }

  return mapGoalRow(response.data);
}

export async function updateGoalRecord(client: SupabaseClient, userId: string, goalId: string, patch: Omit<WorkspaceGoal, "id">) {
  const response = await client
    .from("goals")
    .update({
      title: patch.title,
      target_amount: patch.targetAmount,
      current_amount: patch.currentAmount,
      deadline: patch.deadline || null
    })
    .eq("id", goalId)
    .eq("user_id", userId)
    .select("*")
    .single();

  if (response.error) {
    throw response.error;
  }

  return mapGoalRow(response.data);
}

export async function deleteGoalRecord(client: SupabaseClient, userId: string, goalId: string) {
  const response = await client.from("goals").delete().eq("id", goalId).eq("user_id", userId);
  if (response.error) {
    throw response.error;
  }
}

export async function saveBudgetLimits(
  client: SupabaseClient,
  userId: string,
  cycleKey: string,
  budgets: Array<{ category: string; limitAmount: number }>
) {
  const response = await client
    .from("budgets")
    .upsert(
      budgets.map((item) => ({
        user_id: userId,
        month: cycleKey,
        category: item.category,
        limit_amount: item.limitAmount
      })),
      { onConflict: "user_id,month,category" }
    )
    .select("*");

  if (response.error) {
    throw response.error;
  }

  return (response.data ?? []).map(mapBudgetRow);
}

export async function savePreferences(
  client: SupabaseClient,
  userId: string,
  preferences: WorkspacePreferences
) {
  const semesterPhase = preferences.academicTerm.toLowerCase().includes("exam") ? "Exam period" : "Regular weeks";

  const response = await client
    .from("profiles")
    .update({
      preferred_budget_cycle: preferences.preferredBudgetCycle,
      preferred_currency: preferences.currency,
      reminder_preference: preferences.reminderPreference,
      notification_alerts: preferences.notificationAlerts,
      living_situation: preferences.livingSituation,
      semester_phase: semesterPhase
    })
    .eq("user_id", userId)
    .select("*")
    .single();

  if (response.error) {
    throw response.error;
  }

  return normalizeProfile(response.data as Profile);
}

export async function saveProfileFields(
  client: SupabaseClient,
  userId: string,
  fields: Partial<Pick<Profile, "full_name" | "university" | "semester_period" | "income_type" | "monthly_income" | "tuition_fees" | "accommodation_cost" | "food_budget" | "transport_budget" | "savings_goal_percent">>
) {
  // Build a clean payload with only the provided fields
  const payload: Record<string, unknown> = {};
  if (fields.full_name !== undefined) payload.full_name = fields.full_name;
  if (fields.university !== undefined) payload.university = fields.university;
  if (fields.semester_period !== undefined) payload.semester_period = fields.semester_period;
  if (fields.income_type !== undefined) payload.income_type = fields.income_type;
  if (fields.monthly_income !== undefined) payload.monthly_income = fields.monthly_income;
  if (fields.tuition_fees !== undefined) payload.tuition_fees = fields.tuition_fees;
  if (fields.accommodation_cost !== undefined) payload.accommodation_cost = fields.accommodation_cost;
  if (fields.food_budget !== undefined) payload.food_budget = fields.food_budget;
  if (fields.transport_budget !== undefined) payload.transport_budget = fields.transport_budget;
  if (fields.savings_goal_percent !== undefined) payload.savings_goal_percent = fields.savings_goal_percent;

  let response = await client
    .from("profiles")
    .update(payload)
    .eq("user_id", userId)
    .select("*")
    .single();

  // If income_type column doesn't exist in the database, retry without it
  if (response.error && payload.income_type !== undefined && response.error.message?.includes("income_type")) {
    delete payload.income_type;
    response = await client
      .from("profiles")
      .update(payload)
      .eq("user_id", userId)
      .select("*")
      .single();
  }

  if (response.error) {
    throw response.error;
  }

  // Preserve the income_type from the input if the column doesn't exist in the response
  const result = normalizeProfile(response.data as Profile);
  if (fields.income_type && !response.data.income_type) {
    result.income_type = fields.income_type;
  }

  return result;
}

/* ── Alert persistence ──────────── */

export async function createAlertRecord(
  client: SupabaseClient,
  userId: string,
  alert: Omit<AlertRecord, "id" | "created_at">
) {
  try {
    const response = await client
      .from("alert_log")
      .insert({
        user_id: userId,
        type: alert.type,
        severity: alert.severity,
        title: alert.title,
        message: alert.message,
        dismissed: alert.dismissed
      })
      .select("*")
      .single();

    if (response.error) {
      return null;
    }

    return mapAlertRow(response.data);
  } catch {
    return null;
  }
}

export async function dismissAlertRecord(client: SupabaseClient, userId: string, alertId: string) {
  try {
    await client.from("alert_log").update({ dismissed: true }).eq("id", alertId).eq("user_id", userId);
  } catch {
    // silently ignore if table doesn't exist
  }
}

/* ── CSV Import ─────────────────── */

export function parseCSVTransactions(csvText: string): Omit<WorkspaceTransaction, "id">[] {
  const lines = csvText.trim().split("\n");
  if (lines.length < 2) return [];

  const header = lines[0].toLowerCase();
  const hasTitle = header.includes("title");
  const hasAmount = header.includes("amount");
  const hasDate = header.includes("date");

  if (!hasTitle || !hasAmount || !hasDate) return [];

  const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
  const titleIdx = headers.indexOf("title");
  const amountIdx = headers.indexOf("amount");
  const dateIdx = headers.indexOf("date");
  const typeIdx = headers.indexOf("type");
  const categoryIdx = headers.indexOf("category");
  const descIdx = headers.indexOf("description");

  const results: Omit<WorkspaceTransaction, "id">[] = [];

  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",").map((c) => c.trim());
    const title = cols[titleIdx] ?? "";
    const amount = safeNumber(cols[amountIdx], 0);
    const date = cols[dateIdx] ?? new Date().toISOString().slice(0, 10);

    if (!title || amount <= 0) continue;

    results.push({
      title,
      description: descIdx >= 0 ? (cols[descIdx] ?? "") : "",
      type: typeIdx >= 0 && cols[typeIdx]?.toLowerCase() === "income" ? "income" : "expense",
      amount,
      category: categoryIdx >= 0 ? (cols[categoryIdx] ?? "Other") : "Other",
      date,
      is_recurring: false,
      recurrence_interval: null
    });
  }

  return results;
}
