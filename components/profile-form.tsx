"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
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
      <h1 className="mb-1 text-[34px] font-semibold tracking-[-0.03em] text-black">Profile Setup</h1>
      <p className="mb-8 text-[15px] text-muted">
        Enter your financial context in Mauritian Rupees (MUR). The rule engine allocates funds in this order:
        academic obligations, essential living expenses, savings, then discretionary spending.
      </p>
      <form className="space-y-5" onSubmit={handleSubmit}>
        {/* --- Section 1: Income --- */}
        <fieldset className="rounded-[16px] border border-indigo-100 bg-indigo-50/30 p-5">
          <legend className="px-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-indigo-600">Income</legend>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="monthly_income" className="block text-[14px] text-black">Monthly Income (MUR)</label>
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
              <label htmlFor="income_type" className="block text-[14px] text-black">Income Type</label>
              <Select id="income_type" value={values.income_type} onChange={(event) => updateValue("income_type", event.target.value as IncomeType)} aria-label="Income type">
                <option>Fixed</option>
                <option>Variable</option>
              </Select>
            </div>
            {values.income_type === "Variable" && (
              <div className="space-y-2 md:col-span-2">
                <label htmlFor="minimum_expected_income" className="block text-[14px] text-black">Minimum Expected Income (MUR)</label>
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
                <p className="m-0 text-[12px] text-slate-500">Used to generate alerts when current income significantly exceeds your baseline.</p>
              </div>
            )}
          </div>
        </fieldset>

        {/* --- Section 2: Academic --- */}
        <fieldset className="rounded-[16px] border border-rose-100 bg-rose-50/30 p-5">
          <legend className="px-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-rose-600">Academic Costs</legend>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="tuition_fees" className="block text-[14px] text-black">Monthly Tuition Allocation (MUR)</label>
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
              <label htmlFor="tuition_due_day" className="block text-[14px] text-black">Tuition Due Day (1–28)</label>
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
              <p className="m-0 text-[12px] text-slate-500">The system locks discretionary spending 7 days before this date.</p>
            </div>
            <div className="space-y-2 md:col-span-2">
              <label htmlFor="mandatory_academic_costs" className="block text-[14px] text-black">Mandatory Academic Costs (MUR)</label>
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
        </fieldset>

        {/* --- Section 3: Semester Timeline --- */}
        <fieldset className="rounded-[16px] border border-amber-100 bg-amber-50/30 p-5">
          <legend className="px-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-amber-600">Semester Timeline</legend>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="semester_period" className="block text-[14px] text-black">Academic Term</label>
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
              <label htmlFor="semester_phase" className="block text-[14px] text-black">Semester Phase</label>
              <Select id="semester_phase" value={values.semester_phase} onChange={(event) => updateValue("semester_phase", event.target.value as SemesterPhase)} aria-label="Semester phase">
                <option>Regular weeks</option>
                <option>Exam period</option>
              </Select>
            </div>
            <div className="space-y-2">
              <label htmlFor="semester_start_date" className="block text-[14px] text-black">Semester Start Date</label>
              <Input
                id="semester_start_date"
                type="date"
                value={values.semester_start_date}
                onChange={(event) => updateValue("semester_start_date", event.target.value)}
                aria-label="Semester start date"
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="semester_end_date" className="block text-[14px] text-black">Semester End Date</label>
              <Input
                id="semester_end_date"
                type="date"
                value={values.semester_end_date}
                onChange={(event) => updateValue("semester_end_date", event.target.value)}
                aria-label="Semester end date"
              />
            </div>
          </div>
        </fieldset>

        {/* --- Section 4: Living Expenses --- */}
        <fieldset className="rounded-[16px] border border-emerald-100 bg-emerald-50/30 p-5">
          <legend className="px-2 text-[13px] font-semibold uppercase tracking-[0.08em] text-emerald-600">Living Expenses</legend>
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2">
              <label htmlFor="living_situation" className="block text-[14px] text-black">Living Situation</label>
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
              <label htmlFor="accommodation_cost" className="block text-[14px] text-black">Accommodation Cost (MUR)</label>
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
              <label htmlFor="utilities_budget" className="block text-[14px] text-black">Utilities Budget (MUR)</label>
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
              <label htmlFor="food_budget" className="block text-[14px] text-black">Food Budget (MUR)</label>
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
              <label htmlFor="transport_budget" className="block text-[14px] text-black">Transport Budget (MUR)</label>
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
              <label htmlFor="savings_goal_percent" className="block text-[14px] text-black">Savings Goal Percentage</label>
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
        </fieldset>

        <div className="rounded-[6px] border border-[#ead2cf] bg-[#fbefee] px-4 py-4 text-[14px] leading-6 text-black">
          Rule engine order:
          <br />
          1. Academic obligations (tuition + mandatory costs)
          <br />
          2. Essential living expenses (rent, food, transport, utilities)
          <br />
          3. Savings allocation (goal percentage)
          <br />
          4. Discretionary spending from remaining balance only
          <br />
          <span className="mt-2 block text-[12px] text-slate-600">
            ⚠ Pre-tuition lockdown activates 7 days before your tuition due date, reducing discretionary spend by 20%.
          </span>
        </div>

        {error ? <p className="m-0 text-[14px] text-[#b42318]">{error}</p> : null}
        <Button type="submit" disabled={loading} className="w-full md:w-[220px]">
          {loading ? "Saving..." : "Generate Budget"}
        </Button>
      </form>
    </Card>
  );
}
