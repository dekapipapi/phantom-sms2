import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdmin } from "@/lib/supabase-server";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const db = createAdmin();
  const [u, c] = await Promise.all([
    db.from("profiles").select("id, email, credits, is_admin, created_at").order("created_at", { ascending: false }),
    db.from("redeem_codes").select("*").order("created_at", { ascending: false }).limit(100),
  ]);

  return NextResponse.json({ users: u.data || [], codes: c.data || [] });
}
