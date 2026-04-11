-- =====================================================================================
-- SmartBudget-U | SEED SCRIPT — 3 Demo Users
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New query)
--
-- Creates 3 users with distinct financial scenarios:
--   1. Anika Patel    — Healthy budget, on-campus, fixed income, on-track savings
--   2. Marcus Chen    — Tight budget, off-campus, variable income, over-budget
--   3. Priya Naidoo   — Moderate, with-family, mixed income, some overspend
--
-- Password for ALL demo accounts: Demo1234!
-- Emails: anika@demo.smartbudget.com / marcus@demo.smartbudget.com / priya@demo.smartbudget.com
-- =====================================================================================

-- Generate stable UUIDs for our 3 users
DO $$
DECLARE
  uid_anika  UUID := 'a1111111-1111-1111-1111-111111111111';
  uid_marcus UUID := 'b2222222-2222-2222-2222-222222222222';
  uid_priya  UUID := 'c3333333-3333-3333-3333-333333333333';
BEGIN

-- ─────────────────────────────────────────────────────────────────────
-- 1. CREATE AUTH USERS
-- ─────────────────────────────────────────────────────────────────────
-- Clean up if re-running
DELETE FROM auth.users WHERE id IN (uid_anika, uid_marcus, uid_priya);

INSERT INTO auth.users (
  id, instance_id, aud, role,
  email, encrypted_password,
  email_confirmed_at, confirmation_sent_at,
  raw_app_meta_data, raw_user_meta_data,
  created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
) VALUES
-- Anika Patel
(
  uid_anika, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
  'anika@demo.smartbudget.com',
  crypt('Demo1234!', gen_salt('bf')),
  NOW(), NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Anika Patel"}'::jsonb,
  NOW(), NOW(),
  '', '', '', ''
),
-- Marcus Chen
(
  uid_marcus, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
  'marcus@demo.smartbudget.com',
  crypt('Demo1234!', gen_salt('bf')),
  NOW(), NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Marcus Chen"}'::jsonb,
  NOW(), NOW(),
  '', '', '', ''
),
-- Priya Naidoo
(
  uid_priya, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
  'priya@demo.smartbudget.com',
  crypt('Demo1234!', gen_salt('bf')),
  NOW(), NOW(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"full_name":"Priya Naidoo"}'::jsonb,
  NOW(), NOW(),
  '', '', '', ''
);

-- Insert identities for Supabase Auth to work
INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
VALUES
  (gen_random_uuid(), uid_anika, uid_anika::text, jsonb_build_object('sub', uid_anika::text, 'email', 'anika@demo.smartbudget.com'), 'email', NOW(), NOW(), NOW()),
  (gen_random_uuid(), uid_marcus, uid_marcus::text, jsonb_build_object('sub', uid_marcus::text, 'email', 'marcus@demo.smartbudget.com'), 'email', NOW(), NOW(), NOW()),
  (gen_random_uuid(), uid_priya, uid_priya::text, jsonb_build_object('sub', uid_priya::text, 'email', 'priya@demo.smartbudget.com'), 'email', NOW(), NOW(), NOW())
ON CONFLICT DO NOTHING;

-- ─────────────────────────────────────────────────────────────────────
-- 2. PROFILES
-- ─────────────────────────────────────────────────────────────────────
DELETE FROM profiles WHERE user_id IN (uid_anika, uid_marcus, uid_priya);

