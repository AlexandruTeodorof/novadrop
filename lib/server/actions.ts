"use server";

import type {
  ActionResult,
  FanProfile,
  FeedData,
  Drop,
  DropCode,
  ChallengeCode,
  PartnerDashboard,
  PartnerProfile,
  ClaimDropReason,
  GiveUpReason,
  RedeemChallengeCodeReason,
  RedeemDropCodeReason,
  LaunchDropReason,
  IssueChallengeCodeReason,
  InterestTag,
  TierName,
} from "@/lib/contract";

// ─── Fan actions ───

export async function getMyProfile(): Promise<
  ActionResult<FanProfile | PartnerProfile>
> {
  return {
    ok: true,
    data: {
      id: "mock-fan-id",
      nickname: "Fan #1",
      interests: ["music", "food"],
      points: 0,
      tier: "bronze",
      pickedShowIds: [],
      isPartner: false,
      challengesDone: 0,
      dealsClaimed: 0,
      isSeeded: false,
    },
  };
}

export async function saveOnboarding(input: {
  nickname: string;
  interests: InterestTag[];
  showIds: string[];
}): Promise<ActionResult<FanProfile>> {
  return {
    ok: true,
    data: {
      id: "mock-fan-id",
      nickname: input.nickname || "Fan #1",
      interests: input.interests,
      points: 0,
      tier: "bronze",
      pickedShowIds: input.showIds,
      isPartner: false,
      challengesDone: 0,
      dealsClaimed: 0,
      isSeeded: false,
    },
  };
}

export async function getFeed(): Promise<ActionResult<FeedData>> {
  return {
    ok: true,
    data: {
      nextShow: null,
      freeMinutes: null,
      challenges: [],
      activeDrops: [],
      schedule: [],
    },
  };
}

export async function isEligible(
  dropId: string
): Promise<ActionResult<boolean>> {
  return { ok: true, data: false };
}

export async function claimDrop(
  dropId: string
): Promise<ActionResult<DropCode, ClaimDropReason>> {
  return { ok: false, error: "ended" };
}

export async function giveUpDeal(
  codeId: string
): Promise<ActionResult<null, GiveUpReason>> {
  return { ok: false, error: "not_found" };
}

export async function redeemChallengeCode(
  code: string
): Promise<
  ActionResult<
    { points: number; tierChanged: boolean; newTier: TierName },
    RedeemChallengeCodeReason
  >
> {
  return { ok: false, error: "invalid" };
}

export async function getMyCodes(): Promise<
  ActionResult<{ dropCodes: DropCode[]; challengeCodes: ChallengeCode[] }>
> {
  return { ok: true, data: { dropCodes: [], challengeCodes: [] } };
}

// ─── Partner actions ───

export async function getPartnerDashboard(): Promise<
  ActionResult<PartnerDashboard>
> {
  return {
    ok: true,
    data: {
      drops: [],
      challengesDone: 0,
      dropsLeftToday: 3,
    },
  };
}

export async function getAudienceCount(input: {
  targetFreeMin: number;
  targetTag: InterestTag | null;
  minTier: TierName;
}): Promise<ActionResult<number>> {
  return { ok: true, data: 0 };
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
  return { ok: false, error: "invalid_fields" };
}

export async function issueChallengeCode(
  challengeId: string
): Promise<ActionResult<ChallengeCode, IssueChallengeCodeReason>> {
  return { ok: false, error: "not_yours" };
}

export async function redeemDropCode(
  code: string
): Promise<
  ActionResult<{ drop: Drop; fanNickname: string }, RedeemDropCodeReason>
> {
  return { ok: false, error: "invalid" };
}
