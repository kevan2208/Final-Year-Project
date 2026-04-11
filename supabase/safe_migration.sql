-- =====================================================================================
-- SmartBudget-U | Safe Migration Script
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- This script is IDEMPOTENT — safe to run multiple times.
-- It adds any missing columns, tables, policies, and indexes.
-- =====================================================================================

-- ─────────────────────────────────────────────────────────────────────
-- 1. PROFILES — add missing columns if table already exists
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT DEFAULT '',
  email TEXT DEFAULT '',
  university TEXT DEFAULT '',
  monthly_income NUMERIC(12, 2) NOT NULL DEFAULT 0,
  income_type TEXT NOT NULL DEFAULT 'Fixed',
  tuition_fees NUMERIC(12, 2) NOT NULL DEFAULT 0,
  mandatory_academic_costs NUMERIC(12, 2) NOT NULL DEFAULT 0,
  living_situation TEXT NOT NULL DEFAULT 'On-campus',
  accommodation_cost NUMERIC(12, 2) NOT NULL DEFAULT 0,
  utilities_budget NUMERIC(12, 2) NOT NULL DEFAULT 0,
  food_budget NUMERIC(12, 2) NOT NULL DEFAULT 0,
  transport_budget NUMERIC(12, 2) NOT NULL DEFAULT 0,
  savings_goal_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  semester_period TEXT DEFAULT '',
  semester_phase TEXT NOT NULL DEFAULT 'Regular weeks',
  preferred_budget_cycle TEXT DEFAULT 'monthly',
  preferred_currency TEXT DEFAULT 'MUR',
  reminder_preference TEXT DEFAULT 'weekly',
  notification_alerts BOOLEAN DEFAULT TRUE,
  tuition_due_day INTEGER DEFAULT 1,
  semester_start_date DATE,
  semester_end_date DATE,
  minimum_expected_income NUMERIC(12, 2) DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add columns that might be missing from an older profiles table
DO $$ BEGIN
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS full_name TEXT DEFAULT '';
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS email TEXT DEFAULT '';
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS university TEXT DEFAULT '';
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS monthly_income NUMERIC(12, 2) NOT NULL DEFAULT 0;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS income_type TEXT NOT NULL DEFAULT 'Fixed';
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tuition_fees NUMERIC(12, 2) NOT NULL DEFAULT 0;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS mandatory_academic_costs NUMERIC(12, 2) NOT NULL DEFAULT 0;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS living_situation TEXT NOT NULL DEFAULT 'On-campus';
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS accommodation_cost NUMERIC(12, 2) NOT NULL DEFAULT 0;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS utilities_budget NUMERIC(12, 2) NOT NULL DEFAULT 0;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS food_budget NUMERIC(12, 2) NOT NULL DEFAULT 0;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS transport_budget NUMERIC(12, 2) NOT NULL DEFAULT 0;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS savings_goal_percent NUMERIC(5, 2) NOT NULL DEFAULT 0;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS semester_period TEXT DEFAULT '';
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS semester_phase TEXT NOT NULL DEFAULT 'Regular weeks';
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS tuition_due_day INTEGER DEFAULT 1;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS semester_start_date DATE;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS semester_end_date DATE;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS minimum_expected_income NUMERIC(12, 2) DEFAULT 0;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS preferred_budget_cycle TEXT DEFAULT 'monthly';
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS preferred_currency TEXT DEFAULT 'MUR';
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS reminder_preference TEXT DEFAULT 'weekly';
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS notification_alerts BOOLEAN DEFAULT TRUE;
  ALTER TABLE profiles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
END $$;

-- ─────────────────────────────────────────────────────────────────────
-- 2. TRANSACTIONS — add missing columns (is_recurring, recurrence_interval)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  type TEXT NOT NULL,
  amount NUMERIC(12, 2) NOT NULL,
  category TEXT NOT NULL DEFAULT 'Other',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  is_recurring BOOLEAN DEFAULT FALSE,
  recurrence_interval TEXT DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Add columns that might be missing from an older transactions table
