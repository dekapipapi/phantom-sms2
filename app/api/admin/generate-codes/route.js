import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createAdmin } from "@/lib/supabase-server";

function makeCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const pick = () => chars[Math.floor(Math.random() * chars.length)];
  return `PHANTOM-${Array.from({length:5}, pick).join("")}-${Array.from({length:5}, pick).join("")}`;
}

export async function POST(request) {
  const admin = await requireAdmin();
  if (!admin) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { credits, count } = await request.json();
  if (!credits || credits < 1 || !count || count < 1 || count > 100) {
    return NextResponse.json({ error: "Bad params" }, { status: 400 });
  }

  const codes = [];
  const rows = [];
  for (let i = 0; i < count; i++) {
    const code = makeCode();
    codes.push(code);
    rows.push({ code, credits });
  }

  const db = createAdmin();
  await db.from("redeem_codes").insert(rows);

  return NextResponse.json({ codes });
}
