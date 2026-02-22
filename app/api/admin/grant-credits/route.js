import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { addCredits } from "@/lib/credits";
import { createAdmin } from "@/lib/supabase-server";

export async function POST(request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { email, credits } = await request.json();
  if (!email || !credits || credits < 1) {
    return NextResponse.json({ error: "Bad params" }, { status: 400 });
  }

  const db = createAdmin();
  const { data: target } = await db.from("profiles")
    .select("id, email, credits")
    .eq("email", email.toLowerCase().trim())
    .single();

  if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

  await addCredits(target.id, credits, "admin_grant", `Admin granted ${credits} credits`, { granted_by: admin.user.id });

  return NextResponse.json({ success: true });
}
