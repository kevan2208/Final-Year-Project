import { Card } from "@/components/ui";
import { PublicShell } from "@/components/public-shell";

export default function TermsPage() {
  return (
    <PublicShell
      title="Terms of Service"
      description="Basic terms for SmartBudget-U."
    >
      <Card className="max-w-4xl px-6 py-6">
        <div className="space-y-4 text-[15px] leading-7 text-muted">
          <p className="m-0">
            SmartBudget-U is a student-budgeting product. The recommendations shown by the system are informational and should not be treated as formal financial advice.
          </p>
          <p className="m-0">
            Users are responsible for verifying any budgeting decisions made using the website. The current implementation is intentionally simplified and focused on budgeting support rather than regulated financial guidance.
          </p>
          <p className="m-0">
            These terms should be revised if the system is extended to a broader audience or gains additional financial features.
          </p>
        </div>
      </Card>
    </PublicShell>
  );
}
