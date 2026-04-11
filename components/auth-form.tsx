"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldCheck, Sparkles, User, GraduationCap } from "lucide-react";
import { createClient } from "@/lib/supabase/browser";
import { BrandMark } from "@/components/brand-mark";
import { DarkModeToggle } from "@/components/dark-mode-toggle";

type AuthMode = "login" | "register";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [university, setUniversity] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createClient();

    try {
      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (signInError) {
          setError(signInError.message);
          return;
        }

        const {
          data: { user }
        } = await supabase.auth.getUser();

        if (!user) {
          setError("Unable to load the current user session.");
          return;
        }

        const { data: profile } = await supabase.from("profiles").select("id").eq("user_id", user.id).maybeSingle();

        router.push(profile ? "/dashboard" : "/profile-setup");
        router.refresh();
        return;
      }

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          email,
          password,
          fullName,
          university
        })
      });

      const result = (await response.json()) as {
        error?: string;
        requiresEmailConfirmation?: boolean;
      };

      if (!response.ok) {
        setError(result.error ?? "Registration failed. Please try again.");
        return;
      }

      if (result.requiresEmailConfirmation) {
        setMessage("Account created. Confirm your email in Supabase before continuing.");
        return;
      }

      router.push("/profile-setup");
      router.refresh();
    } catch (submitError) {
      const fallbackMessage = "Something went wrong while contacting Supabase. Check your environment variables and try again.";
      const nextMessage = submitError instanceof Error && submitError.message ? submitError.message : fallbackMessage;
      setError(nextMessage);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-8">
      {/* ── Animated background orbs ── */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute -left-32 -top-32 h-[500px] w-[500px] rounded-full bg-indigo-500/20 blur-[120px] dark:bg-indigo-500/10" />
        <div className="absolute -bottom-32 -right-32 h-[400px] w-[400px] rounded-full bg-blue-500/15 blur-[100px] dark:bg-blue-500/8" />
        <div className="absolute left-1/2 top-1/2 h-[350px] w-[350px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-500/10 blur-[90px] dark:bg-violet-500/5" />
      </div>

      {/* ── Grid pattern ── */}
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(99,102,241,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(99,102,241,0.03)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_70%)]" aria-hidden="true" />

      <div className="fixed left-0 right-0 top-0 z-50 flex items-center justify-between px-5 py-4">
        <Link
          href="/"
          className="group inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/60 px-4 py-2.5 text-[14px] font-medium text-slate-700 shadow-sm backdrop-blur-xl transition-all duration-200 hover:bg-white/80 hover:shadow-md dark:border-slate-700/60 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-700/80"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5" />
          Back
        </Link>
        <DarkModeToggle />
      </div>

      {/* ── Main card ── */}
      <div className={`relative z-10 w-full animate-fade-up ${mode === "register" ? "max-w-[720px]" : "max-w-[480px]"}`}>

        {/* Glassmorphic card */}
        <div className="auth-glass rounded-[32px] border border-white/40 bg-white/50 p-8 shadow-[0_32px_80px_rgba(15,23,42,0.12),0_0_0_1px_rgba(255,255,255,0.2)_inset] backdrop-blur-2xl dark:border-slate-700/40 dark:bg-slate-900/50 dark:shadow-[0_32px_80px_rgba(0,0,0,0.4),0_0_0_1px_rgba(255,255,255,0.05)_inset] sm:p-10">
          {/* Header */}
          <div className="mb-8 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-500 text-white shadow-[0_12px_30px_rgba(79,70,229,0.3)]">
              {mode === "login" ? <Lock className="h-6 w-6" /> : <User className="h-6 w-6" />}
            </div>
            <h1 className="mb-2 text-[28px] font-bold tracking-[-0.03em] text-slate-950 dark:text-white">
              {mode === "login" ? "Welcome back" : "Create account"}
            </h1>
            <p className="text-[15px] text-slate-500 dark:text-slate-400">
              {mode === "login"
                ? "Sign in to access your student budget dashboard"
                : "Set up your account to start managing your finances"}
            </p>
          </div>

          {/* Form */}
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className={mode === "register" ? "grid gap-5 sm:grid-cols-2" : ""}>
              {mode === "register" ? (
                <>
                  <div className="space-y-2">
                    <label className="block text-[13px] font-semibold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400">
                      Full name
                    </label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      <input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Kevan Chinapul"
                        className="auth-input h-12 w-full rounded-xl border border-white/60 bg-white/70 pl-11 pr-4 text-[15px] text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100/50 dark:border-slate-700/60 dark:bg-slate-800/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-500/50 dark:focus:bg-slate-800 dark:focus:ring-indigo-500/10"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="block text-[13px] font-semibold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400">
                      University
                    </label>
                    <div className="relative">
                      <GraduationCap className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                      <input
                        value={university}
                        onChange={(e) => setUniversity(e.target.value)}
                        placeholder="Middlesex University Mauritius"
                        className="auth-input h-12 w-full rounded-xl border border-white/60 bg-white/70 pl-11 pr-4 text-[15px] text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100/50 dark:border-slate-700/60 dark:bg-slate-800/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-500/50 dark:focus:bg-slate-800 dark:focus:ring-indigo-500/10"
                      />
                    </div>
                  </div>
                </>
              ) : null}

              <div className="space-y-2">
              <label className="block text-[13px] font-semibold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="student@example.com"
                  required
                  className="auth-input h-12 w-full rounded-xl border border-white/60 bg-white/70 pl-11 pr-4 text-[15px] text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100/50 dark:border-slate-700/60 dark:bg-slate-800/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-500/50 dark:focus:bg-slate-800 dark:focus:ring-indigo-500/10"
                />
              </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[13px] font-semibold uppercase tracking-[0.05em] text-slate-500 dark:text-slate-400">
                    Password
                  </label>
                  {mode === "login" ? (
                    <Link href="#" className="text-[13px] font-medium text-indigo-500 transition hover:text-indigo-600 dark:text-indigo-400">
                      Forgot password?
                    </Link>
                  ) : null}
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-500" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className="auth-input h-12 w-full rounded-xl border border-white/60 bg-white/70 pl-11 pr-12 text-[15px] text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-100/50 dark:border-slate-700/60 dark:bg-slate-800/70 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-500/50 dark:focus:bg-slate-800 dark:focus:ring-indigo-500/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Error / Success messages */}
            {error ? (
              <div className="rounded-xl border border-rose-200/60 bg-rose-50/80 px-4 py-3 text-[14px] text-rose-700 backdrop-blur-sm dark:border-rose-800/40 dark:bg-rose-950/30 dark:text-rose-300">
                {error}
              </div>
            ) : null}
            {message ? (
              <div className="rounded-xl border border-emerald-200/60 bg-emerald-50/80 px-4 py-3 text-[14px] text-emerald-700 backdrop-blur-sm dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-300">
                {message}
              </div>
            ) : null}

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="group relative mt-2 flex h-12 w-full items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 text-[15px] font-semibold text-white shadow-[0_16px_40px_rgba(79,70,229,0.3)] transition-all duration-300 hover:translate-y-[-1px] hover:shadow-[0_20px_50px_rgba(79,70,229,0.4)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="relative z-10">
                {loading ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
              </span>
              {!loading && <ArrowRight className="relative z-10 h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />}
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-violet-500 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/60" />
            <span className="text-[12px] font-medium uppercase tracking-[0.1em] text-slate-400 dark:text-slate-500">or</span>
            <div className="h-px flex-1 bg-slate-200/80 dark:bg-slate-700/60" />
          </div>

          {/* Switch mode */}
          <p className="text-center text-[14px] text-slate-500 dark:text-slate-400">
            {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
            <Link
              href={mode === "login" ? "/register" : "/login"}
              className="font-semibold text-indigo-600 transition hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              {mode === "login" ? "Sign up" : "Sign in"}
            </Link>
          </p>
        </div>

        {/* Trust badges */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-[12px] text-slate-400 dark:text-slate-500">
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            Encrypted & secure
          </span>
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-blue-500" />
            Supabase Auth
          </span>
          <span className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
            Student-focused
          </span>
        </div>
      </div>
    </div>
  );
}
