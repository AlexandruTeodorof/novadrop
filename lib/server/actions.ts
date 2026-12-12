"use server";

import { createClient } from "@/lib/supabase/server";
import { tierOf, fanFoodTags, hasFoodInterest } from "@/lib/contract";
import type {
  ActionResult,
  FanProfile,
  FeedData,
  Drop,
  DropCode,
  ChallengeCode,
  Challenge,
  Show,
  FestivalDay,
  Quest,
  QuestStop,
  PartnerDashboard,
  PartnerProfile,
  DensityMap,
  ZoneDensity,
  AiSettings,
  NarratorLine,
  MatchedPartner,
  FoodSubcategory,
  ClaimDropReason,
  GiveUpReason,
  RedeemChallengeCodeReason,
  RedeemDropCodeReason,
  LaunchDropReason,
  IssueChallengeCodeReason,
  UpdateLocationReason,
  AnswerQuestStopReason,
  SaveAiConfigReason,
  RunDensityCheckReason,
  InterestTag,
  TierName,
  AiProvider,
} from "@/lib/contract";
import {
  resolveModel,
  SYSTEM_PROMPTS,
  questStopSchema,
  generateText,
  generateObject,
} from "@/lib/server/ai";

// ─── Helpers ───

async function uid(): Promise<string | null> {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (user) return user.id;
  const { data } = await sb.auth.getClaims();
  return (data?.claims?.sub as string) ?? null;
}


function mapDrop(d: Record<string, unknown>, partnerName: string, zone: string): Drop {
  return {
    id: d.id as string,
    partnerId: d.partner_id as string,
    partnerName,
    zone,
    type: d.type as "deal" | "perk",
    title: d.title as string,
    cap: d.cap as number,
    claimedCount: d.claimed_count as number,
    startsAt: d.starts_at as string,
    endsAt: d.ends_at as string,
    minTier: d.min_tier as TierName,
    targetTag: d.target_tag as InterestTag | null,
    targetFreeMin: d.target_free_min as number | null,
  };
}

function mapChallenge(
  c: Record<string, unknown>,
  partnerName: string,
  zone: string,
): Challenge {
  return {
    id: c.id as string,
    partnerId: c.partner_id as string,
    partnerName,
    zone,
    title: c.title as string,
    description: c.description as string,
    tags: c.tags as InterestTag[],
    durationMin: c.duration_min as number,
    points: c.points as number,
    size: c.size as "big" | "small",
    maxParticipants: c.max_participants as number | null,
    spectatorCount: c.spectator_count as number,
  };
}

function mapShow(s: Record<string, unknown>): Show {
  return {
    id: s.id as string,
    artistName: s.artist_name as string,
    stage: s.stage as string,
    startsAt: s.starts_at as string,
  };
}

// ─── Fan actions ───

export async function getMyProfile(): Promise<
  ActionResult<FanProfile | PartnerProfile>
> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  // Check if partner first
  const { data: partner } = await sb
    .from("partners")
    .select("*")
    .eq("auth_user_id", userId)
    .single();

  if (partner) {
    return {
      ok: true,
      data: {
        id: partner.id,
        name: partner.name,
        zone: partner.zone,
        isPartner: true,
      },
    };
  }

  // Must be a fan
  const { data: fan } = await sb
    .from("fans")
    .select("*")
    .eq("id", userId)
    .single();

  if (!fan) return { ok: false, error: "unknown" };

  const { count: challengesDone } = await sb
    .from("codes")
    .select("*", { count: "exact", head: true })
    .eq("fan_id", userId)
    .not("challenge_id", "is", null)
    .not("used_at", "is", null);

  const { count: dealsClaimed } = await sb
    .from("codes")
    .select("*", { count: "exact", head: true })
    .eq("fan_id", userId)
    .not("drop_id", "is", null);

  return {
    ok: true,
    data: {
      id: fan.id,
      nickname: fan.nickname,
      interests: fan.interests as InterestTag[],
      points: fan.points,
      tier: tierOf(fan.points),
      pickedShowIds: fan.picked_show_ids,
      isPartner: false,
      challengesDone: challengesDone ?? 0,
      dealsClaimed: dealsClaimed ?? 0,
      isSeeded: fan.is_seeded,
    },
  };
}

export async function saveOnboarding(input: {
  nickname: string;
  interests: string[];
  showIds: string[];
}): Promise<ActionResult<FanProfile>> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  const { data: fan, error } = await sb
    .from("fans")
    .upsert({
      id: userId,
      nickname: input.nickname,
      interests: input.interests,
      picked_show_ids: input.showIds,
    })
    .select()
    .single();
  if (error || !fan) return { ok: false, error: "unknown" };

  return {
    ok: true,
    data: {
      id: fan.id,
      nickname: fan.nickname,
      interests: fan.interests as InterestTag[],
      points: fan.points,
      tier: tierOf(fan.points),
      pickedShowIds: fan.picked_show_ids,
      isPartner: false,
      challengesDone: 0,
      dealsClaimed: 0,
      isSeeded: fan.is_seeded,
    },
  };
}

