import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const profileResponse = await supabase.from("profiles").select("*").eq("user_id", user.id);
  const profile = (profileResponse.data?.[0] ?? null) as Profile | null;

  if (!profile) {
    redirect("/profile-setup");
  }

  return <DashboardClient userId={user.id} profile={profile} />;
}
