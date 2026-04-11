"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/browser";
import { Button, Card, Input } from "@/components/ui";

type AuthMode = "login" | "register";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
          password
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
        setMessage("Registration succeeded. If email confirmation is enabled in Supabase, confirm your email before logging in.");
        return;
      }

      router.push("/profile-setup");
      router.refresh();
    } catch (submitError) {
      const fallbackMessage = "Something went wrong while contacting Supabase. Check your environment variables and network, then try again.";
      const message = submitError instanceof Error && submitError.message ? submitError.message : fallbackMessage;
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-[420px]">
          <div className="mb-9 text-center">
            <h1 className="mb-2 text-[38px] font-semibold tracking-[-0.03em] text-black">SmartBudget-U</h1>
            <p className="m-0 text-[15px] text-muted">Context-Aware Budgeting for University Students</p>
          </div>
          <Card className="px-7 py-8">
            <h2 className="mb-6 text-center text-[20px] font-semibold text-black">
              {mode === "login" ? "Login to Your Account" : "Create Your Account"}
            </h2>
            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label className="block text-[14px] text-black">Email</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="student@example.com"
                  required
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[14px] text-black">Password</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                />
              </div>
              {error ? <p className="m-0 text-[14px] text-[#b42318]">{error}</p> : null}
              {message ? <p className="m-0 text-[14px] text-muted">{message}</p> : null}
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
              </Button>
            </form>
            <p className="mt-5 text-center text-[14px] text-muted">
              {mode === "login" ? "Need an account?" : "Already registered?"}{" "}
              <Link
                href={mode === "login" ? "/register" : "/login"}
                className="font-medium text-black underline underline-offset-2"
              >
                {mode === "login" ? "Register" : "Login"}
              </Link>
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
