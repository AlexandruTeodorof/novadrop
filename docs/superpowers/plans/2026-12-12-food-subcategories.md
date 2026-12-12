# Food Subcategories Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let fans pick specific food preferences (pizza, vegan, etc.) during onboarding, tag partners with food types, enrich the AI companion prompt, and show matched partner cards on the feed.

**Architecture:** Namespaced tags (`food:pizza`, `food:vegan`) stored in the existing `fans.interests text[]` column. Partners get a new `food_tags text[]` column. The feed gains a new server action `getMatchedPartners` that returns food partners matching the fan's subcategory preferences, rendered as cards below the AI suggestion box.

**Tech Stack:** Next.js 16, Supabase (Postgres), TypeScript, Lucide icons, Tailwind CSS

**Design System:** All UI must use existing `nd-*` classes from the design system (`/design-system`). Key reusable elements:
- `nd-chip` / `nd-chip-active` — for food subcategory pills in onboarding (same as interest pills)
- `nd-card` — for matched partner cards on the feed (same as challenge cards)
- `nd-badge` — for food tag pills on partner cards
- `nd-label` — for section headers ("FOR YOU")
- `nd-small` — for secondary text (zone names)
- Lucide icons only. Add new items to the design system page only if nothing existing fits.

**Spec:** `docs/superpowers/specs/2026-12-12-food-subcategories-design.md`

## Global Constraints

- Pinks: `#FF5CA8` (buttons), `#FF85C2` (borders)
- Icons: Lucide only
- All times: `timeZone: 'Europe/Bucharest'`
- Schema changes only add (no rename, no drop)
- `lib/contract.ts` is shared — types + constants only, no functions beyond `tierOf`
- Screens import only `lib/server/actions.ts` for data
- Every screen footer: "Demo — fictional partners and artists"
- `CLAUDE.md` folder ownership applies

## Review Focus

1. A fan with `["food:pizza", "music"]` claims a drop with `target_tag: "food"` — should succeed since `food:*` implies `food`. Covered in Task 3 step 1.
2. A fan with `["music"]` (no food subcategories) sees an empty matched-partners section, not a crash. Covered in Task 5 step 1.
3. Deselecting all food subcategories in onboarding removes all `food:*` entries — `interests` should not contain orphaned `food:*` tags. Covered in Task 4 step 1.
4. The `getAudienceCount` RPC (`drop_audience`) uses `p_tag` which is an `InterestTag` — it queries fans with `interests @> ARRAY[p_tag]`. A drop targeting `"food"` should still count fans who have `"food:pizza"`. This is a DB-level concern; the SQL function uses `@>` containment which won't match `"food"` against `"food:pizza"`. Covered in Task 3 step 3.
5. Demo reset seeds partners with `food_tags` and fans with `food:*` interests — the seeded data must be internally consistent. Covered in Task 6 step 1.

---

### Task 1: Types and constants in contract.ts

**Files:**
- Modify: `lib/contract.ts`

**Interfaces:**
- Produces: `FoodSubcategory` type, `FOOD_SUBCATEGORIES` constant array, `MatchedPartner` interface

- [ ] **Step 1: Add `FoodSubcategory` type and `FOOD_SUBCATEGORIES` constant**

```ts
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
```

- [ ] **Step 2: Add `MatchedPartner` interface**

```ts
export interface MatchedPartner {
  id: string;
  name: string;
  zone: string;
  foodTags: FoodSubcategory[];
}
```

- [ ] **Step 3: Add helper `fanFoodTags(interests: string[]): FoodSubcategory[]`**

Extracts food subcategories from a namespaced interests array. Filter entries starting with `"food:"`, strip the prefix, return as `FoodSubcategory[]`.

```ts
export function fanFoodTags(interests: string[]): FoodSubcategory[] {
  return interests
    .filter((t) => t.startsWith("food:"))
    .map((t) => t.slice(5) as FoodSubcategory);
}
```

- [ ] **Step 4: Add helper `hasFoodInterest(interests: string[]): boolean`**