INSERT INTO profiles (
  user_id, full_name, email, university,
  monthly_income, income_type,
  tuition_fees, mandatory_academic_costs,
  living_situation, accommodation_cost, utilities_budget,
  food_budget, transport_budget,
  savings_goal_percent, semester_period, semester_phase,
  preferred_budget_cycle, preferred_currency,
  notification_alerts, tuition_due_day,
  semester_start_date, semester_end_date,
  minimum_expected_income
) VALUES
-- ── ANIKA: Healthy, on-campus, fixed income ──
(
  uid_anika, 'Anika Patel', 'anika@demo.smartbudget.com', 'University of Mauritius',
  25000, 'Fixed',
  8500, 1200,
  'On-campus', 3500, 800,
  4000, 1500,
  15, 'Semester 2 2026', 'Regular weeks',
  'monthly', 'MUR',
  TRUE, 15,
  '2026-01-15', '2026-06-30',
  25000
),
-- ── MARCUS: Tight budget, off-campus, variable income ──
(
  uid_marcus, 'Marcus Chen', 'marcus@demo.smartbudget.com', 'Curtin Mauritius',
  15000, 'Variable',
  12000, 2500,
  'Off-campus', 6500, 1800,
  5000, 3000,
  10, 'Semester 2 2026', 'Exam period',
  'monthly', 'MUR',
  TRUE, 1,
  '2026-01-20', '2026-06-15',
  12000
),
-- ── PRIYA: Moderate, with-family, mixed income ──
(
  uid_priya, 'Priya Naidoo', 'priya@demo.smartbudget.com', 'Middlesex University Mauritius',
  20000, 'Mixed',
  9000, 800,
  'With family', 0, 500,
  3500, 2000,
  20, 'Semester 2 2026', 'Regular weeks',
  'monthly', 'MUR',
  TRUE, 10,
  '2026-02-01', '2026-07-15',
  18000
);

-- ─────────────────────────────────────────────────────────────────────
-- 3. TRANSACTIONS — Anika (healthy, balanced)
-- ─────────────────────────────────────────────────────────────────────
DELETE FROM transactions WHERE user_id IN (uid_anika, uid_marcus, uid_priya);

INSERT INTO transactions (user_id, title, description, type, amount, category, date, is_recurring) VALUES
-- Income
(uid_anika, 'Monthly salary',          'Part-time campus job',          'income',  25000, 'Salary',              '2026-04-01', TRUE),
(uid_anika, 'Tutoring bonus',          'Extra tutoring hours',          'income',  2000,  'Side Income',         '2026-04-08', FALSE),
-- Food
(uid_anika, 'Grocery run',             'Weekly groceries',              'expense', 1200,  'Food',                '2026-04-02', FALSE),
(uid_anika, 'Campus cafeteria',        'Lunch meals Mon-Fri',           'expense', 800,   'Food',                '2026-04-07', FALSE),
(uid_anika, 'Weekend groceries',       'Fruits & snacks',               'expense', 650,   'Food',                '2026-04-10', FALSE),
(uid_anika, 'Takeout dinner',          'Friday treat',                  'expense', 350,   'Food',                '2026-04-11', FALSE),
-- Transport
(uid_anika, 'Bus pass renewal',        'Monthly bus pass',              'expense', 1200,  'Transport',           '2026-04-01', TRUE),
(uid_anika, 'Uber to campus',          'Rainy day ride',                'expense', 180,   'Transport',           '2026-04-09', FALSE),
-- Accommodation
(uid_anika, 'Dorm rent',               'On-campus housing',             'expense', 3500,  'Rent / Accommodation','2026-04-01', TRUE),
-- Utilities
(uid_anika, 'Electricity bill',        'Shared utilities',              'expense', 450,   'Utilities',           '2026-04-05', FALSE),
(uid_anika, 'Internet subscription',   'WiFi plan',                     'expense', 350,   'Utilities',           '2026-04-03', TRUE),
-- Tuition
(uid_anika, 'Tuition installment',     'Semester 2 payment 3/4',        'expense', 8500,  'Tuition / Fees',      '2026-04-15', FALSE),
(uid_anika, 'Lab materials fee',       'Chemistry lab supplies',        'expense', 600,   'Tuition / Fees',      '2026-04-06', FALSE),
-- Other
(uid_anika, 'New calculator',          'Scientific calculator',         'expense', 450,   'Stationery',          '2026-04-04', FALSE),
(uid_anika, 'Gym membership',          'Monthly fitness plan',          'expense', 800,   'Entertainment',       '2026-04-01', TRUE),
(uid_anika, 'Movie night',             'Cinema with friends',           'expense', 300,   'Entertainment',       '2026-04-10', FALSE),
-- March history
(uid_anika, 'March salary',            'Part-time campus job',          'income',  25000, 'Salary',              '2026-03-01', FALSE),
(uid_anika, 'March groceries',         'Monthly food shop',             'expense', 3200,  'Food',                '2026-03-05', FALSE),
(uid_anika, 'March rent',              'On-campus housing',             'expense', 3500,  'Rent / Accommodation','2026-03-01', FALSE),
(uid_anika, 'March tuition',           'Semester 2 payment 2/4',        'expense', 8500,  'Tuition / Fees',      '2026-03-15', FALSE);

