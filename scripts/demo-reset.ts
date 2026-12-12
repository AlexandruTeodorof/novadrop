// scripts/demo-reset.ts
// Resets the database and seeds the demo scenario.
// Run: npx tsx scripts/demo-reset.ts
// Requires: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY

import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const sb = createClient(url, key, {
  auth: { autoRefreshToken: false, persistSession: false },
});

// ── Helpers ──────────────────────────────────────────────

async function clearAll() {
  console.log("Clearing all data…");
  const uuidTables = [
    "quest_stops",
    "quests",
    "ai_events",
    "ai_configs",
    "zone_landmarks",
    "codes",
    "drops",
    "challenges",
    "wrong_tries",
    "shows",
  ];
  for (const t of uuidTables) {
    const { error } = await sb.from(t).delete().neq("id", "00000000-0000-0000-0000-000000000000");
    if (error) console.warn(`  ⚠ ${t}: ${error.message}`);
  }
  // fan_locations PK is fan_id, not id
  await sb.from("fan_locations").delete().neq("fan_id", "00000000-0000-0000-0000-000000000000");
  // fans PK = auth user id
  await sb.from("fans").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  // partners
  await sb.from("partners").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  // Delete seeded auth users
  const { data: users } = await sb.auth.admin.listUsers({ perPage: 100 });
  if (users?.users) {
    for (const u of users.users) {
      if (u.email?.endsWith("@demo.novadrop.local")) {
        await sb.auth.admin.deleteUser(u.id);
      }
    }
  }
  console.log("  done.");
}

type PartnerRow = { id: string; auth_user_id: string; name: string; zone: string; lat: number; lng: number };
type FanRow = { id: string; nickname: string };

async function createDemoUser(email: string): Promise<string> {
  const { data, error } = await sb.auth.admin.createUser({
    email,
    password: "demo1234",
    email_confirm: true,
  });
  if (error) throw new Error(`createUser(${email}): ${error.message}`);
  return data.user.id;
}

// ── Seed data ────────────────────────────────────────────

const PARTNERS = [
  { name: "Forno Artisan Pizza", zone: "Food Court", lat: 44.4268, lng: 26.1025, foodTags: ["pizza"] },
  { name: "Beatbox Smoothies", zone: "Food Court", lat: 44.427, lng: 26.1027, foodTags: ["drinks"] },
  { name: "Dance Dome", zone: "Dance Zone", lat: 44.428, lng: 26.104, foodTags: [] },
  { name: "Zoobop Arcade", zone: "Games Zone", lat: 44.4275, lng: 26.1055, foodTags: [] },
  { name: "Vinyl Spin Records", zone: "Music Alley", lat: 44.4265, lng: 26.106, foodTags: [] },
  { name: "Glow Craft Studio", zone: "Art Corner", lat: 44.426, lng: 26.1045, foodTags: [] },
  { name: "Chill Hammocks", zone: "Chill Zone", lat: 44.4255, lng: 26.103, foodTags: ["drinks", "sweets"] },
  { name: "Main Stage Bar", zone: "Main Stage", lat: 44.429, lng: 26.1035, foodTags: ["drinks", "street-food"] },
] as const;

const ZONE_LANDMARKS = [
  { zone: "Games Zone", landmark_name: "giant joystick sculpture", landmark_description: "a 2-meter tall red joystick at the Zoobop entrance" },
  { zone: "Dance Zone", landmark_name: "mirror ball tower", landmark_description: "a 3-meter disco ball tower with LED strips" },
  { zone: "Art Corner", landmark_name: "paint splash wall", landmark_description: "a wall covered in neon paint splashes, glows under UV" },
  { zone: "Music Alley", landmark_name: "vinyl record fountain", landmark_description: "a fountain with water flowing over giant vinyl records" },
  { zone: "Chill Zone", landmark_name: "hammock forest sign", landmark_description: "a wooden sign reading 'Disconnect to Reconnect' in fairy lights" },
  { zone: "Main Stage", landmark_name: "speaker stack arch", landmark_description: "an archway made of stacked vintage speakers at the entrance" },
  { zone: "Food Court", landmark_name: "food truck circle", landmark_description: "a ring of colorful food trucks around a central picnic area" },
];