export async function getFeed(): Promise<ActionResult<FeedData>> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  const { data: fan } = await sb
    .from("fans")
    .select("*")
    .eq("id", userId)
    .single();

  // Shows — build schedule + find next show
  const { data: shows } = await sb
    .from("shows")
    .select("*")
    .order("starts_at");

  const allShows = (shows ?? []).map(mapShow);

  // Group shows by date for schedule
  const dayMap = new Map<string, Show[]>();
  for (const s of allShows) {
    const d = s.startsAt.slice(0, 10);
    if (!dayMap.has(d)) dayMap.set(d, []);
    dayMap.get(d)!.push(s);
  }
  const schedule: FestivalDay[] = [...dayMap.entries()].map(([date, shows]) => ({
    date,
    shows,
  }));

  // Next show from fan's picked list
  let nextShow: Show | null = null;
  let freeMinutes: number | null = null;
  if (fan?.picked_show_ids?.length) {
    const now = new Date();
    const upcoming = allShows.filter(
      (s) =>
        fan.picked_show_ids.includes(s.id) && new Date(s.startsAt) > now,
    );
    if (upcoming.length) {
      nextShow = upcoming[0];
      freeMinutes = Math.round(
        (new Date(nextShow.startsAt).getTime() - now.getTime()) / 60000,
      );
    }
  }

  // Active drops (not expired, not sold out)
  const { data: drops } = await sb
    .from("drops")
    .select("*, partners(name, zone)")
    .gte("ends_at", new Date().toISOString())
    .order("starts_at", { ascending: false });

  // Exclude drops the fan already claimed
  const { data: myCodes } = await sb
    .from("codes")
    .select("drop_id")
    .eq("fan_id", userId)
    .not("drop_id", "is", null);
  const claimedDropIds = new Set((myCodes ?? []).map((c) => c.drop_id));

  const activeDrops: Drop[] = (drops ?? [])
    .filter((d) => !claimedDropIds.has((d as Record<string, unknown>).id as string))
    .map((d) => {
      const p = (d as Record<string, unknown> & { partners: { name: string; zone: string } }).partners;
      return mapDrop(d as Record<string, unknown>, p?.name ?? "", p?.zone ?? "");
    });

  // Challenges
  const { data: challenges } = await sb
    .from("challenges")
    .select("*, partners(name, zone)");

  const allChallenges: Challenge[] = (challenges ?? []).map((c) => {
    const p = (c as Record<string, unknown> & { partners: { name: string; zone: string } }).partners;
    return mapChallenge(c as Record<string, unknown>, p?.name ?? "", p?.zone ?? "");
  });

  // Active quest
  let activeQuest: Quest | null = null;
  const { data: quests } = await sb
    .from("quests")
    .select("*")
    .eq("fan_id", userId)
    .eq("status", "active")
    .limit(1);

  if (quests?.length) {
    const q = quests[0];
    const { data: stops } = await sb
      .from("quest_stops")
      .select("id, quest_id, stop_order, zone, question, options, answered_at, fan_answer")
      .eq("quest_id", q.id)
      .order("stop_order");

    activeQuest = {
      id: q.id,
      fanId: q.fan_id,
      status: q.status,
      createdAt: q.created_at,
      expiresAt: q.expires_at,
      points: q.points,
      stops: (stops ?? []).map((s): QuestStop => ({
        id: s.id,
        questId: s.quest_id,
        stopOrder: s.stop_order,
        zone: s.zone,
        question: s.question,
        options: s.options as string[],
        answeredAt: s.answered_at,
        fanAnswer: s.fan_answer,
        isCorrect: s.answered_at ? s.fan_answer !== null : null,
      })),
    };
  }

  return {
    ok: true,
    data: {
      nextShow,
      freeMinutes,
      challenges: allChallenges,
      activeDrops,
      schedule,
      activeQuest,
      densityMap: null,
    },
  };
}

export async function isEligible(
  dropId: string,
): Promise<ActionResult<boolean>> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: true, data: false };

  const { data: fan } = await sb
    .from("fans")
    .select("*")
    .eq("id", userId)
    .single();
  if (!fan) return { ok: true, data: false };

  const { data: drop } = await sb
    .from("drops")
    .select("*")
    .eq("id", dropId)
    .single();
  if (!drop) return { ok: true, data: false };

  const now = new Date();
  if (new Date(drop.ends_at) <= now) return { ok: true, data: false };
  if (drop.claimed_count >= drop.cap) return { ok: true, data: false };

  const fanTier = tierOf(fan.points);
  if (drop.min_tier === "gold" && fanTier !== "gold")
    return { ok: true, data: false };
  if (drop.min_tier === "silver" && fanTier === "bronze")
    return { ok: true, data: false };

  const fanInterests = Array.isArray(fan.interests) ? (fan.interests as string[]) : [];
  if (drop.target_tag === "food") {
    if (!hasFoodInterest(fanInterests))
      return { ok: true, data: false };
  } else if (drop.target_tag && !fanInterests.includes(drop.target_tag)) {
    return { ok: true, data: false };
  }

  return { ok: true, data: true };
}

