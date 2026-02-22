import { NextResponse } from "next/server";
import Stripe from "stripe";
import { addCredits } from "@/lib/credits";
import { createAdmin } from "@/lib/supabase-server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export async function POST(request) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("Stripe webhook sig failed:", err.message);
    return NextResponse.json({ error: "Bad signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const userId = session.metadata.user_id;
    const credits = parseInt(session.metadata.credits);
    if (!userId || !credits) return NextResponse.json({ error: "Missing metadata" }, { status: 400 });

    const db = createAdmin();

    // Idempotency check
    const { data: exists } = await db.from("payments")
      .select("id").eq("stripe_session_id", session.id).eq("status", "completed").single();
    if (exists) return NextResponse.json({ received: true });

    // Add credits
    await addCredits(userId, credits, "purchase", `Purchased ${credits} credits`, { stripe_session: session.id });

    // Record payment
    await db.from("payments").insert({
      user_id: userId,
      stripe_session_id: session.id,
      stripe_payment_intent: session.payment_intent,
      amount_sek: session.amount_total / 100,
      credits,
      status: "completed",
    });
  }

  return NextResponse.json({ received: true });
}
