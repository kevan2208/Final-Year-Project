import { Card } from "@/components/ui";
import { PublicShell } from "@/components/public-shell";

export default function ContactPage() {
  return (
    <PublicShell
      title="Contact Us"
      description="Contact information for SmartBudget-U."
    >
      <Card className="max-w-3xl px-6 py-6">
        <p className="mb-4 text-[15px] leading-7 text-muted">
          Replace the details below with your own support or project contact information before sharing the product more widely.
        </p>
        <div className="space-y-2 text-[15px] text-black">
          <p className="m-0">Project: SmartBudget-U</p>
          <p className="m-0">Subtitle: Context-Aware Budgeting for University Students</p>
          <p className="m-0">Contact email: yourname@university.edu</p>
          <p className="m-0">Department: School of Computing / Information Systems</p>
        </div>
      </Card>
    </PublicShell>
  );
}
