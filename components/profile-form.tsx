"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import {
  BadgeDollarSign,
  BookOpen,
  Calendar,
  GraduationCap,
  Home,
  Lightbulb,
  Shield,
} from "lucide-react";
import { Button, Card, Input, Select } from "@/components/ui";
import { createClient } from "@/lib/supabase/browser";
import type { IncomeType, LivingSituation, Profile, SemesterPhase } from "@/lib/types";

type ProfileFormValues = {
  monthly_income: string;
  income_type: IncomeType;
  tuition_fees: string;
  mandatory_academic_costs: string;
  living_situation: LivingSituation;
  accommodation_cost: string;
  utilities_budget: string;
  food_budget: string;
  transport_budget: string;
  savings_goal_percent: string;
  semester_period: string;
  semester_phase: SemesterPhase;
  tuition_due_day: string;
  semester_start_date: string;
  semester_end_date: string;
  minimum_expected_income: string;
};

function toInitialValues(profile?: Profile | null): ProfileFormValues {
  return {
    monthly_income: profile?.monthly_income?.toString() ?? "",
    income_type: profile?.income_type ?? "Fixed",
    tuition_fees: profile?.tuition_fees?.toString() ?? "",
    mandatory_academic_costs: profile?.mandatory_academic_costs?.toString() ?? "",
    living_situation: profile?.living_situation ?? "On-campus",
    accommodation_cost: profile?.accommodation_cost?.toString() ?? "",
    utilities_budget: profile?.utilities_budget?.toString() ?? "",
    food_budget: profile?.food_budget?.toString() ?? "",
    transport_budget: profile?.transport_budget?.toString() ?? "",
    savings_goal_percent: profile?.savings_goal_percent?.toString() ?? "",
    semester_period: profile?.semester_period ?? "",
    semester_phase: profile?.semester_phase ?? "Regular weeks",
    tuition_due_day: profile?.tuition_due_day?.toString() ?? "1",
    semester_start_date: profile?.semester_start_date ?? "",
    semester_end_date: profile?.semester_end_date ?? "",
    minimum_expected_income: profile?.minimum_expected_income?.toString() ?? ""
  };
}

