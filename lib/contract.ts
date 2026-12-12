// Novadrop shared types — the only file both lanes import directly.
// No functions here. Screens import lib/server/actions.ts for data.

export type TierName = "bronze" | "silver" | "gold";

export function tierOf(points: number): TierName {
  if (points >= 1000) return "gold";
  if (points >= 400) return "silver";
  return "bronze";
}

export const TIER_THRESHOLDS = { bronze: 0, silver: 400, gold: 1000 } as const;

// --- Reason unions (one source of truth for SQL + TS) ---

export type ClaimDropReason =
  | "not_eligible"
  | "already_claimed"
  | "has_active_deal"
  | "ended"
  | "sold_out"
  | "unknown";

export type GiveUpReason = "not_found" | "unknown";

export type RedeemChallengeCodeReason =
  | "invalid"
  | "expired"
  | "already_used"
  | "too_many_tries"
  | "unknown";

export type RedeemDropCodeReason =
  | "invalid"
  | "expired"
  | "already_used"
  | "not_yours"
  | "too_many_tries"
  | "unknown";

export type LaunchDropReason =
  | "limit_reached"
  | "invalid_fields"
  | "unknown";

export type IssueChallengeCodeReason = "not_yours" | "unknown";

// --- Shared data shapes ---

export type InterestTag = "music" | "food" | "family" | "friends";

export interface FanProfile {
  id: string;
  nickname: string;
  interests: InterestTag[];
  points: number;
  tier: TierName;
  pickedShowIds: string[];
  isPartner: false;
  challengesDone: number;
  dealsClaimed: number;
  isSeeded: boolean;
}

export interface PartnerProfile {
  id: string;
  name: string;
  zone: string;
  isPartner: true;
}

export interface Show {
  id: string;
  artistName: string;
  stage: string;
  startsAt: string; // ISO timestamp
}

export interface FestivalDay {
  date: string; // YYYY-MM-DD
  shows: Show[];
}

export interface Challenge {
  id: string;
  partnerId: string;
  partnerName: string;
  title: string;
  description: string;
  tags: InterestTag[];
  durationMin: number;
  points: number;
}

export interface Drop {
  id: string;
  partnerId: string;
  partnerName: string;
  type: "deal" | "perk";
  title: string;
  cap: number;
  claimedCount: number;
  startsAt: string;
  endsAt: string;
  minTier: TierName;
  targetTag: InterestTag | null;
  targetFreeMin: number | null;
}

export interface DropCode {
  id: string;
  code: string;
  dropId: string;
  drop: Drop;
  fanId: string;
  issuedAt: string;
  expiresAt: string;
  usedAt: string | null;
}

export interface ChallengeCode {
  id: string;
  code: string;
  challengeId: string;
  challenge: Challenge;
  fanId: string | null;
  issuedAt: string;
  expiresAt: string;
  usedAt: string | null;
}

export interface FeedData {
  nextShow: Show | null;
  freeMinutes: number | null;
  challenges: Challenge[];
  activeDrops: Drop[];
  schedule: FestivalDay[];
}

export interface PartnerDashboard {
  drops: (Drop & { redeemedCount: number })[];
  challengesDone: number;
  dropsLeftToday: number;
}

// --- Result wrappers ---

export type ActionResult<T, R extends string = never> =
  | { ok: true; data: T }
  | { ok: false; error: R | "unknown" };
