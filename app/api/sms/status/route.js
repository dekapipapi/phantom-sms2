import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getStatus } from "@/lib/daisysms";
import { createAdmin } from "@/lib/supabase-server";

export async function GET(request) {
  const { user } = await requireAuth();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const rentalId = searchParams.get("rentalId");
  const daisyId = searchParams.get("daisyId");
  if (!rentalId || !daisyId) return NextResponse.json({ error: "Missing params" }, { status: 400 });

  const db = createAdmin();

  // Verify ownership
  const { data: rental } = await db.from("rentals")
    .select("*").eq("id", rentalId).eq("user_id", user.id).single();
  if (!rental) return NextResponse.json({ error: "Not found" }, { status: 404 });

  // Return cached if already received
  if (rental.status === "received") {
    return NextResponse.json({ status: "received", code: rental.sms_code, fullText: rental.sms_full_text });
  }

  // Poll DaisySMS
  const result = await getStatus(daisyId);

  if (result.status === "received") {
    await db.from("rentals").update({
      status: "received", sms_code: result.code, sms_full_text: result.fullText,
      updated_at: new Date().toISOString(),
    }).eq("id", rentalId);
  } else if (result.status === "cancelled" || result.status === "expired") {
    await db.from("rentals").update({
      status: result.status, updated_at: new Date().toISOString(),
    }).eq("id", rentalId);
  }

  return NextResponse.json(result);
}
