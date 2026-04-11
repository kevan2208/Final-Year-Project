import { AppShell } from "@/components/app-shell";
import { ProfileForm } from "@/components/profile-form";
import { SignOutButton } from "@/components/sign-out-button";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";
import { redirect } from "next/navigation";

export default async function ProfileSetupPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const profileResponse = await supabase
    .from("profiles")
    .select("*")
    .eq("user_id", user.id);

  const profile = (profileResponse.data?.[0] ?? null) as Profile | null;

  return (
    <AppShell
      currentPath="/settings"
      title="Financial onboarding"
      subtitle="Complete your student financial profile so SmartBudget-U can produce a more credible dashboard, budget breakdown, and context-aware recommendations."
      topAction={<SignOutButton />}
    >
      <div className="flex items-center justify-center py-2">
        <ProfileForm userId={user.id} profile={profile} />
      </div>
    </AppShell>
  );
}
