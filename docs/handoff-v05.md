# HACKSTAGE 2026 — Handoff v05: Current State

**Version:** v05.1 | **Updated:** 13 Dec 2026, 01:00 | **Team:** Alex + Lucian
**Status:** Built and deployed. Live at production.
**Previous versions:** v02 (build plan, pre-event), v04 (11 Dec). This document replaces all prior handoffs as the source of truth for what exists now.
**Read with:** `docs/design.md` (approved design doc), `docs/handoff.md` (original v02 build plan and product rules — §3 product rules still apply).

---

## 0. What we built

**Novadrop** is a mobile web app for music festivals. Fans scan a QR code (no install), pick shows, complete challenges, earn points and loyalty tiers, and claim limited-time Live Drops from partners. Partners launch drops on the spot and see results live. The festival owns the fan graph.

**Live at:** `novadrop-alexandruteodorofs-projects.vercel.app`
**Repo:** `github.com/AlexandruTeodorof/novadrop`
**Supabase project:** `zkmvyfrlcgieougfoufh`

---

## 1. Tech stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router, Partial Prerender) |
| Language | TypeScript |
| Database | Supabase (PostgreSQL + Auth + Realtime + RLS) |
| Hosting | Vercel (production on main) |
| AI | AI SDK (`ai` v4) with OpenAI (`gpt-4o-mini`, primary) and Anthropic/Google fallback |
| UI | Tailwind CSS + custom `nd-*` design system + shadcn/ui primitives |
| Icons | Lucide React |
| 3D | `<model-viewer>` web component with Draco-compressed GLB (4.5 MB) |
| QR | `qrcode.react` (generation) + `html5-qrcode` (scanning) |
| Testing | Playwright (49 specs: route tests + full fan flow) |

---

## 2. Routes and screens

### Fan routes (`app/(fan)/`)

| Route | Screen | What it does |
|---|---|---|
| `/` | Landing | Sign-in flow, redirects to `/feed` or `/onboarding` |
| `/onboarding` | Onboarding | Pick interests (music, food with subcategories, family, friends), select shows by day, optional nickname |
| `/feed` | Feed | Countdown to next show, live deals (swipeable), challenges (swipeable), schedule, "My Festival Story" AI recap, matched partners by food taste |
| `/code` | Codes | Challenge code entry (top), claimed drop codes and perks list |
| `/map` | 3D Map | Interactive `model-viewer` venue map with zone hotspots, user location dot, navigation paths |
| `/me` | Profile | Nickname, tier, points, progress bar, challenges done, deals claimed, edit interests & shows |

### Partner routes (`app/(partner)/`)

| Route | Screen | What it does |
|---|---|---|
| `/p` | Dashboard | Live drop cards with countdown, today's stats (drops left, claims, redeemed, challenges done), "My Event Pulse" AI insight, action links |
| `/p/compose` | Drop Composer | Create a live drop: offer text, spots, free-time targeting (15/30/45/60+ min), interest filter, min tier, live audience count, duration picker |
| `/p/codes` | Redeem Code | Enter a fan's drop code to redeem it |

### Other routes

| Route | What it does |
|---|---|
| `/venue` | Partner-only venue dashboard: clock, density bars per zone (green→yellow→red), AI crowd insight, responsive for desktop and mobile |
| `/map` | Fan 3D venue map with `model-viewer` |
| `/auth/login` | Partner email/password sign-in |
| `/demo/ana` | Seeded fan Ana login (requires `DEMO_KEY`) |
| `/demo/density` | Density data endpoint |
| `/design-system` | Visual reference for `nd-*` components |

---

## 3. Architecture

### Folder ownership (from CLAUDE.md)

