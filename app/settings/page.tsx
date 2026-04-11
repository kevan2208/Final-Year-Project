import { SettingsClient } from "@/components/dashboard/settings-client";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";
import { redirect } from "next/navigation";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profileResponse = await supabase.from("profiles").select("*").eq("user_id", user.id);
  const profile = (profileResponse.data?.[0] ?? null) as Profile | null;
  if (!profile) redirect("/profile-setup");

  return <SettingsClient userId={user.id} profile={profile} email={user.email ?? ""} />;
}
