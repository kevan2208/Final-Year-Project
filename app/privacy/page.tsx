import { Card } from "@/components/ui";
import { PublicShell } from "@/components/public-shell";

export default function PrivacyPage() {
  return (
    <PublicShell
      title="Privacy Policy"
      description="A simple privacy statement for SmartBudget-U."
    >
      <Card className="max-w-4xl px-6 py-6">
        <div className="space-y-4 text-[15px] leading-7 text-muted">
          <p className="m-0">
            SmartBudget-U stores only the information needed for the budgeting experience: authentication details managed by Supabase and the student budgeting inputs saved in the `profiles` table.
          </p>
          <p className="m-0">
            The website does not currently process banking data, external transaction feeds, or advanced personal analytics. Data is used only to generate budgeting outputs within the current product workflow.
          </p>
          <p className="m-0">
            This page should be reviewed and updated before wider release so it reflects the final data-collection scope and any applicable institutional requirements.
          </p>
        </div>
      </Card>
    </PublicShell>
  );
}