```
app/(fan)/            Fan screens (/, /feed, /drop/[id], /code, /me)
app/(partner)/        Partner screens (/p, /p/compose, /p/codes)
app/venue/            Partner venue dashboard
app/demo/ana/         Seeded Ana login
components/           Shared UI (shadcn/ui)
e2e/                  Playwright specs
lib/contract.ts       SHARED: types + reason unions + tierOf() + fanFoodTags()
lib/server/actions.ts The ONLY module screens import ('use server')
lib/server/ai.ts      AI provider resolution + system prompts
lib/server/           Supabase server client, db.types.ts
supabase/migrations/  Schema, functions, RLS
scripts/demo-reset.ts Demo cleanup
public/map/           3D venue model (GLB), poster image, hotspots JSON, SVG map
public/brand/         Logo files (PNG, SVG)
```

### Data flow

```
Client component
  → server action (lib/server/actions.ts)
    → Supabase client (user session, never service role)
      → PostgreSQL functions (RLS enforced)
    → AI SDK (for AI features only)
  ← ActionResult<T, R>
```

All server actions return `ActionResult<T, R>`:
- `{ ok: true, data: T }` on success
- `{ ok: false, error: R | "unknown" }` on failure

### AI system

**Provider fallback:** `resolveModel()` checks env vars in order: `OPENAI_API_KEY` → `ANTHROPIC_API_KEY` → `GOOGLE_GENERATIVE_AI_API_KEY`. Returns the first available provider's model, or null.

**Default models:**
- OpenAI: `gpt-4o-mini` (primary, has credits)
- Anthropic: `claude-haiku-3-5-20241022` (fallback)
- Google: `gemini-2.0-flash` (fallback)

**System prompts** (`SYSTEM_PROMPTS` in `lib/server/ai.ts`):

| Key | Used by | Purpose |
|---|---|---|
| `questGenerator` | Quest generation | 3-stop scavenger hunt with observation questions |
| `partnerAdvisor` | `getAiAdvisorSuggestion` (legacy, still in code) | Free-form partner Q&A |
| `partnerPulse` | `getPartnerPulse` (active) | Tap-to-generate actionable partner recommendation |
| `narrator` | `getNarratorLines` | Festival MC one-liners |
| `dropComposer` | `composeDropTitle` | Catchy drop title generation |
| `experienceRecap` | `getExperienceRecap` | Fan "My Festival Story" narrative |

### Database (4 migrations)

1. `core_schema.sql` — All tables: fans, artists, shows, fan_shows, partners, challenges, drops, codes, wrong_tries, quests, quest_stops. All RLS policies. All functions: `claim_drop`, `launch_drop`, `redeem_drop_code`, `redeem_challenge_code`, `issue_challenge_code`, `give_up_deal`, `fan_matches_target`, `free_minutes`, `drop_audience`, `get_zone_density`, `festival_day`.
2. `ai_schema.sql` — AI-related extensions (removed `ai_configs` table in later commits).
3. `grant_fans_insert.sql` — Anonymous fan row creation.
4. `partner_food_tags.sql` — Food subcategory tags on partners.

---

## 4. Server actions (complete list)

### Fan actions

| Action | Input | Returns | Notes |
|---|---|---|---|
| `getMyProfile()` | — | Profile with tier, picks, stats | Computed tier via `tierOf()` |
| `saveOnboarding(input)` | nickname, interests, shows | success | Upserts fan row |
| `getFeed()` | — | FeedData (shows, drops, challenges, schedule, quest, density) | Main fan data |
| `isEligible(dropId)` | drop UUID | boolean | Used for real-time alert filtering |
| `claimDrop(dropId)` | drop UUID | code string | Atomic, enforces all §3.3 rules |
| `giveUpDeal(codeId)` | code UUID | success | Frees the spot |
| `redeemChallengeCode(code)` | 6-char code | points + tier-up info | Rate-limited (5 tries/10 min) |
| `getMyCodes()` | — | Drop codes + challenge codes | Fan's claimed items |
| `updateFanLocation(lat, lng)` | coordinates | success | For density tracking |
| `answerQuestStop(questId, stopId, answer)` | IDs + answer index | correct/incorrect | Scavenger hunt |
| `getExperienceRecap()` | — | AI narrative string | "My Festival Story" |
| `getMatchedPartners()` | — | Partner list by food taste | Food subcategory matching |

### Partner actions