-- ─────────────────────────────────────────────────────────────────────
-- 4. TRANSACTIONS — Marcus (tight, over-budget in multiple categories)
-- ─────────────────────────────────────────────────────────────────────
INSERT INTO transactions (user_id, title, description, type, amount, category, date, is_recurring) VALUES
-- Income (variable, lower than expected)
(uid_marcus, 'Freelance web dev',       'Client project payment',        'income',  8000,  'Freelance',           '2026-04-03', FALSE),
(uid_marcus, 'Part-time cashier',       'Supermarket shifts',            'income',  5500,  'Salary',              '2026-04-01', FALSE),
(uid_marcus, 'Design gig',             'Logo design for startup',       'income',  2500,  'Freelance',           '2026-04-09', FALSE),
-- Food (over budget!)
(uid_marcus, 'Grocery haul',           'Big weekly shop',               'expense', 2100,  'Food',                '2026-04-01', FALSE),
(uid_marcus, 'Fast food meals',        'Quick lunches at KFC',          'expense', 1400,  'Food',                '2026-04-05', FALSE),
(uid_marcus, 'Night snacks order',     'Late-night Uber Eats',          'expense', 900,   'Food',                '2026-04-08', FALSE),
(uid_marcus, 'Coffee addiction',       'Daily coffee runs',             'expense', 1200,  'Food',                '2026-04-10', FALSE),
-- Transport (over budget!)
(uid_marcus, 'Fuel for scooter',       'Weekly fuel top-up',            'expense', 1500,  'Transport',           '2026-04-02', FALSE),
(uid_marcus, 'Scooter repair',         'Brake pads + service',          'expense', 2800,  'Transport',           '2026-04-06', FALSE),
(uid_marcus, 'Uber rides',             'Weekend trips',                 'expense', 950,   'Transport',           '2026-04-11', FALSE),
-- Rent (over budget!)
(uid_marcus, 'Apartment rent',         'Off-campus flat',               'expense', 6500,  'Rent / Accommodation','2026-04-01', TRUE),
(uid_marcus, 'Landlord maintenance',   'Plumbing fix contribution',     'expense', 800,   'Rent / Accommodation','2026-04-07', FALSE),
-- Utilities
(uid_marcus, 'Electricity bill',       'Monthly power',                 'expense', 1200,  'Utilities',           '2026-04-04', FALSE),
(uid_marcus, 'Internet + mobile',      'Fibre plan + data',             'expense', 1100,  'Utilities',           '2026-04-03', TRUE),
-- Tuition (massive hit)
(uid_marcus, 'Tuition full payment',   'Semester 2 lump sum',           'expense', 12000, 'Tuition / Fees',      '2026-04-01', FALSE),
(uid_marcus, 'Exam resit fee',         'Resit registration',            'expense', 3500,  'Tuition / Fees',      '2026-04-10', FALSE),
-- Other overspend
(uid_marcus, 'Gaming subscription',    'PS Plus annual',                'expense', 1800,  'Entertainment',       '2026-04-02', FALSE),
(uid_marcus, 'Concert tickets',        'Live music event',              'expense', 2500,  'Entertainment',       '2026-04-08', FALSE),
(uid_marcus, 'New headphones',         'Study gear',                    'expense', 3200,  'Electronics',         '2026-04-04', FALSE),
-- March history
(uid_marcus, 'March freelance',        'Client work',                   'income',  7000,  'Freelance',           '2026-03-05', FALSE),
(uid_marcus, 'March cashier',          'Supermarket shifts',            'income',  5500,  'Salary',              '2026-03-01', FALSE),
(uid_marcus, 'March rent',             'Flat rent',                     'expense', 6500,  'Rent / Accommodation','2026-03-01', FALSE),
(uid_marcus, 'March food bill',        'Total food spend',              'expense', 5800,  'Food',                '2026-03-10', FALSE),
(uid_marcus, 'March tuition',          'Installment',                   'expense', 6000,  'Tuition / Fees',      '2026-03-15', FALSE);

