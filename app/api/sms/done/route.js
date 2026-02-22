import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { markDone } from "@/lib/daisysms";
import { createAdmin } from "@/lib/supabase-server";

export async function POST(request) {
  const { user } = await requireAuth();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { rentalId, daisyId } = await request.json();
  const db = createAdmin();

  const { data } = await db.from("rentals").select("*").eq("id", rentalId).eq("user_id", user.id).single();
  if (!data) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await markDone(daisyId);
  await db.from("rentals").update({ status: "done", updated_at: new Date().toISOString() }).eq("id", rentalId);

  return NextResponse.json({ success: true });
}