Returns true if any entry starts with `"food:"`.

- [ ] **Step 5: Verify build**

Run: `cd /home/alexjrk/Desktop/nibiru/app && npx next build`
Expected: clean build, no type errors

- [ ] **Step 6: Commit**

```bash
git add lib/contract.ts
git commit -m "feat: add food subcategory types and helpers"
```

---

### Task 2: Database migration — add food_tags to partners

**Files:**
- Create: SQL migration via Supabase dashboard or CLI (the migrations dir is remote-only)
- Modify: `lib/server/db.types.ts` (regenerate)

**Interfaces:**
- Produces: `partners.food_tags text[]` column with default `'{}'`

- [ ] **Step 1: Run migration SQL against Supabase**

```sql
ALTER TABLE public.partners
  ADD COLUMN IF NOT EXISTS food_tags text[] NOT NULL DEFAULT '{}';
```

Execute via Supabase SQL editor (dashboard) since the local migrations dir is not present.

- [ ] **Step 2: Regenerate types**

Run: `npx supabase gen types typescript --project-id <project-id> > lib/server/db.types.ts`

Verify `partners.Row` now has `food_tags: string[]`.

- [ ] **Step 3: Verify build**

Run: `npx next build`
Expected: clean build

- [ ] **Step 4: Commit**

```bash
git add lib/server/db.types.ts
git commit -m "feat: add food_tags column to partners table"
```

---

### Task 3: Update actions.ts — saveOnboarding, drop targeting, matched partners, AI prompt

**Files:**
- Modify: `lib/server/actions.ts`

**Interfaces:**
- Consumes: `FoodSubcategory`, `MatchedPartner`, `fanFoodTags`, `hasFoodInterest` from `contract.ts`
- Produces: `getMatchedPartners(): Promise<ActionResult<MatchedPartner[]>>`

- [ ] **Step 1: Update `saveOnboarding` to accept `string[]` instead of `InterestTag[]`**

Change the `interests` parameter type from `InterestTag[]` to `string[]` at line 173. The column is `text[]` and already stores arbitrary strings. Add validation: each entry must be a valid `InterestTag` or match `food:${FoodSubcategory}`.

- [ ] **Step 2: Update drop targeting at line 372**

The current check `!fan.interests.includes(drop.target_tag)` fails for a fan with `["food:pizza"]` when the drop has `target_tag: "food"`. Replace with:

```ts
if (drop.target_tag === "food") {
  if (!hasFoodInterest(fan.interests as string[])) return { ok: true, data: false };
} else if (drop.target_tag && !fan.interests.includes(drop.target_tag)) {
  return { ok: true, data: false };
}
```

- [ ] **Step 3: Update `getAudienceCount` around line 617**

The `drop_audience` SQL function uses `@>` containment. For `target_tag: "food"`, we need to count fans who have any `food:*` interest. The simplest fix: when `target_tag` is `"food"`, pass `null` as `p_tag` and add a client-side note that the count is approximate, OR create a small wrapper. For hackathon speed: pass `null` when tag is `"food"` (counts all fans regardless of food interest — slightly over-counts but acceptable for a demo audience estimate).

- [ ] **Step 4: Add `getMatchedPartners` action**

New exported async function. Query `partners` table for rows where `food_tags` overlaps with the fan's food subcategories using Postgres `&&` (overlap) operator. Return `MatchedPartner[]`.

```ts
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

  const foodTags = fanFoodTags(fan.interests as string[]);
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
```

- [ ] **Step 5: Enrich AI companion prompt at line 1334**

After fetching the fan, extract food subcategories with `fanFoodTags`. Include them in the prompt:

```
Fan: Ana (silver tier, 850 pts, interests: music, food:pizza, food:vegan)
Food preferences: pizza, vegan
```

Also fetch matched partners and include them:

```
Matching food vendors: Forno Artisan Pizza (pizza), Beatbox Smoothies (drinks)
```

- [ ] **Step 6: Update imports at top of actions.ts**

Add `FoodSubcategory`, `MatchedPartner`, `fanFoodTags`, `hasFoodInterest` to the import from `@/lib/contract`.