-- ─────────────────────────────────────────────────────────────────────
-- 5. TRANSACTIONS — Priya (moderate, some overspend)
-- ─────────────────────────────────────────────────────────────────────
INSERT INTO transactions (user_id, title, description, type, amount, category, date, is_recurring) VALUES
-- Income (mixed — stipend + freelance)
(uid_priya, 'Student stipend',         'University grant',              'income',  12000, 'Scholarship',         '2026-04-01', TRUE),
(uid_priya, 'Graphic design work',     'Freelance design project',      'income',  5000,  'Freelance',           '2026-04-05', FALSE),
(uid_priya, 'Parents transfer',        'Monthly family support',        'income',  4000,  'Family Support',      '2026-04-01', TRUE),
-- Food (slightly over)
(uid_priya, 'Weekly groceries',        'Family contribution to food',   'expense', 1500,  'Food',                '2026-04-02', FALSE),
(uid_priya, 'Lunch at uni',            'Campus canteen',                'expense', 600,   'Food',                '2026-04-06', FALSE),
(uid_priya, 'Birthday dinner out',     'Friend birthday treat',         'expense', 1800,  'Food',                '2026-04-09', FALSE),
(uid_priya, 'Baking ingredients',      'Hobby baking supplies',         'expense', 450,   'Food',                '2026-04-11', FALSE),
-- Transport (on budget)
(uid_priya, 'Bus pass',                'Monthly public transport',      'expense', 900,   'Transport',           '2026-04-01', TRUE),
(uid_priya, 'Uber to mall',            'Shopping trip ride',             'expense', 250,   'Transport',           '2026-04-07', FALSE),
(uid_priya, 'Taxi to airport',         'Pickup for cousin',             'expense', 600,   'Transport',           '2026-04-10', FALSE),
-- Utilities (family home, low)
(uid_priya, 'Internet share',          'Family WiFi contribution',      'expense', 300,   'Utilities',           '2026-04-03', TRUE),
(uid_priya, 'Phone bill',              'Mobile plan',                   'expense', 350,   'Utilities',           '2026-04-05', TRUE),
-- Tuition
(uid_priya, 'Tuition installment',     'Semester 2 payment',            'expense', 9000,  'Tuition / Fees',      '2026-04-10', FALSE),
(uid_priya, 'Textbooks',               'Required reading material',     'expense', 1200,  'Tuition / Fees',      '2026-04-04', FALSE),
-- Other
(uid_priya, 'Art supplies',            'Design course materials',       'expense', 1500,  'Stationery',          '2026-04-03', FALSE),
(uid_priya, 'Yoga classes',            'Monthly wellness',              'expense', 600,   'Health',              '2026-04-01', TRUE),
(uid_priya, 'Online course',           'UX Design on Coursera',         'expense', 800,   'Education',           '2026-04-08', FALSE),
(uid_priya, 'Gift for mom',            'Birthday present',              'expense', 950,   'Personal',            '2026-04-11', FALSE),
-- March history
(uid_priya, 'March stipend',           'University grant',              'income',  12000, 'Scholarship',         '2026-03-01', FALSE),
(uid_priya, 'March parents',           'Family support',                'income',  4000,  'Family Support',      '2026-03-01', FALSE),
(uid_priya, 'March food',              'Total food spending',           'expense', 3800,  'Food',                '2026-03-08', FALSE),
(uid_priya, 'March tuition',           'Previous installment',          'expense', 9000,  'Tuition / Fees',      '2026-03-10', FALSE);

-- ─────────────────────────────────────────────────────────────────────
-- 6. BUDGET LIMITS (per-category caps for April 2026)
-- ─────────────────────────────────────────────────────────────────────
DELETE FROM budgets WHERE user_id IN (uid_anika, uid_marcus, uid_priya);

INSERT INTO budgets (user_id, category, limit_amount, month) VALUES
-- Anika — reasonable limits (mostly under)
(uid_anika, 'Food',                4000,  'monthly:2026-04'),
(uid_anika, 'Transport',           1500,  'monthly:2026-04'),
(uid_anika, 'Rent / Accommodation',3500,  'monthly:2026-04'),
(uid_anika, 'Utilities',           800,   'monthly:2026-04'),
(uid_anika, 'Tuition / Fees',      10000, 'monthly:2026-04'),

-- Marcus — tight limits (will be over on several)
(uid_marcus, 'Food',               4000,  'monthly:2026-04'),
(uid_marcus, 'Transport',          2500,  'monthly:2026-04'),
(uid_marcus, 'Rent / Accommodation',6500, 'monthly:2026-04'),
(uid_marcus, 'Utilities',          1800,  'monthly:2026-04'),
(uid_marcus, 'Tuition / Fees',     12000, 'monthly:2026-04'),

