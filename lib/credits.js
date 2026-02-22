import { createAdmin } from "./supabase-server";

const admin = () => createAdmin();

// Deduct credits — returns true if successful, false if insufficient
export async function deductCredits(userId, amount, description, metadata = {}) {
  const db = admin();

  const { data: profile } = await db
    .from("profiles")
    .select("credits")
    .eq("id", userId)
    .single();

  if (!profile || profile.credits < amount) return false;

  // Deduct
  const { error } = await db
    .from("profiles")
    .update({ credits: profile.credits - amount })
    .eq("id", userId)
    .gte("credits", amount); // Extra safety: only update if still enough

  if (error) return false;

  // Log
  await db.from("transactions").insert({
    user_id: userId,
    type: "spend",
    amount: -amount,
    description,
    metadata,
  });

  return true;
}

// Add credits
export async function addCredits(userId, amount, type, description, metadata = {}) {
  const db = admin();

  const { data: profile } = await db
    .from("profiles")
    .select("credits")
    .eq("id", userId)
    .single();

  if (!profile) return false;

  await db
    .from("profiles")
    .update({ credits: profile.credits + amount })
    .eq("id", userId);

  await db.from("transactions").insert({
    user_id: userId,
    type,
    amount,
    description,
    metadata,
  });

  return true;
}

// Refund credits
export async function refundCredits(userId, amount, description, metadata = {}) {
  return addCredits(userId, amount, "refund", description, metadata);
}
