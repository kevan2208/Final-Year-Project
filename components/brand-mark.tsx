import { WalletCards } from "lucide-react";
import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  subtitle = false
}: {
  className?: string;
  subtitle?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#4f46e5,#6366f1,#60a5fa)] text-white shadow-[0_18px_36px_rgba(79,70,229,0.28)]">
        <WalletCards className="h-5 w-5" />
      </div>
      <div>
        <div className="text-[18px] font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">SmartBudget-U</div>
        {subtitle ? <div className="text-[12px] text-slate-500 dark:text-slate-400">Budget smarter. Live lighter.</div> : null}
      </div>
    </div>
  );
}
