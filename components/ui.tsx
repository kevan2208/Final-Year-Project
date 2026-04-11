import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "rounded-[24px] border border-border bg-surface backdrop-blur-sm shadow-[0_20px_55px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_55px_rgba(0,0,0,0.25)]",
        className
      )}
    >
      {children}
    </div>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "h-12 w-full rounded-2xl border border-border bg-white/90 px-4 text-[15px] text-text outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 dark:bg-slate-800/70 dark:placeholder:text-slate-500 dark:focus:border-indigo-500/50 dark:focus:ring-indigo-500/10",
        props.className
      )}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn(
        "h-12 w-full rounded-2xl border border-border bg-white/90 px-4 text-[15px] text-text outline-none transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 dark:bg-slate-800/70 dark:focus:border-indigo-500/50 dark:focus:ring-indigo-500/10",
        props.className
      )}
    />
  );
}

export function Textarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={cn(
        "min-h-[112px] w-full rounded-2xl border border-border bg-white/90 px-4 py-3 text-[15px] text-text outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100 dark:bg-slate-800/70 dark:placeholder:text-slate-500 dark:focus:border-indigo-500/50 dark:focus:ring-indigo-500/10",
        props.className
      )}
    />
  );
}

export function Button({
  children,
  className,
  variant = "primary",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { children: ReactNode; variant?: "primary" | "secondary" | "ghost" }) {
  return (
    <button
      {...props}
      className={cn(
        "inline-flex h-11 items-center justify-center rounded-2xl border px-4 text-[15px] font-medium transition disabled:cursor-not-allowed disabled:opacity-70",
        variant === "primary" &&
          "border-transparent bg-[linear-gradient(135deg,#4f46e5,#6366f1)] text-white shadow-[0_18px_36px_rgba(79,70,229,0.28)] hover:translate-y-[-1px]",
        variant === "secondary" &&
          "border-border bg-white/80 text-slate-900 hover:bg-white dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-700",
        variant === "ghost" &&
          "border-transparent bg-transparent text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800",
        className
      )}
    >
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = "default",
  className
}: {
  children: ReactNode;
  tone?: "default" | "success" | "warning" | "danger";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-[12px] font-medium",
        tone === "default" && "bg-[var(--accent-soft)] text-indigo-700 dark:text-indigo-300",
        tone === "success" && "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300",
        tone === "warning" && "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
        tone === "danger" && "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-300",
        className
      )}
    >
      {children}
    </span>
  );
}