export async function claimDrop(
  dropId: string,
): Promise<ActionResult<DropCode, ClaimDropReason>> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("claim_drop", {
    p_drop_id: dropId,
  });

  if (error) return { ok: false, error: "unknown" };
  const r = data as { ok: boolean; data?: Record<string, unknown>; error?: string };
  if (!r.ok) return { ok: false, error: (r.error as ClaimDropReason) ?? "unknown" };

  const c = r.data!;
  // Fetch the drop info for the DropCode shape
  const { data: drop } = await sb
    .from("drops")
    .select("*, partners(name, zone)")
    .eq("id", c.drop_id)
    .single();

  return {
    ok: true,
    data: {
      id: c.id as string,
      code: c.code as string,
      dropId: c.drop_id as string,
      drop: drop
        ? mapDrop(
            drop as Record<string, unknown>,
            (drop as Record<string, unknown> & { partners: { name: string; zone: string } })
              .partners?.name ?? "",
            (drop as Record<string, unknown> & { partners: { name: string; zone: string } })
              .partners?.zone ?? "",
          )
        : ({} as Drop),
      fanId: c.fan_id as string,
      issuedAt: c.issued_at as string,
      expiresAt: c.expires_at as string,
      usedAt: (c.used_at as string) ?? null,
    },
  };
}

export async function giveUpDeal(
  codeId: string,
): Promise<ActionResult<null, GiveUpReason>> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("give_up_deal", {
    p_code_id: codeId,
  });

  if (error) return { ok: false, error: "unknown" };
  const r = data as { ok: boolean; error?: string };
  if (!r.ok) return { ok: false, error: (r.error as GiveUpReason) ?? "unknown" };
  return { ok: true, data: null };
}

export async function redeemChallengeCode(
  code: string,
): Promise<
  ActionResult<
    { points: number; tierChanged: boolean; newTier: TierName },
    RedeemChallengeCodeReason
  >
> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("redeem_challenge_code", {
    p_code_input: code,
  });

  if (error) return { ok: false, error: "unknown" };
  const r = data as {
    ok: boolean;
    data?: { points: number; tierChanged: boolean; newTier: string };
    error?: string;
  };
  if (!r.ok)
    return {
      ok: false,
      error: (r.error as RedeemChallengeCodeReason) ?? "unknown",
    };
  return {
    ok: true,
    data: {
      points: r.data!.points,
      tierChanged: r.data!.tierChanged,
      newTier: r.data!.newTier as TierName,
    },
  };
}

export async function getMyCodes(): Promise<
  ActionResult<{ dropCodes: DropCode[]; challengeCodes: ChallengeCode[] }>
> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  // Drop codes
  const { data: rawDropCodes } = await sb
    .from("codes")
    .select("*, drops(*, partners(name, zone))")
    .eq("fan_id", userId)
    .not("drop_id", "is", null)
    .order("issued_at", { ascending: false });

  const dropCodes: DropCode[] = (rawDropCodes ?? []).map((c) => {
    const d = (c as Record<string, unknown>).drops as Record<string, unknown> & {
      partners: { name: string; zone: string };
    };
    return {
      id: c.id,
      code: c.code,
      dropId: c.drop_id!,
      drop: d ? mapDrop(d as Record<string, unknown>, d.partners?.name ?? "", d.partners?.zone ?? "") : ({} as Drop),
      fanId: c.fan_id!,
      issuedAt: c.issued_at,
      expiresAt: c.expires_at,
      usedAt: c.used_at,
    };
  });

  // Challenge codes
  const { data: rawChallengeCodes } = await sb
    .from("codes")
    .select("*, challenges(*, partners(name, zone))")
    .eq("fan_id", userId)
    .not("challenge_id", "is", null)
    .order("issued_at", { ascending: false });

  const challengeCodes: ChallengeCode[] = (rawChallengeCodes ?? []).map(
    (c) => {
      const ch = (c as Record<string, unknown>).challenges as Record<
        string,
        unknown
      > & {
        partners: { name: string; zone: string };
      };
      return {
        id: c.id,
        code: c.code,
        challengeId: c.challenge_id!,
        challenge: ch
          ? mapChallenge(ch as Record<string, unknown>, ch.partners?.name ?? "", ch.partners?.zone ?? "")
          : ({} as Challenge),
        fanId: c.fan_id,
        issuedAt: c.issued_at,
        expiresAt: c.expires_at,
        usedAt: c.used_at,
      };
    },
  );

  return { ok: true, data: { dropCodes, challengeCodes } };
}

