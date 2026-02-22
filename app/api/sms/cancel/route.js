import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { refundCredits } from "@/lib/credits";
import { cancelRental } from "@/lib/daisysms";
import { createAdmin } from "@/lib/supabase-server";

export async function POST(request) {
  const { user } = await requireAuth();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { rentalId, daisyId } = await request.json();
  const db = createAdmin();

  const { data: rental } = await db.from("rentals")
    .select("*").eq("id", rentalId).eq("user_id", user.id).eq("status", "waiting").single();
  if (!rental) return NextResponse.json({ error: "Not cancellable" }, { status: 404 });

  const result = await cancelRental(daisyId);

  if (result.ok) {
    await db.from("rentals").update({ status: "cancelled", updated_at: new Date().toISOString() }).eq("id", rentalId);
    await refundCredits(user.id, rental.credits_charged, `Refund: cancelled ${rental.service_name}`, { rental_id: rentalId });
    return NextResponse.json({ success: true, refunded: rental.credits_charged });
  }

  return NextResponse.json({ error: "Could not cancel" }, { status: 400 });
}
