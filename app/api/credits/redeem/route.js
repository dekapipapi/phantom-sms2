import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { addCredits } from "@/lib/credits";
import { createAdmin } from "@/lib/supabase-server";

export async function POST(request) {
  const { user } = await requireAuth();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { code } = await request.json();
  if (!code) return NextResponse.json({ error: "No code" }, { status: 400 });

  const db = createAdmin();

  // Find unused code
  const { data: rc } = await db.from("redeem_codes")
    .select("*").eq("code", code.toUpperCase().trim()).is("used_by", null).single();

  if (!rc) return NextResponse.json({ error: "Invalid or already used code" }, { status: 400 });

  if (rc.expires_at && new Date(rc.expires_at) < new Date()) {
    return NextResponse.json({ error: "Code expired" }, { status: 400 });
  }

  // Mark used
  await db.from("redeem_codes")
    .update({ used_by: user.id, used_at: new Date().toISOString() })
    .eq("id", rc.id);

  // Add credits
  await addCredits(user.id, rc.credits, "redeem", `Redeemed code: ${code}`, { code_id: rc.id });

  return NextResponse.json({ success: true, credits: rc.credits });
}
