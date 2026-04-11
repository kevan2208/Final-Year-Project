import { Card } from "@/components/ui";
import { PublicShell } from "@/components/public-shell";

export default function MethodologyPage() {
  return (
    <PublicShell
      title="Methodology"
      description="This page summarises how the budgeting rules in SmartBudget-U work."
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="px-6 py-6">
          <h2 className="mb-4 text-[22px] font-semibold text-black">Budgeting sequence</h2>
          <ol className="m-0 space-y-2 pl-5 text-[15px] leading-7 text-muted">
            <li>Start with monthly income.</li>
            <li>Allocate tuition and academic costs first.</li>
            <li>Cover essentials such as rent, food, transport, and utilities.</li>
            <li>Allocate savings before treating the rest as discretionary spending.</li>
          </ol>
        </Card>
        <Card className="px-6 py-6">
          <h2 className="mb-4 text-[22px] font-semibold text-black">What changes the result</h2>
          <ul className="m-0 space-y-3 pl-5 text-[15px] leading-7 text-muted">
            <li>Living situation affects expected essential costs.</li>
            <li>Term stage affects exam-period warnings and recommendations.</li>
            <li>Income, spending, and goals shape the monthly alerts.</li>
          </ul>
        </Card>
        <Card className="px-6 py-6 lg:col-span-2">
          <h2 className="mb-4 text-[22px] font-semibold text-black">Why it stays explainable</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              "One profile stores the student context used by the rules.",
              "Transactions and budgets stay visible so users can follow the monthly outcome.",
              "Alerts are triggered by clear thresholds such as low balance or category overspend."
            ].map((item) => (
              <div key={item} className="rounded-[20px] border border-border bg-white/80 p-4 text-[14px] leading-6 text-muted">
                {item}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </PublicShell>
  );
}
