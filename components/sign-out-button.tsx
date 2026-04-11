"use client";

import { createClient } from "@/lib/supabase/browser";
import { Button } from "@/components/ui";
import { useRouter } from "next/navigation";

export function SignOutButton() {
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <Button type="button" onClick={handleSignOut} variant="secondary" className="h-10 px-4 text-[14px]">
      Sign Out
    </Button>
  );
}