-- Priya — moderate limits
(uid_priya, 'Food',                3500,  'monthly:2026-04'),
(uid_priya, 'Transport',           2000,  'monthly:2026-04'),
(uid_priya, 'Rent / Accommodation',0,     'monthly:2026-04'),
(uid_priya, 'Utilities',           600,   'monthly:2026-04'),
(uid_priya, 'Tuition / Fees',      10000, 'monthly:2026-04');

-- ─────────────────────────────────────────────────────────────────────
-- 7. GOALS
-- ─────────────────────────────────────────────────────────────────────
DELETE FROM goals WHERE user_id IN (uid_anika, uid_marcus, uid_priya);

INSERT INTO goals (user_id, title, target_amount, current_amount, deadline) VALUES
-- Anika — on-track saver
(uid_anika, 'Emergency fund',        30000,  18500, '2026-12-31'),
(uid_anika, 'New laptop',            25000,  12000, '2026-08-15'),
(uid_anika, 'Summer trip',           15000,  6500,  '2026-07-01'),

-- Marcus — struggling
(uid_marcus, 'Emergency fund',       20000,  2800,  '2026-12-31'),
(uid_marcus, 'Pay off credit card',  35000,  8000,  '2026-09-01'),
(uid_marcus, 'Gaming PC upgrade',    45000,  5000,  '2026-11-30'),

-- Priya — moderate progress
(uid_priya, 'Study abroad fund',     80000,  32000, '2027-01-15'),
(uid_priya, 'Portfolio website',     5000,   3200,  '2026-06-01'),
(uid_priya, 'Birthday party fund',   8000,   6500,  '2026-05-20'),
(uid_priya, 'Emergency savings',     25000,  11000, '2026-12-31');

-- ─────────────────────────────────────────────────────────────────────
-- 8. ALERT HISTORY (some dismissed alerts)
-- ─────────────────────────────────────────────────────────────────────
DELETE FROM alert_log WHERE user_id IN (uid_anika, uid_marcus, uid_priya);

INSERT INTO alert_log (user_id, type, severity, title, message, dismissed, created_at) VALUES
-- Anika — mostly clean, one old warning
(uid_anika, 'savings_risk', 'warning', 'Savings reduced last month',
  'Your March savings allocation was reduced from 3750 to 2800 due to higher food spending.', TRUE, '2026-03-20'),
(uid_anika, 'budget_warning', 'info', 'Food budget at 85%',
  'You used 85% of your March food budget. Monitor this category.', TRUE, '2026-03-25'),

-- Marcus — many alerts, some dismissed
(uid_marcus, 'budget_exceeded', 'warning', 'Food over budget in March',
  'You spent 116% of your Food budget. You were over by 800 last cycle.', TRUE, '2026-03-28'),
(uid_marcus, 'essential_risk', 'critical', 'Essential costs exceeded income',
  'After covering academic obligations, there was not enough remaining income for essentials in March.', TRUE, '2026-03-15'),
(uid_marcus, 'budget_exceeded', 'warning', 'Transport over budget in March',
  'You spent 140% of your Transport budget. You were over by 1000.', FALSE, '2026-03-30'),
(uid_marcus, 'savings_risk', 'warning', 'Savings goal not met',
  'Your savings allocation was reduced to 0 because higher-priority obligations took precedence.', FALSE, '2026-04-02'),

-- Priya — moderate history
(uid_priya, 'budget_warning', 'info', 'Food spending rising',
  'Your food spending in March was 9% higher than the previous month.', TRUE, '2026-03-22'),
(uid_priya, 'savings_risk', 'warning', 'Savings partially met',
  'Your savings allocation was reduced from 4000 to 2500 due to textbook purchases.', TRUE, '2026-03-18');


END $$;

-- =====================================================================================
-- DONE! 3 demo users created with full data.
--
-- Login credentials:
--   anika@demo.smartbudget.com / Demo1234!   (Healthy budget)
--   marcus@demo.smartbudget.com / Demo1234!  (Over-budget, at risk)
--   priya@demo.smartbudget.com / Demo1234!   (Moderate, some overspend)
-- =====================================================================================