| Action | Input | Returns | Notes |
|---|---|---|---|
| `getPartnerDashboard()` | — | Drops, stats, drops left | Main partner data |
| `getAudienceCount(input)` | targeting params | fan count | Live, for composer |
| `launchDrop(input)` | drop fields | success | Enforces 3/day limit |
| `issueChallengeCode(challengeId)` | challenge UUID | 6-char code | 10-min expiry |
| `redeemDropCode(code)` | 6-char code | drop title | Rate-limited (20 tries/10 min) |
| `getPartnerPulse()` | — | AI insight string | "My Event Pulse" |
| `composeDropTitle(hint)` | short text | catchy title | AI title writer |

### Shared/venue actions

| Action | Input | Returns | Notes |
|---|---|---|---|
| `runDensityCheck()` | — | Zone density data | Calls `get_zone_density` RPC |
| `getCrowdInsight(zones)` | zone array | AI one-liner | Auth-gated, input sanitized |
| `getNarratorLines(count)` | count (default 3) | NarratorLine[] | Festival MC lines |
| `getVenueData()` | — | Venue zones + density | For venue dashboard |

---

## 5. What changed from the original plan (v02)

### Added (not in v02)

| Feature | What it is |
|---|---|
| **3D venue map** | Interactive `model-viewer` with Draco-compressed GLB, zone hotspots, user location dot, navigation paths. Fan route at `/map` |
| **Venue dashboard** | Partner-only `/venue` with real-time density bars (green→yellow→red), AI crowd insight, responsive desktop+mobile |
| **AI Experience Recap** | "My Festival Story" on fan feed — tap to generate a narrative recap of challenges, deals, tier |
| **AI Event Pulse** | "My Event Pulse" on partner dashboard — tap to generate actionable advice based on drop performance and crowd density |
| **AI Drop Composer** | AI-generated catchy titles for drops in the composer |
| **AI Narrator** | Festival MC one-liners for venue/feed |
| **QR codes** | Generation (`qrcode.react`) for challenge codes, scanning (`html5-qrcode`) for code entry |
| **Food subcategories** | Granular food preferences in onboarding: pizza, burgers, traditional, vegan, street food, sweets, drinks |
| **Matched partners** | Feed section showing partners matched to fan's food subcategories |
| **Scavenger quests** | AI-generated 3-stop quests with observation questions per zone |
| **Density tracking** | `updateFanLocation` + `get_zone_density` RPC for real-time crowd density per zone |
| **Design system page** | `/design-system` reference page for `nd-*` components |

### Changed from v02

| Original plan | What actually happened |
|---|---|
| DEC-007: "No AI in P0" | AI shipped: 6 AI features (recap, pulse, composer, narrator, quests, crowd insight) using OpenAI gpt-4o-mini |
| DEC-004: "No map in P0" | 3D venue map shipped with `model-viewer` + Draco GLB |
| DEC-017: "Crowd control is roadmap only" | Crowd density tracking and zone heatmap shipped |
| Venue screen was "P1 only if time" | Venue dashboard built with density bars, responsive, AI insight |
| AI settings page existed | Removed — AI uses env vars only, no user config |
| Partner advisor was free-form Q&A | Replaced with tap-to-generate "My Event Pulse" |
| "What should I do?" AI companion | Replaced with "My Festival Story" experience recap |

### Product rules still in effect

All product rules from `docs/handoff.md` §3 remain in force:
- Tiers: Bronze 0-399, Silver 400-999, Gold 1000+
- 3 drops per partner per day
- Free-time targeting (15/30/45/60+ min)
- One unused deal at a time
- Challenge codes expire in 10 min
- 6-char codes from safe alphabet, displayed as XXX-XXX
- Rate limiting on code entry (5 fan / 20 partner per 10 min)
- Anonymous fan auth, partner email/password auth
- All times in `Europe/Bucharest`
- Demo footer on every screen

---

## 6. Environment variables

### Required on Vercel (production)