// ─── Partner actions ───

export async function getPartnerDashboard(): Promise<
  ActionResult<PartnerDashboard>
> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  const { data: partner } = await sb
    .from("partners")
    .select("*")
    .eq("auth_user_id", userId)
    .single();

  if (!partner) return { ok: false, error: "unknown" };

  // Partner's drops with redeemed count
  const { data: drops } = await sb
    .from("drops")
    .select("*")
    .eq("partner_id", partner.id)
    .order("starts_at", { ascending: false });

  const dropResults = await Promise.all(
    (drops ?? []).map(async (d) => {
      const { count } = await sb
        .from("codes")
        .select("*", { count: "exact", head: true })
        .eq("drop_id", d.id)
        .not("used_at", "is", null);
      return {
        ...mapDrop(d as Record<string, unknown>, partner.name, partner.zone),
        redeemedCount: count ?? 0,
      };
    }),
  );

  // Challenge completions today
  const { count: challengesDone } = await sb
    .from("codes")
    .select("*", { count: "exact", head: true })
    .eq("partner_id", partner.id)
    .not("challenge_id", "is", null)
    .not("used_at", "is", null);

  // Drops left today (deals only, 3 max per day)
  const today = new Date();
  today.setHours(6, 0, 0, 0);
  const { count: dealsToday } = await sb
    .from("drops")
    .select("*", { count: "exact", head: true })
    .eq("partner_id", partner.id)
    .eq("type", "deal")
    .gte("starts_at", today.toISOString());

  return {
    ok: true,
    data: {
      drops: dropResults,
      challengesDone: challengesDone ?? 0,
      dropsLeftToday: 3 - (dealsToday ?? 0),
    },
  };
}

export async function getAudienceCount(input: {
  targetFreeMin: number;
  targetTag: InterestTag | null;
  minTier: TierName;
}): Promise<ActionResult<number>> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  const { data: partner } = await sb
    .from("partners")
    .select("id")
    .eq("auth_user_id", userId)
    .single();

  if (!partner) return { ok: false, error: "unknown" };

  const { data, error } = await sb.rpc("drop_audience", {
    p_partner_id: partner.id,
    p_free_min: input.targetFreeMin,
    p_tag: input.targetTag,
    p_min_tier: input.minTier,
  });

  if (error) return { ok: false, error: "unknown" };
  return { ok: true, data: data as number };
}

export async function launchDrop(input: {
  title: string;
  cap: number;
  minTier: TierName;
  targetTag: InterestTag | null;
  targetFreeMin: number;
  durationMin: number;
  type: "deal" | "perk";
}): Promise<ActionResult<Drop, LaunchDropReason>> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("launch_drop", {
    p_title: input.title,
    p_cap: input.cap,
    p_min_tier: input.minTier,
    p_tag: input.targetTag,
    p_free_min: input.targetFreeMin,
    p_duration_min: input.durationMin,
    p_type: input.type,
  });

  if (error) return { ok: false, error: "unknown" };
  const r = data as { ok: boolean; data?: Record<string, unknown>; error?: string };
  if (!r.ok) return { ok: false, error: (r.error as LaunchDropReason) ?? "unknown" };

  const d = r.data!;
  const { data: partner } = await sb
    .from("partners")
    .select("name, zone")
    .eq("id", d.partner_id)
    .single();

  return { ok: true, data: mapDrop(d, partner?.name ?? "", partner?.zone ?? "") };
}

export async function issueChallengeCode(
  challengeId: string,
): Promise<ActionResult<ChallengeCode, IssueChallengeCodeReason>> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("issue_challenge_code", {
    p_challenge_id: challengeId,
  });

  if (error) return { ok: false, error: "unknown" };
  const r = data as { ok: boolean; data?: Record<string, unknown>; error?: string };
  if (!r.ok)
    return { ok: false, error: (r.error as IssueChallengeCodeReason) ?? "unknown" };

  const c = r.data!;
  const { data: challenge } = await sb
    .from("challenges")
    .select("*, partners(name, zone)")
    .eq("id", c.challenge_id)
    .single();

  const ch = challenge as Record<string, unknown> & {
    partners: { name: string; zone: string };
  };

  return {
    ok: true,
    data: {
      id: c.id as string,
      code: c.code as string,
      challengeId: c.challenge_id as string,
      challenge: ch
        ? mapChallenge(ch as Record<string, unknown>, ch.partners?.name ?? "", ch.partners?.zone ?? "")
        : ({} as Challenge),
      fanId: (c.fan_id as string) ?? null,
      issuedAt: c.issued_at as string,
      expiresAt: c.expires_at as string,
      usedAt: (c.used_at as string) ?? null,
    },
  };
}

