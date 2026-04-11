import { cookies } from "next/headers";
import { createClient } from "@/utils/supabase/server";

export default async function SupabaseTestPage() {
  const cookieStore = await cookies();
  const supabase = createClient(cookieStore);

  const { data: profiles, error } = await supabase.from("profiles").select("id,user_id,created_at").limit(10);

  return (
    <main className="mx-auto min-h-screen max-w-3xl px-6 py-10">
      <h1 className="mb-4 text-2xl font-semibold text-black">Supabase Test</h1>
      {error ? (
        <p className="text-sm text-[#b42318]">Query failed: {error.message}</p>
      ) : (
        <ul className="space-y-2">
          {profiles?.map((profile) => (
            <li key={profile.id} className="rounded border border-[#e5e7eb] p-3 text-sm">
              <p>ID: {profile.id}</p>
              <p>User: {profile.user_id}</p>
              <p>Created: {profile.created_at}</p>
            </li>
          ))}
          {!profiles?.length ? <li className="text-sm text-[#667085]">No profiles found yet.</li> : null}
        </ul>
      )}
    </main>
  );
}
