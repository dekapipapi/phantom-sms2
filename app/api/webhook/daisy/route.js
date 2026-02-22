import { NextResponse } from "next/server";
import { createAdmin } from "@/lib/supabase-server";

// DaisySMS sends POST when an SMS arrives:
// {
//   "activationId": 123,
//   "messageId": 999,
//   "service": "go",
//   "text": "Your sms text",
//   "code": "123456",
//   "country": 0,
//   "receivedAt": "2022-06-01 17:30:57"
// }
//
// Set your webhook URL on DaisySMS profile page to:
// https://yourdomain.com/api/webhook/daisy

export async function POST(request) {
  try {
    const body = await request.json();
    const { activationId, code, text } = body;

    if (!activationId) {
      return NextResponse.json({ error: "Missing activationId" }, { status: 400 });
    }

    const db = createAdmin();

    // Find the rental by DaisySMS activation ID
    const { data: rental } = await db.from("rentals")
      .select("*")
      .eq("daisy_rental_id", String(activationId))
      .eq("status", "waiting")
      .single();

    if (!rental) {
      // Might already be processed or doesn't exist
      console.log(`Webhook: no waiting rental for activationId ${activationId}`);
      return NextResponse.json({ ok: true, skipped: true });
    }

    // Update rental with the received code
    await db.from("rentals").update({
      status: "received",
      sms_code: code || null,
      sms_full_text: text || null,
      updated_at: new Date().toISOString(),
    }).eq("id", rental.id);

    console.log(`Webhook: updated rental ${rental.id} with code ${code}`);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DaisySMS webhook error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