export async function redeemDropCode(
  code: string,
): Promise<
  ActionResult<{ drop: Drop; fanNickname: string }, RedeemDropCodeReason>
> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("redeem_drop_code", {
    p_code_input: code,
  });

  if (error) return { ok: false, error: "unknown" };
  const r = data as {
    ok: boolean;
    data?: { drop: Record<string, unknown>; fanNickname: string };
    error?: string;
  };
  if (!r.ok)
    return { ok: false, error: (r.error as RedeemDropCodeReason) ?? "unknown" };

  const d = r.data!.drop;
  const { data: partner } = await sb
    .from("partners")
    .select("name, zone")
    .eq("id", d.partner_id)
    .single();

  return {
    ok: true,
    data: {
      drop: mapDrop(d, partner?.name ?? "", partner?.zone ?? ""),
      fanNickname: r.data!.fanNickname,
    },
  };
}

// ─── AI actions ───

export async function updateFanLocation(
  lat: number,
  lng: number,
  accuracy: number,
): Promise<ActionResult<null, UpdateLocationReason>> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("update_fan_location", {
    p_lat: lat,
    p_lng: lng,
    p_accuracy: accuracy,
  });

  if (error) return { ok: false, error: "unknown" };
  const r = data as { ok: boolean; error?: string };
  if (!r.ok)
    return { ok: false, error: (r.error as UpdateLocationReason) ?? "unknown" };
  return { ok: true, data: null };
}

export async function answerQuestStop(
  questId: string,
  stopOrder: number,
  answer: number,
): Promise<
  ActionResult<
    {
      correct: boolean;
      questCompleted: boolean;
      points: number;
      tierChanged?: boolean;
      newTier?: TierName;
    },
    AnswerQuestStopReason
  >
> {
  const sb = await createClient();
  const { data, error } = await sb.rpc("answer_quest_stop", {
    p_quest_id: questId,
    p_stop_order: stopOrder,
    p_answer: answer,
  });

  if (error) return { ok: false, error: "unknown" };
  const r = data as {
    ok: boolean;
    data?: {
      correct: boolean;
      questCompleted: boolean;
      points: number;
      tierChanged?: boolean;
      newTier?: string;
    };
    error?: string;
  };
  if (!r.ok)
    return { ok: false, error: (r.error as AnswerQuestStopReason) ?? "unknown" };
  return {
    ok: true,
    data: {
      correct: r.data!.correct,
      questCompleted: r.data!.questCompleted,
      points: r.data!.points,
      tierChanged: r.data!.tierChanged,
      newTier: r.data!.newTier as TierName | undefined,
    },
  };
}

export async function saveAiConfig(
  provider: AiProvider,
  apiKey: string,
): Promise<ActionResult<AiSettings, SaveAiConfigReason>> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  if (!["anthropic", "openai", "google"].includes(provider)) {
    return { ok: false, error: "unsupported_provider" };
  }

  const { error } = await sb.from("ai_configs").upsert(
    {
      user_id: userId,
      provider,
      api_key: apiKey,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) return { ok: false, error: "unknown" };
  return {
    ok: true,
    data: { provider, hasKey: true },
  };
}

export async function getAiConfig(): Promise<ActionResult<AiSettings | null>> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  const { data } = await sb
    .from("ai_configs")
    .select("provider")
    .eq("user_id", userId)
    .single();

  if (!data) return { ok: true, data: null };
  return {
    ok: true,
    data: { provider: data.provider as AiProvider, hasKey: true },
  };
}

export async function deleteAiConfig(): Promise<ActionResult<null>> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  await sb.from("ai_configs").delete().eq("user_id", userId);
  return { ok: true, data: null };
}

export async function runDensityCheck(): Promise<
  ActionResult<
    { densityMap: DensityMap; questsDispatched: number },
    RunDensityCheckReason
  >
> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  // Only partners (venue operators) can trigger density checks
  const { data: partner } = await sb
    .from("partners")
    .select("id")
    .eq("auth_user_id", userId)
    .single();
  if (!partner) return { ok: false, error: "unknown" };

  // Get zone density from DB function
  const { data: densityData, error } = await sb.rpc("get_zone_density");
  if (error) return { ok: false, error: "unknown" };

  const density = densityData as {
    zones: ZoneDensity[];
    threshold: number;
    timestamp: string;
  };

  if (!density.zones.length) return { ok: false, error: "no_data" };

  const densityMap: DensityMap = {
    zones: density.zones,
    threshold: density.threshold,
    timestamp: density.timestamp,
  };

  // Find hotspot zones
  const hotspots = density.zones.filter((z) => z.isHotspot);
  if (!hotspots.length) {
    return { ok: true, data: { densityMap, questsDispatched: 0 } };
  }

  // Find quiet zones (target zones for dispersal)
  const quietZones = density.zones.filter((z) => !z.isHotspot);
  if (!quietZones.length) {
    return { ok: true, data: { densityMap, questsDispatched: 0 } };
  }

  // Get landmarks for the quiet zones
  const { data: landmarks } = await sb
    .from("zone_landmarks")
    .select("*")
    .in(
      "zone",
      quietZones.map((z) => z.zone),
    );

  if (!landmarks?.length) {
    return { ok: true, data: { densityMap, questsDispatched: 0 } };
  }

  // Get fans in hotspot zones who don't have an active quest (wave selection)
  const hotspotZoneNames = hotspots.map((z) => z.zone);
  const { data: hotspotFans } = await sb
    .from("fan_locations")
    .select("fan_id, lat, lng");

  // Filter to fans in hotspot zones + no active quest, limit to 15 per wave
  const { data: activeQuests } = await sb
    .from("quests")
    .select("fan_id")
    .eq("status", "active");
  const activeQuestFanIds = new Set(
    (activeQuests ?? []).map((q) => q.fan_id),
  );

  // Simple nearest-zone check for each fan
  const { data: partners } = await sb.from("partners").select("zone, lat, lng");
  const partnersByZone = new Map<string, { lat: number; lng: number }>();
  for (const p of partners ?? []) {
    if (!partnersByZone.has(p.zone)) {
      partnersByZone.set(p.zone, { lat: p.lat, lng: p.lng });
    }
  }

  const eligibleFans = (hotspotFans ?? []).filter((f) => {
    if (activeQuestFanIds.has(f.fan_id)) return false;
    // Find nearest zone
    let minDist = Infinity;
    let nearestZone = "";
    for (const [zone, pos] of partnersByZone) {
      const dist =
        (pos.lat - f.lat) ** 2 + (pos.lng - f.lng) ** 2;
      if (dist < minDist) {
        minDist = dist;
        nearestZone = zone;
      }
    }
    return hotspotZoneNames.includes(nearestZone);
  });

  const waveFans = eligibleFans.slice(0, 15);

  if (!waveFans.length) {
    return { ok: true, data: { densityMap, questsDispatched: 0 } };
  }

  // Use AI to generate quests
  const model = await resolveModel(sb);
  let questsDispatched = 0;

  if (model) {
    // Pick 3 random quiet zone landmarks for the quest
    const shuffled = landmarks.sort(() => Math.random() - 0.5);
    const targetLandmarks = shuffled.slice(0, 3);

    try {
      const { object: questData } = await generateObject({
        model,
        system: SYSTEM_PROMPTS.questGenerator,
        prompt: `Hotspot zone: ${hotspots[0].zone} (${hotspots[0].fanCount} fans).
Target zones with landmarks:
${targetLandmarks.map((l) => `- ${l.zone}: "${l.landmark_name}" — ${l.landmark_description}`).join("\n")}

Generate a 3-stop quest sending fans from the hotspot to these 3 zones. Each stop has a question about the landmark that can only be answered by being there.`,
        schema: questStopSchema,
      });

      // Dispatch quests to wave fans
      for (const fan of waveFans) {
        const { data: quest, error: qErr } = await sb
          .from("quests")
          .insert({
            fan_id: fan.fan_id,
            expires_at: new Date(
              Date.now() + 45 * 60 * 1000,
            ).toISOString(),
            density_snapshot: density,
          })
          .select()
          .single();

        if (qErr || !quest) continue;

        const stops = questData.stops.map((s, i) => ({
          quest_id: quest.id,
          stop_order: i + 1,
          zone: s.zone,
          question: s.question,
          options: s.options,
          correct_option: s.correctOption,
        }));

        await sb.from("quest_stops").insert(stops);
        questsDispatched++;
      }

      // Log density spike event
      await sb.from("ai_events").insert({
        event_type: "density_spike",
        payload: {
          zone: hotspots[0].zone,
          fan_count: hotspots[0].fanCount,
          quests_dispatched: questsDispatched,
        },
      });
    } catch {
      // AI call failed — still return the density map
    }
  }

  return { ok: true, data: { densityMap, questsDispatched } };
}

export async function getAiAdvisorSuggestion(
  context: string,
): Promise<ActionResult<string>> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  const model = await resolveModel(sb, userId);
  if (!model) return { ok: true, data: "AI not available. Connect an API key in settings." };

  // Get partner context
  const { data: partner } = await sb
    .from("partners")
    .select("*")
    .eq("auth_user_id", userId)
    .single();

  if (!partner) return { ok: false, error: "unknown" };

  // Get partner's recent drops for context
  const { data: recentDrops } = await sb
    .from("drops")
    .select("title, type, cap, claimed_count, starts_at, ends_at")
    .eq("partner_id", partner.id)
    .order("starts_at", { ascending: false })
    .limit(5);

  let density: unknown = null;
  try {
    const r = await sb.rpc("get_zone_density");
    density = r.data;
  } catch { /* density stays null */ }

  try {
    const { text } = await generateText({
      model,
      system: SYSTEM_PROMPTS.partnerAdvisor,
      prompt: `Partner: ${partner.name} (zone: ${partner.zone})
Recent drops: ${JSON.stringify(recentDrops ?? [])}
Current crowd density: ${JSON.stringify(density ?? "unavailable")}
Question: ${context}`,
    });
    return { ok: true, data: text };
  } catch (e) {
    console.error("AI advisor error:", e);
    return { ok: true, data: "AI temporarily unavailable. Try again shortly." };
  }
}