| Key | Target | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | all | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | all | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | all | Service role (server-only: demo reset, Ana login) |
| `DEMO_KEY` | all | Protects `/demo/ana` route |
| `OPENAI_API_KEY` | production | AI features (gpt-4o-mini). Has credits as of 12 Dec. |
| `ANTHROPIC_API_KEY` | production | AI fallback (no credits currently) |

### Local (`.env.local`)

Same keys. `OPENAI_API_KEY` must have credits for AI to work locally.

---

## 7. Testing

### Playwright (49 specs)

- `e2e/routes.spec.ts` — No 5xx on any route (fan routes, partner routes, auth, venue, map, demo)
- `e2e/full-flow.spec.ts` — Full fan flow: onboarding → feed → profile → schedule navigation

### Running tests

```bash
cd app
npx playwright test          # all tests
npx playwright test --ui     # interactive mode
```

### Manual testing

Push to Vercel, test on real phone. Fan-facing flows are the priority.

---

## 8. Deployment

### Production deploy

```bash
# From Claude Code:
# Push to main, then trigger via Vercel MCP:
mcp__plugin_vercel_vercel__create_deployment with forceNew: "1"

# Or from CLI:
vercel --prod
```

Production deploys from `main` automatically via GitHub integration. Force a fresh build with `forceNew: "1"` when env vars change.

### Demo reset

```bash
npx tsx scripts/demo-reset.ts
```

Clears fan data, resets Ana to 940 points, removes launched drops (restores daily limits), keeps partners and challenges.

---

## 9. Known issues and next steps

### Known issues

| Issue | Severity | Notes |
|---|---|---|
| Anthropic API has no credits | Low | Fallback only; OpenAI is primary and funded |
| `getAiAdvisorSuggestion` still in code | Low | Legacy function, no UI references it. Can be removed |
| `OPENAI_API_KEY` on Vercel is production-only | Low | Preview/development don't have it; AI fails on preview deploys |

### HACKSTAGE compliance fixes applied (v05.1)

Ran a full rules compliance audit against Art. 5.2, 5.5, 9.1, 9.2 and the submission checklist in §11. Five fixes committed in `288a8aa`:

| Fix | Rule | What changed |
|---|---|---|
| README AI disclosure updated | Art. 9.2 / submission | Removed stale BYOK mention, updated Partner Advisor → Event Pulse, added Experience Recap, added missing libraries (qrcode.react, html5-qrcode, model-viewer, playwright) |
| Real brand name removed | Art. 9.1 | Replaced "NOVABEACH" with generic text in `map-client.tsx` zone info |
| NOVABEACH/ folder removed from git | Repo hygiene | 67 MB of research/design assets untracked, added to `.gitignore`. Files remain on disk |
| Demo footer added to /map | CLAUDE.md working rule | "Demo — fictional partners and artists" now on every screen including the 3D map |
| AI keys added to .env.example | Submission | `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GOOGLE_GENERATIVE_AI_API_KEY` documented |

**Verified clean:**
- No real venue/brand names in app code
- No secrets in client code or git history
- Demo footer on all fan, partner, auth, and map screens
- AI-generated text labeled in UI ("YOUR STORY", "AI INSIGHT", "AI-SUGGESTED")
- Service role key used only in demo routes
- All `.env` files gitignored

### Post-hackathon cleanup (from memory)

- Remove demo credentials from code
- Fix 3 security findings from judging review
- Consider removing legacy AI advisor function

### Potential next features

- Push notifications (OneSignal or Web Push)
- PWA manifest for home screen install
- Real venue integration API
- Partner analytics dashboard
- Multi-venue support

---

## 10. AI disclosure (for submission)

All code was written during the event with Claude Code (Anthropic) as an AI coding assistant. The plan, wireframes, logo design and brand kit were prepared before the event with AI help; the logo files were redrawn during it. The product uses AI features: experience recaps, partner insights, drop title generation, crowd intelligence narration, and scavenger quest generation, all powered by OpenAI gpt-4o-mini through the Vercel AI SDK. AI-generated text is labeled in the UI.

---

**END OF HANDOFF v05**
