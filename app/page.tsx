import Link from "next/link";
import {
  ArrowRight,
  BadgeDollarSign,
  Bell,
  ChartColumnIncreasing,
  GraduationCap,
  PiggyBank,
  Shield,
  SlidersHorizontal,
  TrendingUp,
  Wallet,
  Zap
} from "lucide-react";
import { Badge } from "@/components/ui";
import { PublicShell } from "@/components/public-shell";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (user) {
    const { data: profile } = await supabase.from("profiles").select("id").eq("user_id", user.id).maybeSingle();
    redirect(profile ? "/dashboard" : "/profile-setup");
  }

  return (
    <PublicShell>
      {/* ═══════════════════════════════════════════════════════════
           HERO SECTION
         ═══════════════════════════════════════════════════════════ */}
      <section className="hero-section relative overflow-hidden px-5 pb-20 pt-28 lg:pb-32 lg:pt-40">
        {/* Animated gradient orbs */}
        <div className="hero-orb hero-orb-1" aria-hidden="true" />
        <div className="hero-orb hero-orb-2" aria-hidden="true" />
        <div className="hero-orb hero-orb-3" aria-hidden="true" />

        {/* Floating grid pattern */}
        <div className="hero-grid" aria-hidden="true" />

        <div className="relative z-10 mx-auto max-w-6xl text-center">
          <div className="animate-fade-up">
            <Badge className="mb-6 border border-indigo-200/60 bg-white/80 px-4 py-1.5 text-[13px] shadow-sm backdrop-blur-sm dark:border-indigo-800/60 dark:bg-slate-800/80">
              <GraduationCap className="mr-1.5 h-3.5 w-3.5 text-indigo-500" />
              Built for university students in Mauritius
            </Badge>
          </div>

          <h1 className="animate-fade-up animation-delay-100 mx-auto max-w-4xl text-[clamp(2.8rem,6vw,5.2rem)] font-bold leading-[1.05] tracking-[-0.04em] text-slate-950 dark:text-white">
            Budget smarter.{" "}
            <span className="hero-gradient-text">Live lighter.</span>
          </h1>

          <p className="animate-fade-up animation-delay-200 mx-auto mt-6 max-w-2xl text-[clamp(1rem,1.8vw,1.25rem)] leading-8 text-slate-500 dark:text-slate-400">
            SmartBudget-U is a context-aware financial management system that prioritises tuition, living costs,
            and savings — so you always know where your money goes.
          </p>

          <div className="animate-fade-up animation-delay-300 mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="group relative inline-flex h-14 items-center gap-2.5 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#4f46e5,#6366f1)] px-7 text-[16px] font-semibold text-white shadow-[0_20px_50px_rgba(79,70,229,0.35)] transition-all duration-300 hover:translate-y-[-2px] hover:shadow-[0_28px_60px_rgba(79,70,229,0.45)]"
            >
              <span className="relative z-10">Get Started Free</span>
              <ArrowRight className="relative z-10 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              <div className="absolute inset-0 bg-[linear-gradient(135deg,#6366f1,#818cf8)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </Link>
            <Link
              href="/login"
              className="inline-flex h-14 items-center gap-2 rounded-2xl border border-slate-200/80 bg-white/80 px-7 text-[16px] font-semibold text-slate-800 shadow-sm backdrop-blur-sm transition-all duration-300 hover:translate-y-[-1px] hover:border-slate-300 hover:bg-white hover:shadow-md dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:hover:bg-slate-700"
            >
              Sign In
            </Link>
          </div>

          {/* ── Trust indicators ── */}
          <div className="animate-fade-up animation-delay-400 mt-14 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-[13px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <Shield className="h-4 w-4 text-emerald-500" />
              Bank-grade encryption
            </span>
            <span className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-500" />
              Real-time budget engine
            </span>
            <span className="flex items-center gap-1.5">
              <GraduationCap className="h-4 w-4 text-indigo-500" />
              Designed for students
            </span>
          </div>
        </div>

        {/* ── Floating dashboard mockup ── */}
        <div className="animate-fade-up animation-delay-500 relative z-10 mx-auto mt-16 max-w-5xl">
          <div className="dashboard-mockup rounded-[28px] border border-white/50 bg-white/60 p-3 shadow-[0_40px_100px_rgba(15,23,42,0.15)] backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/60">
            <div className="rounded-[22px] border border-slate-100 bg-white px-6 py-6 dark:border-slate-800 dark:bg-slate-900">
              {/* Mockup header */}
              <div className="mb-6 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-[linear-gradient(135deg,#4f46e5,#60a5fa)]" />
                  <div>
                    <div className="h-3 w-24 rounded-full bg-slate-200" />
                    <div className="mt-1.5 h-2.5 w-16 rounded-full bg-slate-100" />
                  </div>
                </div>
                <div className="flex gap-2">
                  <div className="h-8 w-8 rounded-lg bg-slate-50" />
                  <div className="h-8 w-8 rounded-lg bg-slate-50" />
                </div>
              </div>

              {/* Mockup metrics row */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                  { label: "Balance", value: "MUR 12,500", color: "from-indigo-500 to-blue-500" },
                  { label: "Spent", value: "MUR 8,200", color: "from-rose-500 to-orange-500" },
                  { label: "Saved", value: "MUR 3,750", color: "from-emerald-500 to-teal-500" },
                  { label: "Budget Health", value: "Stable", color: "from-amber-500 to-yellow-500" }
                ].map((metric) => (
                  <div key={metric.label} className="rounded-2xl border border-slate-100 bg-slate-50/60 p-4">
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">{metric.label}</p>
                    <p className={`mt-1 bg-gradient-to-r ${metric.color} bg-clip-text text-[18px] font-bold text-transparent`}>{metric.value}</p>
                  </div>
                ))}
              </div>

              {/* Mockup chart bars */}
              <div className="mt-5 flex items-end gap-2 px-2">
                {[40, 65, 28, 82, 55, 90, 45, 72, 35, 60, 78, 50].map((h, i) => (
                  <div
                    key={i}
                    className="mockup-bar flex-1 rounded-t-md bg-gradient-to-t from-indigo-500/80 to-indigo-400/40"
                    style={{ height: `${h}px`, animationDelay: `${i * 80}ms` }}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Floating elements around mockup */}
          <div className="floating-card floating-card-left hidden lg:block" aria-hidden="true">
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/60 bg-white/90 px-4 py-3 shadow-xl backdrop-blur-sm">
              <div className="rounded-xl bg-emerald-100 p-2">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-[12px] font-semibold text-slate-800">Savings on track</p>
                <p className="text-[11px] text-emerald-600">+15% this month</p>
              </div>
            </div>
          </div>

          <div className="floating-card floating-card-right hidden lg:block" aria-hidden="true">
            <div className="flex items-center gap-2.5 rounded-2xl border border-white/60 bg-white/90 px-4 py-3 shadow-xl backdrop-blur-sm">
              <div className="rounded-xl bg-amber-100 p-2">
                <Bell className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <p className="text-[12px] font-semibold text-slate-800">Tuition due in 5 days</p>
                <p className="text-[11px] text-amber-600">Lockdown active</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
           FEATURES SECTION
         ═══════════════════════════════════════════════════════════ */}
      <section className="relative px-5 py-20 lg:py-28" id="features">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <Badge className="mb-5 border border-indigo-200/60 bg-white/80 px-4 py-1.5 text-[13px] backdrop-blur-sm dark:border-indigo-800/60 dark:bg-slate-800/80">
              Features
            </Badge>
            <h2 className="scroll-reveal mx-auto max-w-2xl text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.1] tracking-[-0.03em] text-slate-950 dark:text-white">
              Everything you need to{" "}
              <span className="hero-gradient-text">manage student finances</span>
            </h2>
            <p className="scroll-reveal mx-auto mt-5 max-w-xl text-[16px] leading-7 text-slate-500">
              A priority-based rule engine allocates funds in the right order — tuition first, essentials next, savings, then discretionary.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: BadgeDollarSign,
                title: "Priority-Based Budget Engine",
                body: "Tuition and academic costs are always allocated first. The engine protects essentials before discretionary spending.",
                gradient: "from-indigo-500 to-blue-500",
                bgGlow: "bg-indigo-500/10"
              },
              {
                icon: Bell,
                title: "Smart Financial Alerts",
                body: "Get notified when spending nears limits, tuition is due soon, or your budget health changes.",
                gradient: "from-rose-500 to-pink-500",
                bgGlow: "bg-rose-500/10"
              },
              {
                icon: Shield,
                title: "Constraint Validation",
                body: "Five real-time rule checks ensure your budget meets academic obligations, essential coverage, and savings targets.",
                gradient: "from-emerald-500 to-teal-500",
                bgGlow: "bg-emerald-500/10"
              },
              {
                icon: ChartColumnIncreasing,
                title: "Scenario Comparisons",
                body: "See how your budget handles different situations — income drops, exam periods, and emergency scenarios side-by-side.",
                gradient: "from-amber-500 to-orange-500",
                bgGlow: "bg-amber-500/10"
              },
              {
                icon: PiggyBank,
                title: "Emergency Fund Calculator",
                body: "Know exactly how many months your savings could cover essential expenses if income stopped tomorrow.",
                gradient: "from-violet-500 to-purple-500",
                bgGlow: "bg-violet-500/10"
              },
              {
                icon: SlidersHorizontal,
                title: "Context-Aware Modifiers",
                body: "Budget adjusts automatically based on semester phase, exam periods, tuition deadlines, and income type.",
                gradient: "from-cyan-500 to-blue-500",
                bgGlow: "bg-cyan-500/10"
              }
            ].map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="feature-card group relative overflow-hidden rounded-[28px] border border-white/60 bg-white/70 p-7 backdrop-blur-sm transition-all duration-500 hover:translate-y-[-4px] hover:border-white/80 hover:bg-white/90 hover:shadow-[0_30px_80px_rgba(15,23,42,0.12)] dark:border-slate-700/60 dark:bg-slate-800/70 dark:hover:border-slate-600 dark:hover:bg-slate-800/90"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className={`absolute -right-8 -top-8 h-32 w-32 rounded-full ${feature.bgGlow} blur-3xl transition-all duration-500 group-hover:scale-150 group-hover:opacity-70`} aria-hidden="true" />
                  <div className={`relative mb-5 inline-flex rounded-2xl bg-gradient-to-br ${feature.gradient} p-3 text-white shadow-lg`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="relative mb-2 text-[19px] font-semibold tracking-[-0.02em] text-slate-950 dark:text-white">{feature.title}</h3>
                  <p className="relative m-0 text-[14px] leading-6 text-slate-500 dark:text-slate-400">{feature.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
           HOW IT WORKS SECTION
         ═══════════════════════════════════════════════════════════ */}
      <section className="relative px-5 py-20 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <Badge className="mb-5 border border-indigo-200/60 bg-white/80 px-4 py-1.5 text-[13px] backdrop-blur-sm dark:border-indigo-800/60 dark:bg-slate-800/80">
              How it works
            </Badge>
            <h2 className="scroll-reveal text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.1] tracking-[-0.03em] text-slate-950 dark:text-white">
              Three steps to financial clarity
            </h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            {[
              {
                step: "01",
                title: "Set up your profile",
                body: "Enter income, tuition fees, living costs, and semester dates. The rule engine builds your budget immediately.",
                gradient: "from-indigo-600 to-blue-500"
              },
              {
                step: "02",
                title: "Track & categorise",
                body: "Log expenses, recurring transactions, and income. Import via CSV or add manually — everything updates in real time.",
                gradient: "from-violet-600 to-indigo-500"
              },
              {
                step: "03",
                title: "Get insights & alerts",
                body: "The engine monitors constraint violations, tuition deadlines, and spending patterns — then tells you what to do next.",
                gradient: "from-blue-600 to-cyan-500"
              }
            ].map((step, idx) => (
              <div key={step.step} className="scroll-reveal group relative" style={{ transitionDelay: `${idx * 150}ms` }}>
                <div className="relative overflow-hidden rounded-[28px] border border-white/60 bg-white/70 p-8 backdrop-blur-sm transition-all duration-500 hover:translate-y-[-4px] hover:bg-white/90 hover:shadow-[0_30px_80px_rgba(15,23,42,0.1)] dark:border-slate-700/60 dark:bg-slate-800/70 dark:hover:bg-slate-800/90">
                  <span className={`mb-5 inline-block bg-gradient-to-r ${step.gradient} bg-clip-text text-[48px] font-black leading-none text-transparent`}>
                    {step.step}
                  </span>
                  <h3 className="mb-3 text-[22px] font-semibold tracking-[-0.02em] text-slate-950 dark:text-white">{step.title}</h3>
                  <p className="m-0 text-[15px] leading-7 text-slate-500 dark:text-slate-400">{step.body}</p>
                </div>
                {/* Connector line */}
                {idx < 2 && (
                  <div className="absolute -right-4 top-1/2 hidden h-px w-8 bg-gradient-to-r from-slate-300 to-transparent lg:block" aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
           STATS BANNER
         ═══════════════════════════════════════════════════════════ */}
      <section className="px-5 py-10">
        <div className="mx-auto max-w-6xl">
          <div className="stats-banner scroll-reveal overflow-hidden rounded-[32px] border border-white/40 bg-[linear-gradient(135deg,#4f46e5,#6366f1,#818cf8)] p-10 text-white shadow-[0_30px_80px_rgba(79,70,229,0.3)] lg:p-14">
            <div className="grid gap-8 text-center grid-cols-2 md:grid-cols-4">
              {[
                { value: "24/7", label: "Real-Time Alerts" },
                { value: "CSV", label: "Import Support" },
                { value: "PDF", label: "Export Support" },
                { value: "3", label: "Currency Options" }
              ].map((stat) => (
                <div key={stat.label} className="stat-item">
                  <p className="mb-1 text-[clamp(2rem,4.5vw,3rem)] font-black leading-none tracking-[-0.04em]">{stat.value}</p>
                  <p className="m-0 text-[13px] font-medium tracking-wide text-white/70">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
           CTA SECTION
         ═══════════════════════════════════════════════════════════ */}
      <section className="px-5 py-20 lg:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="scroll-reveal text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.1] tracking-[-0.03em] text-slate-950 dark:text-white">
            Ready to take control of your student budget?
          </h2>
          <p className="scroll-reveal mx-auto mt-5 max-w-lg text-[16px] leading-7 text-slate-500">
            Join SmartBudget-U and let the rule engine handle the hard part. Your tuition is always protected.
          </p>
          <div className="scroll-reveal mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/register"
              className="group relative inline-flex h-14 items-center gap-2.5 overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#4f46e5,#6366f1)] px-8 text-[16px] font-semibold text-white shadow-[0_20px_50px_rgba(79,70,229,0.35)] transition-all duration-300 hover:translate-y-[-2px] hover:shadow-[0_28px_60px_rgba(79,70,229,0.45)]"
            >
              <span className="relative z-10">Create Free Account</span>
              <ArrowRight className="relative z-10 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1" />
              <div className="absolute inset-0 bg-[linear-gradient(135deg,#6366f1,#818cf8)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </Link>
            <Link href="/login" className="text-[15px] font-semibold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400">
              Already have an account? <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