export async function getNarratorLines(
  count: number = 3,
): Promise<ActionResult<NarratorLine[]>> {
  const sb = await createClient();
  const userId = await uid();

  // Get recent AI events for context
  const { data: events } = await sb
    .from("ai_events")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);

  if (!events?.length) return { ok: true, data: [] };

  const model = await resolveModel(sb, userId ?? undefined);
  if (!model) return { ok: true, data: [] };

  try {
    const { text } = await generateText({
      model,
      system: SYSTEM_PROMPTS.narrator,
      prompt: `Generate ${count} narrator lines based on these recent festival events:
${events.map((e) => `[${e.event_type}] ${JSON.stringify(e.payload)}`).join("\n")}

Return each line on its own line, nothing else.`,
    });

    const lines: NarratorLine[] = text
      .split("\n")
      .filter((l) => l.trim())
      .slice(0, count)
      .map((l) => ({
        text: l.trim(),
        timestamp: new Date().toISOString(),
      }));

    return { ok: true, data: lines };
  } catch {
    return { ok: true, data: [] };
  }
}

// ─── Narrator cache (avoid LLM call on every venue poll) ───

let _narratorCache: { lines: NarratorLine[]; ts: number } = { lines: [], ts: 0 };
const NARRATOR_CACHE_MS = 60_000;

async function getCachedNarratorLines(): Promise<NarratorLine[]> {
  if (Date.now() - _narratorCache.ts < NARRATOR_CACHE_MS && _narratorCache.lines.length > 0) {
    return _narratorCache.lines;
  }
  const result = await getNarratorLines(3);
  if (result.ok && result.data.length > 0) {
    _narratorCache = { lines: result.data, ts: Date.now() };
    return result.data;
  }
  return [];
}

// ─── Venue screen (read-only, no auth) ───

export interface VenueData {
  clock: string;
  nextShow: Show | null;
  nextShowMinutes: number | null;
  activeDrops: (Drop & { remaining: number })[];
  fanCount: number;
  recentGold: { nickname: string; perkTitle: string | null }[];
  narratorLines: NarratorLine[];
}

export async function getVenueData(): Promise<ActionResult<VenueData>> {
  const sb = await createClient();

  const now = new Date();
  const clock = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Bucharest",
  });

  // Next upcoming show
  const { data: shows } = await sb
    .from("shows")
    .select("*")
    .gte("starts_at", now.toISOString())
    .order("starts_at")
    .limit(1);

  let nextShow: Show | null = null;
  let nextShowMinutes: number | null = null;
  if (shows?.length) {
    nextShow = mapShow(shows[0]);
    nextShowMinutes = Math.round(
      (new Date(nextShow.startsAt).getTime() - now.getTime()) / 60000,
    );
  }

  // Active drops
  const { data: drops } = await sb
    .from("drops")
    .select("*, partners(name, zone)")
    .gte("ends_at", now.toISOString())
    .order("starts_at", { ascending: false });

  const activeDrops = (drops ?? []).map((d) => {
    const p = (d as Record<string, unknown> & { partners: { name: string; zone: string } }).partners;
    const drop = mapDrop(
      d as Record<string, unknown>,
      p?.name ?? "",
      p?.zone ?? "",
    );
    return { ...drop, remaining: drop.cap - drop.claimedCount };
  });

  // Total onboarded fans (proxy for "fans at the venue")
  const { count: fanCount } = await sb
    .from("fans")
    .select("*", { count: "exact", head: true })
    .eq("is_seeded", false);

  // Recent Gold tier-ups (fans with >= 1000 points, most recent first)
  const { data: goldFans } = await sb
    .from("fans")
    .select("nickname, points")
    .gte("points", 1000)
    .order("points", { ascending: false })
    .limit(3);

  const recentGold: { nickname: string; perkTitle: string | null }[] = [];
  for (const f of goldFans ?? []) {
    // Check if they have an active Gold perk
    const { data: perk } = await sb
      .from("drops")
      .select("title")
      .eq("min_tier", "gold")
      .eq("type", "perk")
      .limit(1)
      .maybeSingle();
    recentGold.push({
      nickname: f.nickname || "Fan",
      perkTitle: perk?.title ?? null,
    });
  }

  // Narrator lines — cached AI call (at most once per 60s), fallback to raw events
  let narratorLines: NarratorLine[] = await getCachedNarratorLines();
  if (!narratorLines.length) {
    const { data: events } = await sb
      .from("ai_events")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(5);
    if (events?.length) {
      narratorLines = events.slice(0, 3).map((e) => ({
        text: `${e.event_type === "density_spike" ? "Crowd surge" : "Event"}: ${(e.payload as Record<string, unknown>)?.zone ?? "venue"} — ${(e.payload as Record<string, unknown>)?.quests_dispatched ?? 0} quests dispatched`,
        timestamp: e.created_at,
      }));
    }
  }

  return {
    ok: true,
    data: {
      clock,
      nextShow,
      nextShowMinutes,
      activeDrops,
      fanCount: fanCount ?? 0,
      recentGold,
      narratorLines,
    },
  };
}

