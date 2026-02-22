import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { deductCredits } from "@/lib/credits";
import { rentNumber } from "@/lib/daisysms";
import { createAdmin } from "@/lib/supabase-server";
import { SERVICES } from "@/lib/services";

export async function POST(request) {
  const { user } = await requireAuth();
  if (!user) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

  const { serviceCode, serviceName, creditCost } = await request.json();

  // Validate
  const svc = SERVICES.find(s => s.code === serviceCode);
  if (!svc || svc.creditCost !== creditCost) {
    return NextResponse.json({ error: "Invalid service" }, { status: 400 });
  }

  // Deduct credits first
  const ok = await deductCredits(user.id, creditCost, `Rented ${serviceName} number`, { service: serviceCode });
  if (!ok) return NextResponse.json({ error: "Not enough credits" }, { status: 400 });

  // Rent from DaisySMS
  const result = await rentNumber(serviceCode);

  if (!result.ok) {
    // Refund on failure
    const { refundCredits } = await import("@/lib/credits");
    await refundCredits(user.id, creditCost, `Refund: ${serviceName} rental failed`, { error: result.error });
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  // Save rental
  const db = createAdmin();
  const { data: rental } = await db.from("rentals").insert({
    user_id: user.id,
    daisy_rental_id: result.rentalId,
    service_code: serviceCode,
    service_name: serviceName,
    phone_number: result.phone,
    status: "waiting",
    credits_charged: creditCost,
    daisy_price: result.price,
  }).select().single();

  return NextResponse.json({
    success: true,
    rentalDbId: rental?.id,
    daisyRentalId: result.rentalId,
    phoneNumber: result.phone,
  });
}
