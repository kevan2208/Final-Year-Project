import type { ReactNode } from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui";

export function SummaryCard({
  label,
  value,
  hint,
  icon,
  tone = "neutral"
}: {
  label: string;
  value: string;
  hint: string;
  icon: ReactNode;
  tone?: "neutral" | "positive" | "warning";
}) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between gap-4">
        <p className="m-0 text-[13px] font-medium uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">{label}</p>
        <div className="rounded-2xl bg-[var(--accent-soft)] p-3 text-indigo-700 dark:text-indigo-300">{icon}</div>
      </div>
      <p className="mt-5 text-[36px] font-semibold tracking-[-0.05em] text-slate-950 dark:text-white">{value}</p>
      <div className="mt-3 flex items-center gap-1 text-[12px] font-medium text-slate-500 dark:text-slate-400">
        {tone === "positive" ? <ArrowUpRight className="h-4 w-4 text-emerald-500" /> : null}
        {tone === "warning" ? <ArrowDownRight className="h-4 w-4 text-amber-500" /> : null}
        <span>{hint}</span>
      </div>
    </Card>
  );
}