- [ ] **Step 7: Verify build**

Run: `npx next build`
Expected: clean build

- [ ] **Step 8: Commit**

```bash
git add lib/server/actions.ts
git commit -m "feat: food subcategories in onboarding, targeting, AI prompt, matched partners action"
```

---

### Task 4: Onboarding form — expandable food submenu

**Files:**
- Modify: `app/(fan)/onboarding-form.tsx`

**Interfaces:**
- Consumes: `FOOD_SUBCATEGORIES`, `FoodSubcategory` from `contract.ts`
- Consumes: `saveOnboarding` (now accepts `string[]` interests)

- [ ] **Step 1: Import `FOOD_SUBCATEGORIES` and add food expansion state**

Add `import { FOOD_SUBCATEGORIES } from "@/lib/contract"`. Add state: `const [foodOpen, setFoodOpen] = useState(false)`.

- [ ] **Step 2: Track food subcategories in the interests array**

Modify `toggleInterest` for the "food" tag: instead of toggling `"food"`, toggle `foodOpen`. When a subcategory chip is tapped, toggle `"food:<tag>"` in the interests array. If all `food:*` entries are removed, close the submenu.

```ts
function toggleFoodSub(sub: FoodSubcategory) {
  setInterests((prev) => {
    const key = `food:${sub}`;
    return prev.includes(key)
      ? prev.filter((t) => t !== key)
      : [...prev, key];
  });
}
```

- [ ] **Step 3: Replace the food chip with an expandable section**

The "Food" button in the interest pills section: on tap, toggles `foodOpen`. Show active state (`nd-chip-active`) if any `food:*` entry exists in interests. When `foodOpen` is true, render a row of subcategory chips below using `FOOD_SUBCATEGORIES`. Each subcategory chip uses the existing `nd-chip` / `nd-chip-active` classes — same design system component as the parent interest chips. Use `Utensils` icon on the Food parent chip, `ChevronDown`/`ChevronUp` to indicate expandable. Animate height with `overflow-hidden transition-all duration-200`.

- [ ] **Step 4: Verify the submit sends `food:*` tags**

The `handleSubmit` already passes `interests` to `saveOnboarding`. Verify the array contains strings like `"food:pizza"` alongside `"music"` etc.

- [ ] **Step 5: Verify build and test locally**

Run: `npx next build`
Navigate to `/onboarding` in browser, verify:
- Tapping Food opens subcategory chips
- Picking subcategories highlights them
- Deselecting all closes the submenu
- Other interest chips (music, family, friends) still toggle normally

- [ ] **Step 6: Commit**

```bash
git add app/\(fan\)/onboarding-form.tsx
git commit -m "feat: expandable food subcategory picker in onboarding"
```

---

### Task 5: Feed — matched partner cards below AI suggestion

**Files:**
- Modify: `app/(fan)/feed/feed-client.tsx`

**Interfaces:**
- Consumes: `getMatchedPartners` from `actions.ts`
- Consumes: `MatchedPartner` from `contract.ts`

- [ ] **Step 1: Add state and fetch for matched partners**

Import `getMatchedPartners` and `MatchedPartner`. Add state: `const [matchedPartners, setMatchedPartners] = useState<MatchedPartner[]>([])`. Fetch on mount alongside the existing feed refresh:

```ts
useEffect(() => {
  getMatchedPartners().then((r) => {
    if (r.ok) setMatchedPartners(r.data);
  });
}, []);
```

- [ ] **Step 2: Render partner cards below the AI suggestion box**

After the AI companion `<div>` (line ~229), when `matchedPartners.length > 0`, render a horizontal scroll row of cards. Each card: partner name (bold), food tag badges (small pills), zone name, and a Link to `/map?zone=<zone>&label=<name>` for navigation. Style consistent with the deals/challenges horizontal scroll: `flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x no-scrollbar`.

