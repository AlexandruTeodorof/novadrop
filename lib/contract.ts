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

export type UpdateLocationReason = "permission_denied" | "unknown";
export type AnswerQuestStopReason =
  | "not_found"
  | "already_answered"
  | "expired"
  | "wrong_quest"
  | "unknown";
export type SaveAiConfigReason =
  | "invalid_key"
  | "unsupported_provider"
  | "unknown";
export type RunDensityCheckReason = "no_data" | "unknown";

// --- Shared data shapes ---

export type ChallengeSize = "big" | "small";
export type QuestStatus = "active" | "completed" | "expired";
export type AiProvider = "anthropic" | "openai" | "google";

export type InterestTag = "music" | "food" | "family" | "friends";

export type FoodSubcategory = "pizza" | "burgers" | "traditional" | "vegan" | "street-food" | "sweets" | "drinks";

export const FOOD_SUBCATEGORIES: { tag: FoodSubcategory; label: string }[] = [
  { tag: "pizza", label: "Pizza" },
  { tag: "burgers", label: "Burgers" },
  { tag: "traditional", label: "Traditional" },
  { tag: "vegan", label: "Vegan" },
  { tag: "street-food", label: "Street Food" },
  { tag: "sweets", label: "Sweets" },
  { tag: "drinks", label: "Drinks" },
];

export function fanFoodTags(interests: string[]): FoodSubcategory[] {
  return interests
    .filter((t) => t.startsWith("food:"))
    .map((t) => t.slice(5) as FoodSubcategory);
}

export function hasFoodInterest(interests: string[]): boolean {
  return interests.some((t) => t.startsWith("food:") || t === "food");
}

export interface MatchedPartner {
  id: string;
  name: string;
  zone: string;
  foodTags: FoodSubcategory[];
}

export interface FanProfile {
  id: string;
  nickname: string;
  interests: string[];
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
  zone: string;
  title: string;
  description: string;
  tags: InterestTag[];
  durationMin: number;
  points: number;
  size: ChallengeSize;
  maxParticipants: number | null;
  spectatorCount: number;
}

export interface Drop {
  id: string;
  partnerId: string;
  partnerName: string;
  zone: string;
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
  activeQuest: Quest | null;
  densityMap: DensityMap | null;
}

export interface Quest {
  id: string;
  fanId: string;
  status: QuestStatus;
  createdAt: string;
  expiresAt: string;
  points: number;
  stops: QuestStop[];
}

// Client-safe: correctOption is never sent to the fan
export interface QuestStop {
  id: string;
  questId: string;
  stopOrder: number;
  zone: string;
  question: string;
  options: string[];
  answeredAt: string | null;
  fanAnswer: number | null;
  isCorrect: boolean | null; // set after answering, server compares against stored correctOption
}

// Server-only: includes correctOption for grading
export interface QuestStopFull extends QuestStop {
  correctOption: number;
}

export interface AiSettings {
  provider: AiProvider;
  hasKey: boolean;
}

export interface ZoneDensity {
  zone: string;
  partnerName: string;
  fanCount: number;
  isHotspot: boolean;
}

export interface DensityMap {
  zones: ZoneDensity[];
  threshold: number;
  timestamp: string;
}

export interface NarratorLine {
  text: string;
  timestamp: string;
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
