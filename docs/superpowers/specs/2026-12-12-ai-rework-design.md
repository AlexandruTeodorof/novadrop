# AI Rework & Venue Heatmap — Design Spec

**Date:** 2026-12-12
**Status:** Approved

## Intent

The AI companion on the fan feed currently asks "What should I do?" — now redundant since the "For You" partner cards already serve personalized recommendations. Replace it with an **Experience Recap**: a fun AI-generated narrative about the fan's festival journey. Simplify AI resolution by removing per-user key configuration (use server env vars only). Add a zone-colored heatmap to the 3D venue map. Give partners a link to the venue page.

## Goals

- Fan taps a button, sees a fun 2-3 sentence AI story about their festival experience
- AI works out of the box using the app owner's API key (no user setup)
- Venue 3D map shows crowd density per zone after a density check
- Partners can access the venue page from their dashboard

## Non-goals

- Continuous WebGL heat cloud overlay (too fragile for demo)
- Embedding a mini-map in the partner dashboard
- Smart toilets

## Anti-goals

- Requiring fans to configure their own AI keys
- Generic AI suggestions that duplicate the "For You" cards

## Constraints

- Deadline: 2026-12-13 09:00
- Keep all three providers (OpenAI, Anthropic, Google) as fallbacks
- Schema changes only add (no rename, no drop)
- Use existing `nd-*` design system classes
- Lucide icons only

---

## Approaches

### Experience Recap

**Considered:**
1. Auto-generate on feed load — magical but costs API call every load
2. Tap-to-generate — fan chooses when to see it, one API call per tap
3. Cache and refresh periodically — complex, overkill for demo

**Chosen: (2) Tap-to-generate.** User explicitly asked for tap. Same position as old AI companion, same `nd-card` styling. Button text: "My Festival Story" with a BookOpen icon.

### AI Resolution Simplification

**Considered:**
1. Keep user configs, add env fallback — complexity for no demo value
2. Remove user configs entirely, env-only — clean, simple

**Chosen: (2) Remove user configs.** Delete `/me/ai-settings` page. Strip `resolveModel` to only check env vars in order: `OPENAI_API_KEY` → `ANTHROPIC_API_KEY` → `GOOGLE_GENERATIVE_AI_API_KEY`. Remove `ai_configs` table references from all actions. Remove AI Settings link from profile page.

### Zone Heatmap

**Considered:**
1. WebGL continuous heat overlay on 3D model — 2-3 hours, fragile
2. Tint zone materials by density using existing `setBaseColorFactor` — 20-30 lines, reliable
3. 2D overlay badges on zone pins — less visual impact

**Chosen: (2) Tint zone materials.** After density check, map each zone's fan count to a color gradient: green (sparse) → yellow (moderate) → red (hotspot). Add a small 3-dot legend. AI generates a one-line crowd insight sentence displayed above the zone bars.

### Partner Venue Link

**One sensible way:** Add a "View venue" button (`nd-btn nd-btn-secondary`) linking to `/venue` in the partner dashboard action buttons. Use the `MapPin` icon.

---

## Changes by file

### Remove
- `app/(fan)/me/ai-settings/` — entire directory (page + client component)

### Modify
- `lib/server/ai.ts` — strip `resolveModel` to env-only (no supabase param needed)
- `lib/server/actions.ts` — update all `resolveModel` calls (no userId param), remove `saveAiConfig`/`getAiSettings`/`removeAiConfig` actions, update `getAiCompanionSuggestion` → `getExperienceRecap` with new prompt
- `app/(fan)/feed/feed-client.tsx` — replace AI companion section with Experience Recap button/card
- `app/(fan)/me/profile-client.tsx` — remove AI Settings link
- `app/venue/venue-client.tsx` — add zone coloring after density check, add legend, add AI insight line
- `app/(partner)/p/dashboard-client.tsx` — add venue link button
- `e2e/routes.spec.ts` — remove `/me/ai-settings` route test, update if needed
- `scripts/demo-reset.ts` — remove `ai_configs` from table clear list

### What's left to the builder
- Exact color interpolation formula for zone density (green→yellow→red)
- Exact wording of the experience recap prompt
- Whether to show "No activity yet" for fans with zero completions