DO $$ BEGIN
  ALTER TABLE transactions ADD COLUMN IF NOT EXISTS description TEXT DEFAULT '';
  ALTER TABLE transactions ADD COLUMN IF NOT EXISTS is_recurring BOOLEAN DEFAULT FALSE;
  ALTER TABLE transactions ADD COLUMN IF NOT EXISTS recurrence_interval TEXT DEFAULT NULL;
END $$;

-- ─────────────────────────────────────────────────────────────────────
-- 3. GOALS
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  target_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  current_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  deadline DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─────────────────────────────────────────────────────────────────────
-- 4. BUDGETS
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS budgets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  limit_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
  month TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, month, category)
);

-- ─────────────────────────────────────────────────────────────────────
-- 5. ALERT LOG (Section 3.7, FR11)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS alert_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  severity TEXT NOT NULL DEFAULT 'info',
  title TEXT NOT NULL,
  message TEXT NOT NULL DEFAULT '',
  dismissed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─────────────────────────────────────────────────────────────────────
-- 6. INSIGHTS
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  reason TEXT DEFAULT '',
  tone TEXT NOT NULL DEFAULT 'info',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ─────────────────────────────────────────────────────────────────────
-- 7. BUDGET HISTORY
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS budget_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  month TEXT NOT NULL,
  total_income NUMERIC(12, 2) DEFAULT 0,
  total_spending NUMERIC(12, 2) DEFAULT 0,
  savings_allocated NUMERIC(12, 2) DEFAULT 0,
  discretionary_balance NUMERIC(12, 2) DEFAULT 0,
  budget_health TEXT DEFAULT 'Stable',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, month)
);

-- ─────────────────────────────────────────────────────────────────────
-- 8. ROW-LEVEL SECURITY (enabled on all tables)
-- ─────────────────────────────────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE alert_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_history ENABLE ROW LEVEL SECURITY;

-- ─────────────────────────────────────────────────────────────────────
-- 9. RLS POLICIES (uses IF NOT EXISTS via DO blocks)
-- ─────────────────────────────────────────────────────────────────────

-- Profiles
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'profiles' AND policyname = 'Users manage own profile') THEN
    CREATE POLICY "Users manage own profile" ON profiles
      FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Transactions
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'transactions' AND policyname = 'Users manage own transactions') THEN
    CREATE POLICY "Users manage own transactions" ON transactions
      FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Goals
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'goals' AND policyname = 'Users manage own goals') THEN
    CREATE POLICY "Users manage own goals" ON goals
      FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Budgets
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'budgets' AND policyname = 'Users manage own budgets') THEN
    CREATE POLICY "Users manage own budgets" ON budgets
      FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Alert log
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'alert_log' AND policyname = 'Users manage own alerts') THEN
    CREATE POLICY "Users manage own alerts" ON alert_log
      FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Insights
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'insights' AND policyname = 'Users manage own insights') THEN
    CREATE POLICY "Users manage own insights" ON insights
      FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Budget history
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE tablename = 'budget_history' AND policyname = 'Users manage own budget history') THEN
    CREATE POLICY "Users manage own budget history" ON budget_history
      FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- ─────────────────────────────────────────────────────────────────────
-- 10. INDEXES
-- ─────────────────────────────────────────────────────────────────────
CREATE INDEX IF NOT EXISTS idx_transactions_user_date ON transactions (user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_goals_user ON goals (user_id);
CREATE INDEX IF NOT EXISTS idx_budgets_user_month ON budgets (user_id, month);
CREATE INDEX IF NOT EXISTS idx_alert_log_user ON alert_log (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_budget_history_user_month ON budget_history (user_id, month);

-- ─────────────────────────────────────────────────────────────────────
-- 11. UPDATED_AT TRIGGER FOR PROFILES
-- ─────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop and recreate trigger safely
DROP TRIGGER IF EXISTS set_profiles_updated_at ON profiles;
CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================================================
-- DONE! All tables, columns, RLS policies, and indexes are now in sync.
-- =====================================================================================
