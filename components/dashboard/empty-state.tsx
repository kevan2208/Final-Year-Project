import type { ReactNode } from "react";
import { Badge, Button, Card } from "@/components/ui";

export function EmptyState({
  eyebrow,
  title,
  description,
  action,
  secondary
}: {
  eyebrow?: string;
  title: string;
  description: string;
  action?: ReactNode;
  secondary?: ReactNode;
}) {
  return (
    <Card className="p-10 text-center">
      {eyebrow ? <Badge className="mb-4">{eyebrow}</Badge> : null}
      <h3 className="mb-3 text-[22px] font-semibold tracking-[-0.03em] text-slate-950 dark:text-white">{title}</h3>
      <p className="mx-auto max-w-md text-[15px] leading-6 text-slate-500 dark:text-slate-400">{description}</p>
      {(action || secondary) ? (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {action}
          {secondary}
        </div>
      ) : null}
    </Card>
  );
}

export function EmptyStateButton({
  children,
  onClick,
  variant = "primary"
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary";
}) {
  return (
    <Button onClick={onClick} variant={variant}>
      {children}
    </Button>
  );
}
