import { createServerSupabase, createAdmin } from "./supabase-server";

// Get authenticated user from API route. Returns { user, profile } or throws.
export async function requireAuth() {
  const supabase = createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null };

  const admin = createAdmin();
  const { data: profile } = await admin
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return { user, profile };
}

// Check admin
export async function requireAdmin() {
  const { user, profile } = await requireAuth();
  if (!user || !profile?.is_admin) return null;
  return { user, profile };
}