const SHOWS = [
  // Dec 12 — Day 1
  { artist_name: "Neon Pulse", stage: "Main Stage", starts_at: "2026-12-12T14:00:00+02:00" },
  { artist_name: "Drift Theory", stage: "Dance Dome", starts_at: "2026-12-12T15:00:00+02:00" },
  { artist_name: "Echo Valley", stage: "Main Stage", starts_at: "2026-12-12T16:00:00+02:00" },
  { artist_name: "Copper Wire", stage: "Music Alley", starts_at: "2026-12-12T17:00:00+02:00" },
  { artist_name: "Luna Ray", stage: "Beach Club", starts_at: "2026-12-12T17:30:00+02:00" },
  { artist_name: "Glass Animals Tribute", stage: "Main Stage", starts_at: "2026-12-12T19:00:00+02:00" },
  { artist_name: "Velvet Storm", stage: "Dance Dome", starts_at: "2026-12-12T20:00:00+02:00" },
  { artist_name: "Midnight Circuit", stage: "Main Stage", starts_at: "2026-12-12T21:30:00+02:00" },
  { artist_name: "Cosmic Drift", stage: "Beach Club", starts_at: "2026-12-12T22:00:00+02:00" },
  // Dec 13 — Day 2
  { artist_name: "Solar Flare", stage: "Main Stage", starts_at: "2026-12-13T12:00:00+02:00" },
  { artist_name: "Amber Haze", stage: "Dance Dome", starts_at: "2026-12-13T13:00:00+02:00" },
  { artist_name: "The Wavelengths", stage: "Music Alley", starts_at: "2026-12-13T14:00:00+02:00" },
  { artist_name: "Neon Pulse", stage: "Main Stage", starts_at: "2026-12-13T15:00:00+02:00" },
  { artist_name: "Crystal Method Tribute", stage: "Dance Dome", starts_at: "2026-12-13T16:00:00+02:00" },
  { artist_name: "Drift Theory", stage: "Beach Club", starts_at: "2026-12-13T16:30:00+02:00" },
  { artist_name: "Echo Valley", stage: "Main Stage", starts_at: "2026-12-13T18:00:00+02:00" },
  { artist_name: "Velvet Storm", stage: "Dance Dome", starts_at: "2026-12-13T19:00:00+02:00" },
  { artist_name: "Copper Wire", stage: "Music Alley", starts_at: "2026-12-13T19:30:00+02:00" },
  { artist_name: "Midnight Circuit", stage: "Main Stage", starts_at: "2026-12-13T21:00:00+02:00" },
  { artist_name: "Luna Ray", stage: "Beach Club", starts_at: "2026-12-13T22:00:00+02:00" },
];

const FANS = [
  { nickname: "Ana", points: 850, interests: ["music", "food:pizza", "food:traditional"], is_seeded: true },
  { nickname: "Bogdan", points: 200, interests: ["music", "friends"], is_seeded: true },
  { nickname: "Clara", points: 500, interests: ["food:vegan", "food:sweets", "family"], is_seeded: true },
  { nickname: "Dan", points: 50, interests: ["friends", "music"], is_seeded: true },
  { nickname: "Elena", points: 300, interests: ["music", "food:street-food", "food:drinks"], is_seeded: true },
];

const CHALLENGES = [
  { partner: "Forno Artisan Pizza", title: "Dough Toss Champion", description: "Toss pizza dough and keep it airborne for 10 seconds", tags: ["food"], duration_min: 5, points: 50, size: "big" as const, max_participants: 8 },
  { partner: "Dance Dome", title: "Dance Battle", description: "Show your best moves in a 1v1 dance-off", tags: ["music"], duration_min: 10, points: 75, size: "big" as const, max_participants: 16 },
  { partner: "Zoobop Arcade", title: "Ring Toss Master", description: "Land 3 rings on the neon bottles", tags: ["family", "friends"], duration_min: 3, points: 30, size: "small" as const, max_participants: null },
  { partner: "Glow Craft Studio", title: "Blind Sketch", description: "Draw a festival scene blindfolded — crowd votes", tags: ["family"], duration_min: 5, points: 40, size: "small" as const, max_participants: null },
  { partner: "Vinyl Spin Records", title: "Name That Tune", description: "Identify 5 songs from 3-second clips", tags: ["music"], duration_min: 5, points: 50, size: "small" as const, max_participants: null },
];

// Named fan locations for the density demo (most clustered in Food Court)
const FAN_LOCATIONS: { nickname: string; lat: number; lng: number }[] = [
  { nickname: "Ana", lat: 44.4269, lng: 26.1026 },
  { nickname: "Bogdan", lat: 44.4267, lng: 26.1024 },
  { nickname: "Clara", lat: 44.4271, lng: 26.1025 },
  { nickname: "Dan", lat: 44.4268, lng: 26.1028 },
  { nickname: "Elena", lat: 44.4281, lng: 26.1041 }, // Dance Zone
];

// 15 ghost fans clustered in Food Court to create a hotspot
function ghostFans(): { nickname: string; points: number; interests: string[]; is_seeded: true; lat: number; lng: number }[] {
  const ghosts: ReturnType<typeof ghostFans> = [];
  for (let i = 1; i <= 15; i++) {
    ghosts.push({
      nickname: `Fan_${i}`,
      points: Math.floor(Math.random() * 300),
      interests: ["music"],
      is_seeded: true,
      lat: 44.4268 + (Math.random() - 0.5) * 0.0006,
      lng: 26.1025 + (Math.random() - 0.5) * 0.0006,
    });
  }
  return ghosts;
}

// ── Main seed ────────────────────────────────────────────

