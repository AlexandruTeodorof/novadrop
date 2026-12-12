import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const FOOD_COURT = { lat: 44.4268, lng: 26.1025 };

export async function POST(req: NextRequest) {
  const demoKey = req.headers.get("x-demo-key");
  if (!demoKey || demoKey !== process.env.DEMO_KEY) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const sb = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );

  const { data: fans } = await sb
    .from("fans")
    .select("id")
    .eq("is_seeded", true)
    .limit(40);

  if (!fans?.length) {
    return NextResponse.json({ error: "no_seeded_fans", hint: "Run npm run demo:reset first" }, { status: 400 });
  }

  const fanIds = fans.map((f) => f.id);
  await sb.from("fan_locations").delete().in("fan_id", fanIds);

  const rows = fans.map((f) => ({
    fan_id: f.id,
    lat: FOOD_COURT.lat + (Math.random() - 0.5) * 0.0004,
    lng: FOOD_COURT.lng + (Math.random() - 0.5) * 0.0004,
    accuracy: 10 + Math.random() * 10,
  }));

  const { error } = await sb.from("fan_locations").insert(rows);
  if (error) {
    return NextResponse.json({ error: "insert_failed" }, { status: 500 });
  }

  return NextResponse.json({ ok: true, fansPlaced: rows.length, zone: "Food Court" });
}
