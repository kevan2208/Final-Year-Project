# SmartBudget-U

SmartBudget-U is a dissertation prototype for context-aware budgeting for university students. It now includes a persisted student budgeting flow with authentication, profile setup, transactions, goals, editable budget limits, and a dashboard driven by a deterministic rule hierarchy.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase Auth
- Supabase Postgres

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template and add your Supabase project details:

```bash
cp .env.example .env.local
```

3. In Supabase, enable Email authentication.

4. For a faster prototype flow, disable mandatory email confirmation in Supabase Auth if you want users to go straight from registration to profile setup.

5. Run the SQL in [supabase/dissertation_schema.sql](/Users/kevan/Desktop/DIssertation/supabase/dissertation_schema.sql) in the Supabase SQL editor.

If you only need the original profile-only setup, [supabase/profiles.sql](/Users/kevan/Desktop/DIssertation/supabase/profiles.sql) is still included, but the current app expects the dissertation schema so transactions, goals, and editable budgets can persist.

6. Start the development server:

```bash
npm run dev
```

## Environment Variables

Add these values to `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

## Prototype Flow

1. Register or log in.
2. Complete the profile setup form.
3. Save the profile into the single `profiles` table.
4. Add transactions, edit budget limits, create goals, and review the generated dashboard summary and insights.

## Budget Logic

The current calculation is deterministic and follows the dissertation rule hierarchy:

1. Start with monthly income.
2. Allocate academic obligations first: tuition plus mandatory academic costs.
3. Allocate essential living expenses: accommodation, utilities, food, and transport.
4. Allocate savings based on the selected savings goal percentage if funds remain.
5. Allocate discretionary spending from the remaining balance only.
6. Apply context modifiers for semester phase and income type.
7. Show alerts when higher-priority categories cannot be fully covered.

## Notes

- The styling is deliberately restrained to match the academic prototype references.
- The project avoids extra tables, advanced dashboards, analytics pipelines, or admin tooling.
- Route protection is practical rather than over-engineered: unauthenticated users are redirected to login, and users without a saved profile are redirected to profile setup.
- Transactions, goals, editable budget limits, and settings are persisted through Supabase when the dissertation schema is installed.