export async function composeDropTitle(
  description: string,
): Promise<ActionResult<string>> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  const { data: partner } = await sb
    .from("partners")
    .select("id")
    .eq("auth_user_id", userId)
    .single();
  if (!partner) return { ok: false, error: "unknown" };

  const input = description.slice(0, 200);
  const model = await resolveModel(sb, userId);
  if (!model) return { ok: true, data: input.slice(0, 40) };

  try {
    const { text } = await generateText({
      model,
      system: SYSTEM_PROMPTS.dropComposer,
      prompt: input,
    });
    return { ok: true, data: text.trim().slice(0, 40) };
  } catch {
    return { ok: true, data: input.slice(0, 40) };
  }
}

export async function getAiCompanionSuggestion(): Promise<ActionResult<string>> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  const model = await resolveModel(sb, userId);
  if (!model) return { ok: true, data: "Connect an AI key in Settings → AI to unlock your personal companion." };

  const { data: fan } = await sb
    .from("fans")
    .select("nickname, interests, points, tier")
    .eq("id", userId)
    .single();

  if (!fan) return { ok: true, data: "Sign in to get personalized suggestions!" };

  const { data: drops } = await sb
    .from("drops")
    .select("title, type, cap, claimed_count, starts_at, ends_at")
    .gte("ends_at", new Date().toISOString())
    .order("ends_at", { ascending: true })
    .limit(5);

  const { data: challenges } = await sb
    .from("challenges")
    .select("title, duration_min, points")
    .limit(5);

  const { data: shows } = await sb
    .from("shows")
    .select("artist_name, stage, starts_at")
    .gte("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: true })
    .limit(3);

  const interests = Array.isArray(fan.interests) ? (fan.interests as string[]).join(", ") : "general";
  const foodPrefs = Array.isArray(fan.interests) ? fanFoodTags(fan.interests as string[]) : [];

  const { data: foodPartners } = foodPrefs.length > 0
    ? await sb.from("partners").select("name, food_tags").overlaps("food_tags", foodPrefs)
    : { data: [] as { name: string; food_tags: string[] }[] };
  const matchedVendors = (foodPartners ?? []).map((p) => `${p.name} (${(p.food_tags ?? []).join(", ")})`).join("; ");

  try {
    const { text } = await generateText({
      model,
      system: SYSTEM_PROMPTS.fanCompanion,
      prompt: `Fan: ${fan.nickname ?? "Fan"} (${fan.tier} tier, ${fan.points} pts, interests: ${interests})${foodPrefs.length > 0 ? `\nFood preferences: ${foodPrefs.join(", ")}` : ""}${matchedVendors ? `\nMatching food vendors: ${matchedVendors}` : ""}
Active deals: ${JSON.stringify(drops ?? [])}
Available challenges: ${JSON.stringify(challenges ?? [])}
Upcoming shows: ${JSON.stringify(shows ?? [])}
Current time: ${new Date().toLocaleTimeString("en-GB", { timeZone: "Europe/Bucharest", hour: "2-digit", minute: "2-digit" })}`,
    });
    return { ok: true, data: text.trim() };
  } catch (e) {
    console.error("AI companion error:", e);
    return { ok: true, data: "Hmm, I couldn't think of anything right now. Try again in a moment!" };
  }
}

export async function getMatchedPartners(): Promise<ActionResult<MatchedPartner[]>> {
  const sb = await createClient();
  const userId = await uid();
  if (!userId) return { ok: false, error: "unknown" };

  const { data: fan } = await sb
    .from("fans")
    .select("interests")
    .eq("id", userId)
    .single();
  if (!fan) return { ok: true, data: [] };

  const fanInts = Array.isArray(fan.interests) ? (fan.interests as string[]) : [];
  const foodTags = fanFoodTags(fanInts);
  if (foodTags.length === 0) return { ok: true, data: [] };

  const { data: partners } = await sb
    .from("partners")
    .select("id, name, zone, food_tags")
    .overlaps("food_tags", foodTags);

  return {
    ok: true,
    data: (partners ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      zone: p.zone,
      foodTags: (p.food_tags ?? []) as FoodSubcategory[],
    })),
  };
}
