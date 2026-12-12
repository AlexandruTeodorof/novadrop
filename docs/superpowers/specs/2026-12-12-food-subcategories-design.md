# Food Subcategories — Design

## Intent

Let fans pick specific food preferences during onboarding so the AI companion and deal targeting make food-relevant recommendations. Below the AI suggestion box, show partner cards matching the fan's food preferences.

## Why

The current flat "food" tag tells us nothing about what kind of food a fan wants. Partners serve specific food types. Connecting the two makes recommendations meaningful and gives fans a reason to explore vendors they'd actually like.

## Goals

- Fan picks food subcategories during onboarding (pizza, burgers, traditional, vegan, street-food, sweets, drinks)
- Partners are tagged with food subcategories
- AI companion prompt includes specific food preferences
- Feed shows matched partner cards below the AI suggestion box

## Non-goals

- Subcategories for music/family/friends (only food for now)
- No new tables — reuse existing columns and add one to partners

## Anti-goals

- Don't make onboarding slower — the submenu must feel instant
- Don't break existing interest-based drop targeting

## Constraints

- Hackathon demo deadline: 13 Dec 09:00
- Schema changes only add (no rename, no drop)
- `lib/contract.ts` is shared — changes affect both lanes

## Approaches

### A: Namespaced tags in existing array (chosen)
Store subcategories as `"food:pizza"`, `"food:vegan"`, etc. in the existing `fans.interests` column. Any `food:*` entry implies "food" parent interest. Partners get a `food_tags text[]` column.
- Minimal schema change
- AI gets richer data for free
- Drop targeting matches on `food:*` prefix

### B: Separate food_preferences column
Two columns to read everywhere interests matter. More work, same result.

### C: Normalized category table
Overkill for one expandable category at a hackathon.

## What changes

### contract.ts (SHARED)
- Add `FoodSubcategory` type: `"pizza" | "burgers" | "traditional" | "vegan" | "street-food" | "sweets" | "drinks"`
- Add `FOOD_SUBCATEGORIES` constant array with label + icon for each
- `InterestTag` stays as-is for top-level; subcategories stored as `"food:${sub}"`

### onboarding-form.tsx
- Food chip becomes expandable: tap → submenu slides open with subcategory chips
- Picking any subcategory auto-selects "food" parent
- Deselecting all subcategories removes "food" from interests
- Other interests (music, family, friends) stay as simple toggles

### saveOnboarding in actions.ts
- Already accepts string[] — will now store `"food:pizza"` etc.
- Validation: accept `food:*` strings alongside top-level tags

### partners table (migration)
- New `food_tags text[]` column, default `'{}'`

### demo-reset.ts
- Seed partners with food tags:
  - Forno Artisan Pizza → pizza
  - Beatbox Smoothies → drinks
  - Main Stage Bar → drinks
  - Others as appropriate

### AI companion (actions.ts ~line 1334)
- Pass food subcategories in prompt so recommendations reference specific food types
- Include partner food_tags so AI can match fan prefs to vendors

### Feed (feed-client.tsx)
- Below the AI suggestion card, show a horizontal scroll of partner cards
- Filtered to partners whose food_tags overlap with the fan's food:* interests
- Each card: partner name, food type badge, zone, tap to navigate

### Drop targeting (actions.ts ~line 372)
- Match `food:*` prefix against fan subcategories
- A drop with `target_tag: "food"` still matches any fan with any food subcategory

## Builder decisions (my calls)

- 7 subcategories: enough to feel rich, few enough to pick fast
- Submenu animation: simple height expand, not a new screen
- Partner cards: horizontal scroll consistent with deals/challenges cards
- Food icons: Lucide icons for each subcategory