Use these design system classes (all existing — no new CSS):
- Section header: `nd-label` with Lucide `Utensils` icon (matches LIVE DEALS / CHALLENGES pattern)
- Card container: `nd-card p-3` — same as challenge cards
- Partner name: `text-sm font-bold text-white` — same as challenge title
- Food tag pills: `nd-badge` with `bg-nd-nova/10 text-nd-nova border border-nd-nova/20` — existing badge pattern
- Zone text: `nd-small text-xs` — existing small text
- Horizontal scroll: `flex gap-3 overflow-x-auto pb-2 -mx-4 px-4 snap-x no-scrollbar` — same as deals/challenges
- Card link: points to `/map?zone=<zone>&label=<name>` for navigation
- Card width: `w-[180px]` shrink-0 snap-start — slightly narrower than deal cards (180 vs 240) since content is lighter

- [ ] **Step 3: Add `Utensils` to the Lucide import**

Add `Utensils` to the existing import from `lucide-react` at line 4.

- [ ] **Step 4: Verify build and test locally**

Run: `npx next build`
Navigate to `/feed` in browser, verify:
- If the logged-in fan has food subcategories, partner cards appear below AI box
- If no food interests, no cards section (no crash, no empty section)
- Cards link to map with correct zone

- [ ] **Step 5: Commit**

```bash
git add app/\(fan\)/feed/feed-client.tsx
git commit -m "feat: matched food partner cards on feed below AI companion"
```

---

### Task 6: Demo reset — seed partners with food_tags and fans with food subcategories

**Files:**
- Modify: `scripts/demo-reset.ts`

**Interfaces:**
- Consumes: `partners.food_tags` column from Task 2

- [ ] **Step 1: Add `foodTags` to `PARTNERS` seed data**

```ts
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
```

- [ ] **Step 2: Include `food_tags` in the partner insert**

At line 171, add `food_tags: p.foodTags` to the insert object:

```ts
.insert({ auth_user_id: uid, name: p.name, zone: p.zone, lat: p.lat, lng: p.lng, food_tags: p.foodTags })
```

- [ ] **Step 3: Update `FANS` seed data with food subcategories**

```ts
const FANS = [
  { nickname: "Ana", points: 850, interests: ["music", "food:pizza", "food:traditional"], is_seeded: true },
  { nickname: "Bogdan", points: 200, interests: ["music", "friends"], is_seeded: true },
  { nickname: "Clara", points: 500, interests: ["food:vegan", "food:sweets", "family"], is_seeded: true },
  { nickname: "Dan", points: 50, interests: ["friends", "music"], is_seeded: true },
  { nickname: "Elena", points: 300, interests: ["music", "food:street-food", "food:drinks"], is_seeded: true },
];
```

- [ ] **Step 4: Verify build**

Run: `npx next build`
Expected: clean build

- [ ] **Step 5: Run demo reset and verify**

Run: `cd /home/alexjrk/Desktop/nibiru/app && npx dotenv run -f .env.local -- npx tsx scripts/demo-reset.ts`
Expected: seed completes with no errors

- [ ] **Step 6: Commit**

```bash
git add scripts/demo-reset.ts
git commit -m "feat: seed partners with food_tags and fans with food subcategories"
```

---

### Task 7: Playwright tests

**Files:**
- Modify: `e2e/routes.spec.ts` or `e2e/full-flow.spec.ts`

**Interfaces:**
- Consumes: all previous tasks

- [ ] **Step 1: Add test for onboarding food subcategory expansion**

In the full-flow spec, add a test that navigates to `/onboarding`, clicks the Food chip, verifies subcategory chips appear (at least "Pizza" and "Vegan" text visible), clicks one, and verifies it shows active state.

- [ ] **Step 2: Add test for feed matched partners section**

Sign in as Ana (who has food subcategories), navigate to `/feed`, verify "FOR YOU" section is present with at least one partner card.

- [ ] **Step 3: Run all Playwright tests**

Run: `npx playwright test`
Expected: all tests pass, including new ones

- [ ] **Step 4: Commit**

```bash
git add e2e/
git commit -m "test: add playwright tests for food subcategories"
```