async function seed() {
  await clearAll();

  // 1. Partners
  console.log("Seeding partners…");
  const partnerRows: PartnerRow[] = [];
  for (const p of PARTNERS) {
    const uid = await createDemoUser(`${p.name.toLowerCase().replace(/\s+/g, "-")}@demo.novadrop.local`);
    const { data, error } = await sb
      .from("partners")
      .insert({ auth_user_id: uid, name: p.name, zone: p.zone, lat: p.lat, lng: p.lng, food_tags: p.foodTags })
      .select()
      .single();
    if (error) throw new Error(`partners insert: ${error.message}`);
    partnerRows.push(data as PartnerRow);
  }
  console.log(`  ${partnerRows.length} partners.`);

  // 2. Zone landmarks
  console.log("Seeding zone landmarks…");
  const { error: zlErr } = await sb.from("zone_landmarks").insert(ZONE_LANDMARKS);
  if (zlErr) throw new Error(`zone_landmarks: ${zlErr.message}`);
  console.log(`  ${ZONE_LANDMARKS.length} landmarks.`);

  // 3. Shows
  console.log("Seeding shows…");
  const { error: shErr } = await sb.from("shows").insert(SHOWS);
  if (shErr) throw new Error(`shows: ${shErr.message}`);
  console.log(`  ${SHOWS.length} shows.`);

  // 4. Fans (named + ghosts)
  console.log("Seeding fans…");
  const allGhosts = ghostFans();
  const allFans = [...FANS, ...allGhosts.map(({ lat, lng, ...f }) => f)];
  const fanRows: FanRow[] = [];
  for (const f of allFans) {
    const uid = await createDemoUser(`${f.nickname.toLowerCase()}@demo.novadrop.local`);
    const { data, error } = await sb
      .from("fans")
      .insert({
        id: uid,
        nickname: f.nickname,
        interests: f.interests,
        points: f.points,
        picked_show_ids: [],
        is_seeded: f.is_seeded,
      })
      .select()
      .single();
    if (error) throw new Error(`fans insert (${f.nickname}): ${error.message}`);
    fanRows.push(data as FanRow);
  }
  console.log(`  ${fanRows.length} fans (${FANS.length} named + ${allGhosts.length} ghosts).`);

  // 5. Fan locations (density demo)
  console.log("Seeding fan locations…");
  const locRows: { fan_id: string; lat: number; lng: number; accuracy: number }[] = [];

  // Named fans
  for (const loc of FAN_LOCATIONS) {
    const fan = fanRows.find((r) => r.nickname === loc.nickname);
    if (fan) locRows.push({ fan_id: fan.id, lat: loc.lat, lng: loc.lng, accuracy: 10 });
  }

  // Ghost fans (all in Food Court cluster)
  for (let i = 0; i < allGhosts.length; i++) {
    const ghostRow = fanRows.find((r) => r.nickname === `Fan_${i + 1}`);
    if (ghostRow) {
      locRows.push({
        fan_id: ghostRow.id,
        lat: allGhosts[i].lat,
        lng: allGhosts[i].lng,
        accuracy: 15,
      });
    }
  }

  const { error: flErr } = await sb.from("fan_locations").insert(locRows);
  if (flErr) throw new Error(`fan_locations: ${flErr.message}`);
  console.log(`  ${locRows.length} locations.`);

  // 6. Challenges
  console.log("Seeding challenges…");
  for (const c of CHALLENGES) {
    const partner = partnerRows.find((r) => r.name === c.partner);
    if (!partner) throw new Error(`Partner not found: ${c.partner}`);
    const { error } = await sb.from("challenges").insert({
      partner_id: partner.id,
      title: c.title,
      description: c.description,
      tags: c.tags,
      duration_min: c.duration_min,
      points: c.points,
      size: c.size,
      max_participants: c.max_participants,
    });
    if (error) throw new Error(`challenges: ${error.message}`);
  }
  console.log(`  ${CHALLENGES.length} challenges.`);

  // 7. Seed a couple of ai_events to prime the narrator
  console.log("Seeding initial AI events…");
  const initEvents = [
    { event_type: "density_spike", payload: { zone: "Food Court", fan_count: 18, threshold: 1.5 } },
    { event_type: "challenge_completed", payload: { fan: "Bogdan", challenge: "Ring Toss Master", partner: "Zoobop Arcade", points: 30 } },
    { event_type: "drop_launched", payload: { partner: "Forno Artisan Pizza", title: "Half-price slice", spots: 20 } },
  ];
  const { error: aeErr } = await sb.from("ai_events").insert(initEvents);
  if (aeErr) throw new Error(`ai_events: ${aeErr.message}`);
  console.log(`  ${initEvents.length} events.`);

  console.log("\n✓ Demo seed complete.");
  console.log(`  Partners: ${partnerRows.length}`);
  console.log(`  Fans: ${fanRows.length} (${FANS.length} named)`);
  console.log(`  Shows: ${SHOWS.length}`);
  console.log(`  Challenges: ${CHALLENGES.length}`);
  console.log(`  Locations: ${locRows.length}`);
  console.log(`  Landmarks: ${ZONE_LANDMARKS.length}`);
  console.log(`  AI events: ${initEvents.length}`);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