/* ── Section wrapper — replaces broken fieldset/legend ── */
function Section({
  icon: Icon,
  title,
  accentClass,
  bgClass,
  children,
}: {
  icon: typeof BadgeDollarSign;
  title: string;
  accentClass: string;
  bgClass: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`rounded-[20px] border border-border ${bgClass} p-6`}>
      <div className="mb-5 flex items-center gap-2.5">
        <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${accentClass}`}>
          <Icon className="h-4.5 w-4.5 text-white" />
        </div>
        <h3 className="m-0 text-[15px] font-semibold uppercase tracking-[0.06em] text-slate-700 dark:text-slate-200">
          {title}
        </h3>
      </div>
      {children}
    </div>
  );
}

export function ProfileForm({ userId, profile }: { userId: string; profile?: Profile | null }) {
  const router = useRouter();
  const [values, setValues] = useState<ProfileFormValues>(toInitialValues(profile));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function updateValue<K extends keyof ProfileFormValues>(key: K, value: ProfileFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const payload = {
      user_id: userId,
      monthly_income: Number(values.monthly_income),
      income_type: values.income_type,
      tuition_fees: Number(values.tuition_fees),
      mandatory_academic_costs: Number(values.mandatory_academic_costs),
      living_situation: values.living_situation,
      accommodation_cost: Number(values.accommodation_cost),
      utilities_budget: Number(values.utilities_budget),
      food_budget: Number(values.food_budget),
      transport_budget: Number(values.transport_budget),
      savings_goal_percent: Number(values.savings_goal_percent),
      semester_period: values.semester_period,
      semester_phase: values.semester_phase,
      tuition_due_day: Number(values.tuition_due_day) || 1,
      semester_start_date: values.semester_start_date || null,
      semester_end_date: values.semester_end_date || null,
      minimum_expected_income: Number(values.minimum_expected_income) || 0
    };

    const { error: upsertError } = await supabase.from("profiles").upsert(payload, { onConflict: "user_id" });

    if (upsertError) {
      setError(upsertError.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <Card className="mx-auto w-full max-w-[760px] px-7 py-8">
      {/* ── Page header ── */}
      <div className="mb-8">
        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-[12px] font-semibold text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
          <GraduationCap className="h-3.5 w-3.5" />
          Financial Onboarding
        </div>
        <h1 className="mb-2 text-[32px] font-bold tracking-[-0.04em] text-slate-950 dark:text-white">
          Profile Setup
        </h1>
        <p className="m-0 max-w-xl text-[15px] leading-7 text-slate-500 dark:text-slate-400">
          Enter your financial context in Mauritian Rupees (MUR). The rule engine allocates funds in this order:
          academic obligations, essential living expenses, savings, then discretionary spending.
        </p>
      </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        {/* ── Section 1: Income ── */}
        <Section
          icon={BadgeDollarSign}
          title="Income"
          accentClass="bg-gradient-to-br from-indigo-600 to-blue-500"
          bgClass="bg-indigo-50/40 dark:bg-indigo-950/15"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="monthly_income" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Monthly Income (MUR)
              </label>
              <Input
                id="monthly_income"
                type="number"
                min="0"
                step="0.01"
                value={values.monthly_income}
                onChange={(event) => updateValue("monthly_income", event.target.value)}
                placeholder="25000"
                required
                aria-label="Monthly income in Mauritian Rupees"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="income_type" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Income Type
              </label>
              <Select id="income_type" value={values.income_type} onChange={(event) => updateValue("income_type", event.target.value as IncomeType)} aria-label="Income type">
                <option>Fixed</option>
                <option>Variable</option>
              </Select>
            </div>
            {values.income_type === "Variable" && (
              <div className="space-y-2 md:col-span-2">
                <label htmlFor="minimum_expected_income" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                  Minimum Expected Income (MUR)
                </label>
                <Input
                  id="minimum_expected_income"
                  type="number"
                  min="0"
                  step="0.01"
                  value={values.minimum_expected_income}
                  onChange={(event) => updateValue("minimum_expected_income", event.target.value)}
                  placeholder="15000"
                  aria-label="Minimum expected monthly income"
                />
                <p className="m-0 text-[12px] text-slate-500 dark:text-slate-400">
                  Used to generate alerts when current income significantly exceeds your baseline.
                </p>
              </div>
            )}
          </div>
        </Section>

        {/* ── Section 2: Academic Costs ── */}
        <Section
          icon={GraduationCap}
          title="Academic Costs"
          accentClass="bg-gradient-to-br from-rose-500 to-pink-500"
          bgClass="bg-rose-50/40 dark:bg-rose-950/15"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="tuition_fees" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Monthly Tuition Allocation (MUR)
              </label>
              <Input
                id="tuition_fees"
                type="number"
                min="0"
                step="0.01"
                value={values.tuition_fees}
                onChange={(event) => updateValue("tuition_fees", event.target.value)}
                placeholder="7000"
                required
                aria-label="Monthly tuition allocation"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="tuition_due_day" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Tuition Due Day (1–28)
              </label>
              <Input
                id="tuition_due_day"
                type="number"
                min="1"
                max="28"
                step="1"
                value={values.tuition_due_day}
                onChange={(event) => updateValue("tuition_due_day", event.target.value)}
                placeholder="15"
                aria-label="Day of month when tuition is due"
              />
              <p className="m-0 text-[12px] text-slate-500 dark:text-slate-400">
                The system locks discretionary spending 7 days before this date.
              </p>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="mandatory_academic_costs" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Mandatory Academic Costs (MUR)
              </label>
              <Input
                id="mandatory_academic_costs"
                type="number"
                min="0"
                step="0.01"
                value={values.mandatory_academic_costs}
                onChange={(event) => updateValue("mandatory_academic_costs", event.target.value)}
                placeholder="1000"
                required
                aria-label="Mandatory academic costs"
              />
            </div>
          </div>
        </Section>

        {/* ── Section 3: Semester Timeline ── */}
        <Section
          icon={Calendar}
          title="Semester Timeline"
          accentClass="bg-gradient-to-br from-amber-500 to-orange-500"
          bgClass="bg-amber-50/40 dark:bg-amber-950/15"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="semester_period" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Academic Term
              </label>
              <Input
                id="semester_period"
                type="text"
                value={values.semester_period}
                onChange={(event) => updateValue("semester_period", event.target.value)}
                placeholder="Semester 1 2026"
                required
                aria-label="Academic term name"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="semester_phase" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Semester Phase
              </label>
              <Select id="semester_phase" value={values.semester_phase} onChange={(event) => updateValue("semester_phase", event.target.value as SemesterPhase)} aria-label="Semester phase">
                <option>Regular weeks</option>
                <option>Exam period</option>
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="semester_start_date" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Semester Start Date
              </label>
              <Input
                id="semester_start_date"
                type="date"
                value={values.semester_start_date}
                onChange={(event) => updateValue("semester_start_date", event.target.value)}
                aria-label="Semester start date"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="semester_end_date" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Semester End Date
              </label>
              <Input
                id="semester_end_date"
                type="date"
                value={values.semester_end_date}
                onChange={(event) => updateValue("semester_end_date", event.target.value)}
                aria-label="Semester end date"
              />
            </div>
          </div>
        </Section>

        {/* ── Section 4: Living Expenses ── */}
        <Section
          icon={Home}
          title="Living Expenses"
          accentClass="bg-gradient-to-br from-emerald-500 to-teal-500"
          bgClass="bg-emerald-50/40 dark:bg-emerald-950/15"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="living_situation" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Living Situation
              </label>
              <Select
                id="living_situation"
                value={values.living_situation}
                onChange={(event) => updateValue("living_situation", event.target.value as LivingSituation)}
                aria-label="Living situation"
              >
                <option>On-campus</option>
                <option>Off-campus</option>
                <option>With family</option>
                <option>Other</option>
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="accommodation_cost" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Accommodation Cost (MUR)
              </label>
              <Input
                id="accommodation_cost"
                type="number"
                min="0"
                step="0.01"
                value={values.accommodation_cost}
                onChange={(event) => updateValue("accommodation_cost", event.target.value)}
                placeholder="8000"
                required
                aria-label="Accommodation cost"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="utilities_budget" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Utilities Budget (MUR)
              </label>
              <Input
                id="utilities_budget"
                type="number"
                min="0"
                step="0.01"
                value={values.utilities_budget}
                onChange={(event) => updateValue("utilities_budget", event.target.value)}
                placeholder="1500"
                required
                aria-label="Utilities budget"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="food_budget" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Food Budget (MUR)
              </label>
              <Input
                id="food_budget"
                type="number"
                min="0"
                step="0.01"
                value={values.food_budget}
                onChange={(event) => updateValue("food_budget", event.target.value)}
                placeholder="5000"
                required
                aria-label="Food budget"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="transport_budget" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Transport Budget (MUR)
              </label>
              <Input
                id="transport_budget"
                type="number"
                min="0"
                step="0.01"
                value={values.transport_budget}
                onChange={(event) => updateValue("transport_budget", event.target.value)}
                placeholder="2000"
                required
                aria-label="Transport budget"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="savings_goal_percent" className="block text-[14px] font-medium text-slate-700 dark:text-slate-300">
                Savings Goal Percentage
              </label>
              <Input
                id="savings_goal_percent"
                type="number"
                min="0"
                max="100"
                step="1"
                value={values.savings_goal_percent}
                onChange={(event) => updateValue("savings_goal_percent", event.target.value)}
                placeholder="15"
                required
                aria-label="Savings goal percent"
              />
            </div>
          </div>
        </Section>

        {/* ── Rule Engine Info ── */}
        <div className="rounded-[20px] border border-indigo-200/50 bg-indigo-50/50 p-5 dark:border-indigo-800/30 dark:bg-indigo-950/20">
          <div className="mb-3 flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-blue-500">
              <Shield className="h-4 w-4 text-white" />
            </div>
            <p className="m-0 text-[14px] font-semibold text-slate-800 dark:text-slate-200">Rule engine order</p>
          </div>
          <ol className="m-0 list-inside list-decimal space-y-1.5 pl-1 text-[14px] leading-6 text-slate-600 dark:text-slate-400">
            <li>Academic obligations (tuition + mandatory costs)</li>
            <li>Essential living expenses (rent, food, transport, utilities)</li>
            <li>Savings allocation (goal percentage)</li>
            <li>Discretionary spending from remaining balance only</li>
          </ol>
          <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50/80 px-3.5 py-2.5 dark:bg-amber-950/20">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <p className="m-0 text-[13px] leading-5 text-amber-700 dark:text-amber-400">
              Pre-tuition lockdown activates 7 days before your tuition due date, reducing discretionary spend by 20%.
            </p>
          </div>
        </div>

        {error ? (
          <div className="rounded-xl border border-rose-200/60 bg-rose-50/80 px-4 py-3 text-[14px] text-rose-700 dark:border-rose-800/40 dark:bg-rose-950/30 dark:text-rose-300" role="alert">
            {error}
          </div>
        ) : null}

        <Button type="submit" disabled={loading} className="w-full md:w-[220px]">
          {loading ? "Saving..." : "Generate Budget"}
        </Button>
      </form>
    </Card>
  );
}
