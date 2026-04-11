import { Card } from "@/components/ui";
import { PublicShell } from "@/components/public-shell";

export default function AboutPage() {
  return (
    <PublicShell
      title="About SmartBudget-U"
      description="SmartBudget-U is a student budgeting workspace built to turn simple profile and spending data into clear monthly guidance."
    >
      <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        <Card className="px-6 py-6">
          <h2 className="mb-4 text-[22px] font-semibold text-black">What the product does</h2>
          <ul className="m-0 space-y-3 pl-5 text-[15px] leading-7 text-muted">
            <li>Keeps student income, spending, budgets, and goals in one place.</li>
            <li>Prioritises tuition and essential living costs before non-essential spending.</li>
            <li>Shows rule-based prompts when the month needs attention.</li>
          </ul>
        </Card>
        <Card className="px-6 py-6">
          <h2 className="mb-4 text-[22px] font-semibold text-black">Why it is structured this way</h2>
          <ul className="m-0 space-y-3 pl-5 text-[15px] leading-7 text-muted">
            <li>Setup stays simple so students can start quickly.</li>
            <li>Recommendations come from transparent rules instead of opaque AI claims.</li>
            <li>The scope stays focused on student budgeting, not full banking features.</li>
          </ul>
        </Card>
      </div>
    </PublicShell>
  );
}
