# HACKSTAGE 2026 — Handoff v02: Build Plan, Wireframes, Rules

**Version:** v02 | **Written:** 7 Dec 2026 | **Team:** Alex + Lucian
**Status:** Design APPROVED. No project code until 12 Dec 10:00 (rules Art. 5.2).
**Read with:** `docs/design.md` (approved design doc). This file is the "how". The design doc is the "what and why". If they conflict, this file wins on rules and procedure, and the design doc wins on product scope.
**Replaces:** the open items in `HACKSTAGE_2026_Master_Brief_Handoff_v01.md`. v01 stays as history.

---

## 0. One-page summary

**What we're building:** a mobile web app (opened by QR, no install) for a festival venue.
- **Fans** pick the shows they want to see. The app counts down to the next one and fills the wait with challenges at partner locations and live deals.
- **Challenges** earn points. Points build a loyalty tier (Bronze, Silver, Gold).
- **Partners** launch **Live Drops** on the spot (e.g. "10% off, first 30 people, next 45 minutes"). They target fans by **how much free time those fans have before their next show**, and see the audience size before launching.
- Higher tiers get exclusive drops. **Gold** unlocks festival perks such as "Photo with <artist you follow>".

**Pitch angle:** the festival buys it. It owns the fan graph, the tiers and the drop inventory.

**Headline demo moment:** the partner hits Launch, and the judges' phones light up with a drop. They race for limited spots and the counter drops. Then Ana, a seeded fan, crosses into Gold on stage and unlocks a photo with her artist.

**Build:** from 12 Dec 10:00, two laptops in parallel (the event runs non-stop for 24 hours; our own plan stops at 22:00). **Submit:** 13 Dec at 09:00. **Hard deadline 10:00: later projects are not judged (Art. 5.5).** **Pitch:** 4 minutes plus 3 minutes of Q&A.

---

## 1. Decision register (continues from v01)

| ID | Decision | Status |
|---|---|---|
| DEC-001 | TypeScript, Next.js, Supabase, Vercel | APPROVED (v01) |
| DEC-002 | Standalone web app, all logic behind a server API | APPROVED (v01) |
| DEC-003 | Hybrid: partner goals become fan experiences | APPROVED (v01), refined by DEC-009 |
| DEC-004 | Map | **CLOSED: no map in P0.** A schematic map is P1 #4 |
| DEC-005 | Validating physical challenges | **APPROVED:** the partner issues a one-time code (6 characters, expires in 10 min), and the fan enters it |
| DEC-006 | Business rules | **APPROVED:** see §4 |
| DEC-007 | AI provider | **CLOSED for P0: no AI in P0** (rules: AI is optional). If P1 AI suggestions ship, they go through Vercel AI Gateway, are labeled in the UI and disclosed |
| DEC-008 | Integration with a real venue app | OPEN. Roadmap slide only. Fictional data in the demo |
| DEC-009 | The product is one loop: challenges → points → tiers → early drops → redemption, plus a Gold festival perk | APPROVED 7 Dec |
| DEC-010 | Live Drop is a core partner tool, not just a quest reward | APPROVED 7 Dec |
| DEC-011 | Fans pick shows from the schedule, and the countdown is computed. Picking a show = following that artist | APPROVED 7 Dec |
| DEC-012 | Gold is earned over a season. The demo uses the seeded fan Ana (940/1000) | APPROVED 7 Dec |
| DEC-013 | Fans and partners are equal in the product. The festival is the buyer in the pitch | APPROVED 7 Dec |
| DEC-014 | Partners target drops by "minutes free before the next show" and see a live audience count | APPROVED 7 Dec |
| DEC-015 | Approach A: 4 building blocks (drop, code, points, schedule). Venue projector screen is P1 #1 | APPROVED 7 Dec |
| DEC-016 | Two laptops, split by layer (Alex: data and server; Lucian: screens). One laptop is the fallback | APPROVED 7 Dec |
| DEC-017 | Crowd control is roadmap only | APPROVED 7 Dec |
| DEC-018 | Push notifications (OneSignal or Web Push) are roadmap only. A PWA manifest without push is P1 #2, after the venue screen (eng review R9) | APPROVED 8 Dec |

---

## 2. Before the event: what we may and may not do

Rules Art. 5.2: we may bring "the idea, sketches and preliminary research", "but not an already built product". Code written beforehand for the project may not be used.

| Allowed before 12 Dec | Not allowed before 12 Dec |
|---|---|
| This plan, the design doc, wireframes (sketches) | Creating the project repo or any project code |
| Seed content as **plain text lists** (names, challenge texts, schedule) | SQL migrations, a seed script, components |
| Pitch script and slides | A pre-configured Next.js project |
| Installing tools: Node, Git, VS Code, Claude Code, Vercel CLI, Supabase CLI | Creating the Supabase tables |
| Creating **empty** accounts: GitHub, Vercel, Supabase | Prompt files that contain generated code |
| Reading docs (Next.js, Supabase Realtime, RLS) | |

**If unsure, ask hello@hackstage.ai.** The space is open all night and you can leave and come back (Art. 12.5).

### Pre-event checklist

| By | What | Who |
|---|---|---|
| ~~7 Dec 23:59~~ | ~~Submit the registration~~ **DONE (submitted 6 Dec)** | Alex |
| ~~8-10 Dec~~ | ~~Confirm the team invitation~~ **DONE (invite received and accepted)** | Both |
| 9 Dec | Email the organizers the 3 questions in §12 | Alex |
| 10 Dec | Seed content final (§7), reviewed by both | Lucian |
| 10 Dec | Pitch script v1 + slide outline (§10) | Lucian |
| 11 Dec | Both laptops: Node 22+, Git, Claude Code logged in, Vercel CLI, Supabase CLI. Run `node -v`, `git --version`, `claude --version`, `vercel --version`, `supabase --version` | Both |
| 11 Dec | Accounts: GitHub (both), Vercel (Alex, with Lucian invited), Supabase (Alex, with Lucian invited). No project created | Alex |
| 11 Dec | **Timed 4-minute dry run** of the demo script using paper wireframes. Cut whatever runs over | Both |
| 11 Dec | Pack: chargers, a power strip, a phone hotspot with data, 3 test phones, a USB-C/Lightning cable, printed wireframes and run sheet | Both |

---

## 3. Product rules (exact)

### 3.1 Tiers and points
- Tiers come from `fans.points`: **Bronze 0-399, Silver 400-999, Gold 1000+.** The tier is never stored. It's computed by `tier_of(points)`.
- Challenges are worth **50, 75, 100 or 150** points. The challenge Ana does on stage is Forno's **Fastest Slice**, worth **100** (O2: the stage partner phone is Forno, and only a challenge's own partner can issue its code).
- Points only go up. Nothing spends them in P0.
- **Claiming or redeeming a deal never gives points (10 Dec, Alex).** Points come only from challenges the partner confirmed. Otherwise people would claim for the points and take spots from real customers.

### 3.2 Free time and matching
- **Festival day (10 Dec, Alex):** a day runs from 06:00 to 05:59 the next morning, Bucharest time, so midnight doesn't switch to the next day's shows. One shared rule (subtract 6 hours from Bucharest time, then take the date) decides it everywhere (schedule, drop limit, perks). The phone never works it out from its own clock.
- `free_minutes(fan)` = minutes from now until the start of the fan's **next picked show that hasn't started yet, on the current festival day**. If there isn't one, it's null.
- A challenge **fits** if `duration_min + 10` (walking allowance) ≤ `free_minutes`. If `free_minutes` is null, every challenge fits.
- A challenge **matches** if it shares at least one tag with the fan. If the fan picked no tags, everything matches.
- Feed order: matching challenges first, then the shortest. Show at most 5 challenges. If none fit, show "Not enough time before <Artist>. Enjoy the show!"

### 3.3 Live Drops
- Fields: title (the offer, any kind of deal, 3-40 characters), cap (1-500), min_tier, optional target tag, minimum free time (`target_free_min`: 15, 30, 45 or 60 minutes; null for perks).
- **Duration:**
  - For deals, duration ≤ `target_free_min`. The server sets `ends_at = launch + min(chosen_duration, target_free_min)`.
  - The partner picks 15, 30, 45 or 60 minutes; one hour is the maximum. Choices longer than `target_free_min` are greyed out.
  - Perk drops last until the end of the festival day (§3.2).
- **No discount percentage (10 Dec, Alex).** Ignore `discount_pct` and "Discount %" in `docs/design.md`.
- **Three drops per partner per day (10 Dec, Alex).** Drops are for when a partner really needs customers, not for spam. The day is the festival day (§3.2). Only `type = 'deal'` counts, and ending early doesn't give one back. Enforced in `launch_drop`; the "QA Test" partner is exempt. `demo:reset` deletes launched drops, which restores all three.
- **Free time is a minimum, picked from four buttons, never typed (10 Dec, Alex):** 15+, 30+, **45+** (default, used on stage), 60+ minutes. There's no upper limit, so 45+ includes fans with 60 or 90 minutes. The server rejects other values. Replaces every "45-90" window in `docs/design.md`.
- **Fans with no upcoming picked show today count as free** and match every button, if they're here today.
- **Here today:** a fan who picked shows only on other festival days isn't counted and gets no live drops, because they may not be at the festival. A fan with no picks at all counts as here. Checked inside `fan_matches_target`; perks skip it.
- **Targeting is also eligibility.** Only fans who match at claim time can claim. This is one rule, `fan_matches_target(fan, free_min, tag, min_tier)`, used by the audience count, the feed and `claim_drop`. A drop is claimable when `starts_at ≤ now < ends_at` and the fan matches.
- **One unused deal at a time (10 Dec, Alex):** a fan holding a deal code that is unused and not expired can't claim another deal. Gold perks don't count and aren't blocked.
- **Give up my spot:** deletes the fan's unused code and lowers `claimed_count` by 1, so someone else can claim while the drop is live. The fan can claim it again if a spot is left. A given-up code is refused at the counter as `invalid`. The audience count doesn't change: a fan holding a deal can still swap.
- **Claiming:** one claim per fan per drop. A claim creates a drop code. The cap is enforced inside one atomic SQL statement.
- **Alert:** in-app only. When a drop arrives over Realtime, the fan's client asks the server `isEligible(dropId)` and shows the alert card only if the answer is true. The alert is a **full-screen card with an accent flash** (works on every phone). `navigator.vibrate(200)` only where supported (iPhones don't support it), and a short sound that is unlocked by the onboarding "LET'S GO" tap. **Resync (eng review R2):** when the tab becomes visible again or the Realtime channel re-subscribes, the client refetches `getFeed()` and alerts any active eligible drop it hasn't shown yet (seen drop ids in localStorage), because events sent while a phone was locked are lost. No OS push notifications.
- **Many drops at once (eng review R12):**
  - **Full screen:** only when the fan is on the feed, no alert is open, and none was shown in the last 2 minutes. The 2-minute timer lives in memory, so a page reload clears it (reload phones between back-to-back rehearsals).
  - **Otherwise:** a small banner at the top of the feed, "N new deals", counting only deals that are still claimable. Tapping it jumps to the Live deals block. Nothing appears over the claim, code or code-entry screens; the banner waits until the fan is back on the feed.
  - **Same moment:** events arriving within 500 ms are handled together with one `getFeed()` call. The first eligible drop goes full screen and the rest go to the banner.
  - **After an unlock (R2 resync):** one missed drop goes full screen; two or more become one banner.

### 3.4 Codes
- Format: **6 characters** from `ABCDEFGHJKMNPQRSTUVWXYZ23456789`, which leaves out the easily confused 0, O, 1, I and L. Shown as `ABC-123` style (3+3) for reading aloud.
- **Challenge code:**
  - Issued by a partner for one of their own challenges.
  - `expires_at = issued_at + 10 min`.
  - Unbound until a fan redeems it. Redeeming binds it to that fan and credits the points. Single use.
- **Drop code:**
  - Created at claim time, bound to the fan.
  - `expires_at = drop.ends_at + 30 min`.
  - Redeemed by the partner that owns the drop. Single use.
- **Wrong guesses:** a fan gets **5 failed code entries per 10 minutes**, then sees "Too many tries, wait a few minutes." Partners get **20** failed entries per 10 minutes, so a misread code on stage can't lock the Forno phone (O14).
- **How the redeem functions handle this (eng review R5):** first count the caller's failures in the last 10 minutes (≥5 → `too_many_tries`). Normalize the input (uppercase, remove spaces and dashes). On a wrong, expired, used or not-yours code, record the failed try and answer with the reason. Don't treat it as a crash, because that would also undo the recorded try.

### 3.5 Identity and privacy
- Fans sign in anonymously with Supabase. **`fans.id = auth.users.id`.**
- No real names. Onboarding asks for an **optional nickname**. If left empty, it defaults to an alias like "Fan #427". Nicknames never appear on shared screens (partner dashboard, projector), which show only counts.
- Partners are seeded Supabase users (email and password, kept in the team password note). `partners.auth_user_id` links the two.
- The server checks the session with `supabase.auth.getUser()`, never `getSession()`/`getClaims()` alone (eng review R3). If the auth user no longer exists (deleted by `demo:reset`), the app signs out, signs in anonymously again and shows onboarding. If a fan session has no `fans` row, the app shows onboarding. If the session belongs to a partner, the fan app shows "Signed in as partner" with a sign-out button and never creates a fans row.
- Ana is a seeded Supabase user. The presenter phone signs in through `/demo/ana?key=<DEMO_KEY>`. `DEMO_KEY` is an environment variable and never appears on screen.

### 3.6 Time zone (O3)
- Every wall-clock time shown (show times, "ends 20:15", "valid until 20:45") is formatted with `timeZone: 'Europe/Bucharest'`. Vercel functions run in UTC, so server-rendered times would otherwise be 2 hours off.

### 3.7 Demo data labeling
- Every screen footer says "Demo — fictional partners and artists".
- Ana's profile shows a small "seeded demo fan" label.

---

## 4. Technical rules

### 4.1 What we store

Plain description only. The tables are written on site on 12 Dec (Art. 5.2).

- **Fan:** linked to the phone's anonymous sign-in and deleted with it. Nickname, interests, points, and whether it's seeded demo data (Ana).
- **Artist:** a name. **Show:** which artist, which stage, when it starts. Each fan has a list of picked shows.
- **Partner:** a name, a zone and one login.
- **Challenge:** which partner, title, description, interests, length in minutes, points.
- **Drop:** which partner, deal or perk, the offer text, the limit on claims, how many are claimed, start and end, lowest tier, optional interest, minimum free time. Perks also name an artist.
- **Code:** for a challenge or a drop, which fan holds it, the unique text, when it was issued, expires and was used. A fan can hold only one code per drop, and a "claim" simply is a drop code.
- **Wrong-code tries:** who and when, for the guess limit.

### 4.2 What the database does

These rules run inside the database, so two phones can't break them by tapping at the same moment. They are called only from the server.

| Rule | Who | What happens |
|---|---|---|
| Tier | any | Points decide Bronze, Silver or Gold |
| Free minutes | any | Minutes to the fan's next picked show today, or "none" |
| Fan matches target | any | The single targeting rule (§3.3) |
| Audience count | partner | Counts matching fans. Ana (seeded) isn't counted and gets no live-drop alerts, but still sees Gold perks (O9) |
| Launch a drop | partner | Checks the fields and duration (§3.3). One launch at a time per partner, so two fast taps can't pass the limit. After 3 deals this festival day: "limit reached" |
| Claim a drop | fan | All or nothing, one claim at a time per fan, in this order (R1): (1) doesn't match → "not eligible"; (2) already has this drop's code → "already claimed"; (3) holds another unused, unexpired deal → "has active deal"; (4) take a spot only if one is left and the drop is live, otherwise "ended" or "sold out"; (5) create the code. If any step fails, the spot is given back. The counter always equals the number of codes |
| Give up a deal | fan | All or nothing: remove the fan's own unused, unexpired code and free the spot. Nothing to remove → "not found". Deals only, not perks |
| Issue a challenge code | partner, own challenges | A code that expires in 10 minutes |
| Redeem a challenge code | fan | All or nothing: tie the code to the fan, mark it used, add points. Says whether the fan moved up a tier |
| Redeem a drop code | partner, own drops | All or nothing: mark it used, show the offer |

The caller is always taken from the sign-in. **Never accept a fan or partner id sent by the phone.**

**How identity gets there (eng review R4):**
- Server actions call these functions with the **cookie-based user client** (`@supabase/ssr`, anon key), so `auth.uid()` is the phone's user. The service-role key is used **only** in `scripts/demo-reset.ts` and `app/demo/ana`.
- Every database rule first refuses callers who aren't signed in, then checks their role: partner rules need that partner's login, fan rules need a fan profile.
- Only signed-in users may call these rules, never the public. Any browser can reach them, so these checks are the real protection, not the server code.

### 4.3 Security baseline (P0, non-negotiable)
- Row-level security is on for every table.
- Fans can read: their own `fans` row, `shows`, `artists`, `challenges`, active `drops`, and their own `codes`.
- Partners can read their own `drops`, their own `codes` (via `drops.partner_id` or `challenges.partner_id`) and their own challenges.
- All writes go through server actions that call the functions above. There are no direct table writes from the browser.
- `SUPABASE_SERVICE_ROLE_KEY` and `DEMO_KEY` are server-only. Nothing secret uses the `NEXT_PUBLIC_` prefix.
- Raise the anonymous sign-in rate limit in Supabase Auth settings during setup.

### 4.4 Folder layout

```
app/(fan)/            Lucian: fan screens            (/, /feed, /drop/[id], /code, /me)
app/(partner)/        Lucian: partner screens        (/p, /p/compose, /p/codes)
app/demo/ana/route.ts Alex:   seeded Ana login
components/           Lucian: shared UI (shadcn/ui)
e2e/                  Alex:   2 Playwright specs, drop flow + Ana Gold flow (R10; owner moved to Alex by CEO review D7, 9 Dec)
lib/contract.ts       SHARED: types + reason unions only, no functions (Alex writes it at 10:00)
lib/server/actions.ts Alex:   the ONLY module screens import ('use server'); returns mocks first, bodies replaced in place (R7)
lib/server/           Alex:   Supabase server client, db.types.ts (from `supabase gen types typescript`)
supabase/migrations/  Alex:   schema, functions, RLS
scripts/demo-reset.ts Alex:   demo:reset
README.md             Lucian: includes the AI-disclosure section (Alex checks the run steps; CEO D10)
```

### 4.5 What the screens can ask the server (Alex writes the real list by 11:00 on 12 Dec)

R7: all of these live in one server file, the only one screens use. Each returns made-up data first, and Alex swaps in the real thing, so screens never change. The shared types file holds the list of error reasons once; anything unexpected becomes "unknown".

**Fan:**
- **My profile:** nickname, interests, points, tier, picked shows, whether this is a partner login, challenges done, deals claimed (DR-3).
- **Save onboarding:** nickname, interests, shows. Also used by "Edit interests & shows"; never touches points or codes (DR-3).
- **Schedule:** today's festival day, and each day's shows.
- **Feed:** next show, free minutes, challenges, drops, schedule.
- **Can I claim this drop?** The feed and this one are plain read requests, because server actions run one at a time per phone (O11).
- **Claim a drop**, **give up a deal**, **redeem a challenge code**, **my codes**.

**Partner:**
- **Dashboard:** drops with claimed, limit and redeemed; challenges done; drops left today.
- **Audience count**, **launch a drop**, **issue a challenge code**, **redeem a drop code**.

---

## 5. Working rules: two laptops

**Split by layer.** Alex owns the data and server: `supabase/`, `lib/server/`, `scripts/`, `app/demo/`, plus `e2e/` (CEO D7). Lucian owns the screens: `app/(fan)/`, `app/(partner)/`, `components/`, plus `README.md` from 11:00 (Alex creates the stub at 10:00; CEO D10). The full table is §4.4. Shared files (`lib/contract.ts`, `package.json`, config) change only after saying so out loud.

### 5.1 Git
1. Alex creates the GitHub repo at 10:00 and adds Lucian as a collaborator. Both clone it.
2. `main` is always deployable and is **production**. The QR code points to the production URL, never to a preview.
3. Work on branches: `alex/<thing>`, `lucian/<thing>`. Push often. Every branch push gets a Vercel preview URL for phone testing.
4. Merge to `main` **at least every 90 minutes and at every sync point**:
   1. `git pull origin main` into your branch.
   2. Run it.
   3. Merge (a PR or a fast merge).
   4. Push.
   5. Say "merged".
5. Never force-push `main`. Never commit `.env*`.
6. **Schema changes:** only Alex, only through `supabase/migrations/*.sql`, never by clicking in the dashboard. Migrations only **add** (no rename, no drop), because preview, local and production share one database (O5).
7. **New dependency:** say it out loud, commit only `package.json` and the lockfile, and the other person pulls right away.
8. **Test traffic (O5):** smoke and Playwright runs use a dedicated partner "QA Test". The fan client ignores drops from that partner, so test launches never alert real phones. Test cleanup deletes only the users the test created, never via `demo:reset`. No smoke or e2e runs during the jury walk-round or a rehearsal.

### 5.2 Claude Code
- Each laptop has the same `CLAUDE.md` at the repo root (Alex commits it at 10:00), containing:
  - the folder-ownership table (copy §4.4, which includes the CEO-review owner changes)
  - "Do not edit files outside the folders owned by <name>. If a change is needed elsewhere, stop and tell me."
  - "Never put secrets in client code. Never write to tables from the browser. Use lib/contract.ts types."
  - "Never call database functions with the service-role key from server actions; use the user's session client. Service role only in scripts/demo-reset.ts and app/demo/ana."
  - "Product rules live in docs/handoff.md §3. Follow them exactly." (`docs/handoff.md` = only the plan part of this file, everything before "# Eng Review"; O13)
- **Start every block** by pasting the block's goal and definition of done from §6.
- **End every block** by checking off the item, committing and pushing.
- Ask Claude to **show the plan before big changes**. Read every diff before committing; the navigator role still applies inside each laptop.
- Copy `docs/design.md` and **only the plan part of this handoff** (everything before "# Eng Review") into the repo as `docs/handoff.md` at 10:00, so both Claude sessions read the final rules and not the review history (O13).

### 5.3 Time rules
- **20-minute rule:** stuck for more than 20 minutes? Revert to the last good commit or ask the other person.
- **30-minute overrun:** if a block runs 30 minutes over, cut its scope (use §6's "cut first" column). Never cut testing of the main flow.
- Sync stand-ups (5 min each) at **11:00, 13:00, 15:00, 17:00, 18:30, 19:30**: merge (run the Playwright specs against the branch preview first, from 15:00, R10), run `npm run smoke` (from 15:00, R8). At 15:00 only: an agent QA run on production (R10). Check the production URL on 2 phones, re-plan.

### 5.4 Fallback to one laptop
Switch if Lucian's laptop can't run the app by **10:45**, or if merge conflicts have cost more than **30 minutes** in total. Then:
- **Driver:** types and prompts. **Navigator:** checklist, reads diffs, tests on phones, writes content and the pitch.
- Swap every 90 minutes. The plan in §6 stays the same; drop the P1 items.

---

## 6. Build plan: 12-13 December

| Time | Alex (data and server) | Lucian (screens) | Done when | Cut first if late |
|---|---|---|---|---|
| **10:00-11:00** | Create the repo from the `with-supabase` Next.js starter, deploy to Vercel, link Supabase, add `CLAUDE.md`, `docs/`, `lib/contract.ts` (types) + `lib/server/actions.ts` (mock bodies, R7), and the README AI-disclosure stub. Raise the anonymous sign-in limit. **Vercel: turn off Deployment Protection for previews** (or create a protection-bypass token for Playwright) (O4) | Install shadcn/ui, set up the theme and mobile layout, check the 3 test phones open the production URL. **Then redraw the logo and drop symbol (30 min at most), unless the organizers OK'd the existing one at check-in.** Running late: plain "NOVADROP" text, redraw in the 20:30 block | Production URL opens on all phones. Lucian's laptop runs the app | — |
| **11:00-13:00** | Migrations: all tables, RLS, `claim_drop`, `redeem_drop_code`, `drop_audience` (no targeting yet), seed partners and drops. **Minimal anonymous sign-in + "ensure fans row" (default tags, picks Luna Vey) in middleware (O1, O10)**, so the 15:00 slice works on fresh phones | Partner: dashboard (P1), drop composer (P2). Fan: drop alert card (F3), claimed code (F4), on mocks | Both run locally on mocks and real tables | Composer validation polish |
| **13:00-15:00** | Realtime on `drops`, `isEligible`, wire `claimDrop`, `launchDrop`, `redeemDropCode` for real. Partner seeded logins. `scripts/smoke.ts` for the drop rules (R8), extended in each later block | Redeem-code screen (P4). Wire screens to the real actions, sold-out and error states | **LIVE DROP SLICE:** launch → phones alert → claim → code → partner redeems → counter changes, on production. **Ready for the jury walk-round.** | Sound cue, animations |
| **15:00-17:00** | `fan_shows`, `free_minutes`, feed query, onboarding save, stale-session handling in middleware (R3, O10). **`fan_matches_target` targeting in the audience count, feed and claims (moved from 18:30, O7)**. Playwright spec 1: partner launches → fan sees alert → claims → partner redeems (R10; Alex, CEO D7) | Onboarding (F1), feed with countdown and blocks (F2, R13), drop banner (R12) | A new phone onboards and sees "about 1h 10m until Luna Vey" | Schedule section of the feed, then the sideways swipe (R13) |
| **17:00-18:30** | `issue_challenge_code`, `redeem_challenge_code`, tiers, Ana seed + `/demo/ana`, perk drop, Festival partner seed (O12) | Issue-code screen (P3), Codes tab (F5), Me tab (F8) and tab bar (DR-3), tier-up / Gold perk (F6), "Signed in as partner" (F7) | Ana: Fastest Slice code (issued by the Forno phone) → 1040 points → Gold → "Photo with Luna Vey" (O2) | F7 polish first (O8), then F8 stats (DR-3), then Silver-tier styling |
| **18:30-19:30** | `demo:reset` script (cleanup rules O5). Targeting fixes if 15:00 slipped. One unused deal + `give_up_deal` (§3.3) | "Give up my spot" (F3d, F4b). Audience count in the composer, dashboard polish (moved here, O7), demo footer labels | Composer says "N fans right now" and N matches the phones | **One unused deal + give up my spot first** (cut the rule and the button together, and present it as a next step), then tag targeting (keep the free-time buttons) |
| **19:30-20:30** | **End-to-end test, both people (§9 test list).** Alex: agent QA run on production first (gstack /qa or the playwright plugin, R10), then Playwright spec 2 (Ana → Gold → perk) (O8; Alex, CEO D7). Alex's §9 checks #4, 12, 13, and #2 with Lucian (D15). `demo:reset` | Lucian: his manual §9 phone checks (CEO D10, D15) | All tests in §9 pass | Playwright spec 2, if not green by 20:15; agent QA + §9 #9 cover the Ana flow (CEO D23) |
| **20:30-22:00** | Fixes. **Rehearse twice as presenter (D19)**; P1 work only outside the rehearsals. If everything is green: **P1 #1 venue screen** (read-only `/venue` page) | Fixes, pitch slides, rehearse twice and time each run (CEO D10). §9 #14 = these two runs; record the fallback video during the first clean one (if none is clean by 21:30, record the best one) (D16) | 2 clean rehearsals, fallback video recorded | All P1 |
| **13 Dec 08:00-09:00** | `demo:reset` + smoke test on 2 phones. Repo jury read access | Final slide check. Print the QR code and test it | Smoke test passes | — |
| **13 Dec 09:00** | Check every submitted link in a private window | **Submit** (Lucian, CEO D10): production URL, repo URL, README + AI disclosure text, slides PDF, fallback video link | Confirmed by 09:30. **Hard deadline 10:00 (Art. 5.5)** | — |
| 13 Dec 10:00-11:00 | Keep the demo ready: finalists are announced | Same | — | — |
| 13 Dec 11:00+ | Presenter (Alex, D19) | **Reset at most 10 minutes before our slot** and note the time (navigator, D19) | — | — |

---

## 7. Seed content (plain-text draft, allowed before the event)

All names are fictional. Lucian finalizes these by 10 Dec.

**Artists and shows** (times are relative to `demo:reset`):

| Artist | Stage | Starts at |
|---|---|---|
| Luna Vey (headliner) | Main Stage | reset + 75 min |
| The Static Tides | Lake Stage | reset + 30 min |
| Mirovane | Dome | reset + 150 min |
| Velvet Kilowatt | Main Stage | next day, 21:00 |
| Ostrich Parade | Lake Stage | next day, 22:30 |
| Glass Harbour Club | Main Stage | day after, 20:30 |
| Noor Avenue | Dome | day after, 00:30 (after midnight, still that festival day) |

The last four names are drafts: Lucian checks that no real artist uses them.

**Partners:**

| Partner | Zone | Type |
|---|---|---|
| Forno Pizza Lab | Food Court | food |
| Zoobop Arcade | Games Zone | games |
| Jungle Kids Park | Family Zone | family |
| Dance Dome | Dome | music |
| Cold Brew Corner | Lake Side | food |

**Challenges:**

| # | Partner | Challenge | Tags | Min | Pts |
|---|---|---|---|---|---|
| 1 | Zoobop Arcade | **Ring Toss**: land 3 of 5 rings | friends | 10 | **100** |
| 2 | Zoobop Arcade | Can Knockdown: 3 balls, 6 cans | friends, family | 10 | 75 |
| 3 | Jungle Kids Park | Treasure Tunnel: find 3 stamps | family | 20 | 100 |
| 4 | Jungle Kids Park | Family Relay: parent + kid race | family | 15 | 75 |
| 5 | Dance Dome | **Copy the Move**: 30s of a choreo (Ana's on-stage challenge, 11 Dec; was Fastest Slice / Forno) | music, friends | 10 | **100** |
| 6 | Dance Dome | Lip-Sync Booth: a Luna Vey chorus | music | 10 | 50 |
| 7 | Forno Pizza Lab | Dough Toss: spin a pizza base | food | 15 | 75 |
| 8 | Cold Brew Corner | Blind Taste: guess 2 of 3 brews | food | 10 | 50 |
| 9 | Forno Pizza Lab | **Fastest Slice**: build a mini pizza in 3 min | food, friends | 15 | **100** |
| 10 | Dance Dome | Crew Battle: 3 vs 3 dance-off | friends, music | 25 | 150 |

**Drops (seeded and live):**
- **Live demo drop:** Forno Pizza Lab, "10% off any order", cap = (live audience count N on the composer − 3, minimum 1; R6), 45+ min free, any tag, Bronze+, 45 min.
- Silver-only drop: Cold Brew Corner, "2-for-1 cold brew", cap 20, Silver+.
- **Gold perk:** Festival (seeded as a 6th partner row with a team login, so perk codes can be redeemed; O12), "Photo with Luna Vey", cap 5, Gold only, no free-time minimum, until end of day.

**Ana:** nickname "Ana", tags `music, food`, picked Luna Vey, 940 points, "3rd visit this season". `demo:reset` also gives Ana 9 used challenge codes and 3 used drop codes (on ended drops dated yesterday, so they don't use up a partner's daily limit), so her Me screen doesn't show zeros (DR-3).

---

## 8. Wireframes (sketches, mobile, about 375px wide)

Style direction for Lucian: a dark background in festival-night mood, with one loud accent color for drops and Launch, gold for Gold-tier moments. Big tap targets, one main action per screen.

**Flows (10 Dec):** see `docs/flows/` for the fan flow, the partner flow and how they meet. If a picture and this plan disagree, this plan wins. Still undecided: the partner sign-in screen.

**Brand (design review, 10 Dec):**
- **Brand kit (DR-1):** use `docs/NOVADROP_Brand_Kit_v1.1/` as a visual reference only: brandbook, logos, icons, images. All CSS is written fresh on 12 Dec. The original kit and its code files were deleted on 10 Dec.
- **No real venue names in the branding or the app (DR-2, Art. 9.1).** Tagline: **"The festival experience app"**. Keep the logo design, but treat the current files as a sketch.
- **Logo redraw (10 Dec, Art. 5.2):** Lucian redraws the logo and drop symbol on site on 12 Dec, in the 10:00 block (30 min at most), and commits them. If the organizers say at check-in that the existing logo is fine, skip the redraw and use the kit files. Until then, no kit logo, symbol or app icon goes into the repo or slides.
- **Colors (10 Dec):** the pinks are now **#FF5CA8** (buttons) and **#FF85C2** (borders). Never use the older pinks.
- **Icons:** use Lucide (free, open source), installed on 12 Dec. Don't copy the kit's icons.
- **Wireframes:** pictures to look at only.

### Fan

```
F1  ONBOARDING (one screen)              F2  FEED
┌─────────────────────────────┐          ┌─────────────────────────────┐
│ ◉ Novadrop          Bronze  │          │ ◉ Novadrop    Ana · Silver  │
│                             │          │ ┌─────────────────────────┐ │
│ What are you here for?      │          │ │  ⏱  1h 10m              │ │
│ ┌────────┐┌────────┐┌─────┐ │          │ │  until LUNA VEY         │ │
│ │🎵 Music││🍕 Food ││👨‍👩‍👧 Fam│ │          │ │  Main Stage · 21:00     │ │
│ └────────┘└────────┘└─────┘ │          │ └─────────────────────────┘ │
│ ┌────────┐                  │          │ ⚡ LIVE NOW                  │
│ │🤝 Friends│                 │          │ ┌─────────────────────────┐ │
│ └────────┘                  │          │ │ Forno Pizza Lab  -10%   │ │
│                             │          │ │ 12/20 left · ends 20:15 │ │
│ Pick your shows             │          │ │ [ CLAIM ]               │ │
│ ☑ Luna Vey   Main  21:00    │          │ └─────────────────────────┘ │
│ ☐ Static Tides Lake 20:15   │          │ 🎯 FITS YOUR TIME           │
│ ☐ Mirovane   Dome  22:15    │          │ ┌─────────────────────────┐ │
│                             │          │ │ Ring Toss · Zoobop Arc. │ │
│ Nickname (optional) [_____] │          │ │ 10 min · +100 pts       │ │
│                             │          │ └─────────────────────────┘ │
│ [   LET'S GO   ]            │          │ │ Copy the Move · +100    │ │
│                             │          │ 📅 LATER: Static Tides 20:15│
│ Demo — fictional data       │          │ [ Enter code ]  [ My codes ]│
└─────────────────────────────┘          └─────────────────────────────┘

F3  DROP ALERT (slides in, vibrates)     F4  CLAIMED
┌─────────────────────────────┐          ┌─────────────────────────────┐
│ ⚡ NEW DROP                  │          │ ✅ You got it               │
│ ┌─────────────────────────┐ │          │                             │
│ │ FORNO PIZZA LAB         │ │          │   Forno Pizza Lab -10%      │
│ │ 10% off any order       │ │          │                             │
│ │ ▓▓▓▓▓▓▓░░░  8 of 8 left │ │          │     ┌───────────────┐       │
│ │ ends in 44:59           │ │          │     │   KQ7 - 4ZM   │       │
│ │ [ CLAIM NOW ]  [ later ]│ │          │     └───────────────┘       │
│ └─────────────────────────┘ │          │   Show this at the counter  │
│ (if sold out: "All spots    │          │   valid until 20:45         │
│  taken. More deals soon.")  │          │                             │
└─────────────────────────────┘          │ [ Back to feed ]            │
                                         └─────────────────────────────┘

F5  ENTER CHALLENGE CODE                 F6  TIER UP → GOLD
┌─────────────────────────────┐          ┌─────────────────────────────┐
│ Finished a challenge?       │          │        ★ GOLD ★             │
│ Ask the partner for a code. │          │   940 → 1040 points         │
│                             │          │   "Gold takes a season.     │
│  [ _ _ _ ] - [ _ _ _ ]      │          │    You just got there."     │
│                             │          │ ┌─────────────────────────┐ │
│ [ REDEEM ]                  │          │ │ 🎁 GOLD PERK UNLOCKED   │ │
│                             │          │ │ Photo with LUNA VEY     │ │
│ ✔ +100 pts → 1040 (Gold!)   │          │ │ after the show · 5 spots│ │
│ ✖ "Code expired / used"     │          │ │ [ CLAIM PERK ]          │ │
│ ✖ "Too many tries, wait"    │          │ └─────────────────────────┘ │
└─────────────────────────────┘          │ seeded demo fan             │
                                         └─────────────────────────────┘

F7  SIGNED IN AS PARTNER (fan URL opened on a partner phone)
┌─────────────────────────────┐
│ You're signed in as partner │
│ Zoobop Arcade.              │
│ [ Go to partner portal ]    │
│ [ Sign out ]                │
└─────────────────────────────┘
```

**F2 update (eng review R13): replaces the F2 sketch above.** The feed has two blocks, Live deals and Challenges, each a row of cards you swipe sideways, with the next card peeking in from the right. The page itself scrolls up and down.

```
F2  FEED (R13)
┌─────────────────────────────┐
│ ◉ Novadrop    Ana · Silver  │
│ ( 3 new deals           ↓ ) │  <- banner (R12), only when needed
│   1h 10m until LUNA VEY     │
│   Main Stage · 21:00        │
│                             │
│ LIVE DEALS · 7              │
│ ┌───────────────────┐ ┌─────│  <- swipe sideways
│ │ Forno    10% OFF  │ │ Cold│     soonest-ending first
│ │ 12 left · 38 min  │ │ 2 fo│
│ │ [ CLAIM ]         │ │ [ CL│
│ └───────────────────┘ └─────│
│ CHALLENGES                  │
│ ┌───────────────────┐ ┌─────│  <- swipe, up to 5 (§3.2 order)
│ │ Ring Toss         │ │ Copy│
│ │ 10 min · +100 pts │ │ 10 m│
│ └───────────────────┘ └─────│
│ LATER: Static Tides 20:15   │
│ Demo — fictional data       │
├─────────────────────────────┤
│  ● Home     Codes      Me   │  <- tab bar (DR-3)
└─────────────────────────────┘
```

- **Live deals:** all eligible active drops. After claiming, the card shows the fan's code instead of CLAIM. Sold-out and ended cards lose the button. With no deals: "No deals right now. New ones appear here."
- **Challenge cards (gap #3, 11 Dec):** tapping a challenge card opens a detail view with the instructions (challenge description) and the partner's zone (location). Back button returns to the feed.
- **Cut first if late:** the sideways swipe (stack the cards instead).

**Sold out (design review DR-4):** F3 says "All spots taken. More deals soon." with one button, "Back to feed". Never blame the fan for being slow.

**Other messages (design review DR-5):**

| When | What people see |
|---|---|
| Deal ended (`ended`) | "This deal just ended." + "Back to feed" |
| Already claimed (`already_claimed`) | Opens the code they already have (F4) |
| Holding another unused deal (`has_active_deal`) | F3d: "You already have a deal", with their deal and code. "Show my code" opens F4; "Give up my spot" opens F4b, then returns to the new drop (not claimed automatically); "Later" goes to the feed |
| Give up my spot (link on F4) | F4b: "Give up your spot? Someone else can take it." [Give up] [Keep it]. Hidden once the code is used or expired. `not_found` → refresh the codes list |
| Not eligible (`not_eligible`) | "This deal isn't available to you right now." + "Back to feed" |
| No connection | "You're offline. Reconnecting…" at the top; buttons stay |
| While claiming or redeeming | The button reads "Claiming…" or "Checking…" and can't be tapped twice |
| Wrong code (`invalid`) | "That code doesn't match. Check it and try again." The typed code stays |
| Fan's drop code already redeemed (gap #2, 11 Dec) | "Used. Enjoy!" on the fan's code screen (F4) instead of the code |
| Anything else (`unknown`) | "Something went wrong. Try again." |

**Gold moment, F6 (design review DR-6):** the whole screen turns from black to gold (#DDBB63) with black text and a huge "GOLD" in Archivo Expanded Black. Points count up from 940 to 1040, then the perk card slides in. No confetti or particles. Gold is for the Gold tier only, so don't use the kit's gold "Ending soon" badge.

**Readability minimums, every screen (design review DR-7):** text 14px or larger, body 16px; main buttons 52px tall, anything else tappable 44px; codes 40px or larger. These override the kit's smaller sizes. The alert's accent flash is one soft fade, skipped when the phone has reduced motion on.

**Navigation (design review DR-3):** a bottom tab bar with three tabs, using the kit's icons. It's hidden on F1, F3, F6, F7 and all partner screens.

| Tab | Route | What's there |
|---|---|---|
| **Home** | `/feed` | Countdown, Live deals, Challenges |
| **Codes** | `/code` | F5 code entry at the top, then the fan's claimed codes and perks (`getMyCodes()`); tapping one opens F4 |
| **Me** | `/me` | F8 |

```
F8  ME
┌─────────────────────────────┐
│ Ana                         │
│ SILVER · 940 pts            │
│ ▓▓▓▓▓▓▓▓▓░  60 pts to Gold  │
│                             │
│  9 challenges   3 deals     │
│    completed    claimed     │
│                             │
│ [ Edit interests & shows ]  │
│ seeded demo fan             │
│ Demo — fictional data       │
├─────────────────────────────┤
│   Home     Codes    ● Me    │
└─────────────────────────────┘
```

- **No log out for fans:** they're anonymous, so logging out would lose their points and codes for good. Partners keep sign-out (F7).
- **Edit interests & shows** reopens F1 filled in. Saving keeps points and codes.
- **Gold fans** see "Gold fan" instead of the points left.
- **Cut first if late:** the two stats.

### Partner

```
P0  PARTNER SIGN-IN (11 Dec, gap #1)
┌─────────────────────────────┐
│ ◉ Novadrop                  │
│                             │
│ Partner sign-in             │
│                             │
│ Email    [________________] │
│ Password [________________] │
│                             │
│ [     SIGN IN     ]         │
│                             │
│ Demo — fictional data       │
└─────────────────────────────┘
```

```
P1  DASHBOARD                            P2  DROP COMPOSER
┌─────────────────────────────┐          ┌─────────────────────────────┐
│ Forno Pizza Lab   [+ Drop]  │          │ New Live Drop               │
│ ┌─────────────────────────┐ │          │ Offer  [10% off any order ] │
│ │ ⚡ 10% off · LIVE 38:12  │ │          │                             │
│ │ ▓▓▓▓▓▓▓▓░░  claimed 6/8 │ │          │ Spots     [ 8 ]             │
│ │ redeemed 2              │ │          │ WHO                         │
│ └─────────────────────────┘ │          │ Free time 15+ 30+ [45+] 60+ │
│ Today                       │          │  before their next show     │
│  Drops launched     3       │          │ Interest  (any) ▾           │
│  Claims            41       │          │ Min tier  Bronze ▾          │
│  Redeemed          27       │          │ ┌─────────────────────────┐ │
│  Challenges done   18       │          │ │ 👥  11 fans right now   │ │
│ [ Issue challenge code ]    │          │ │ (updates as you change) │ │
│ [ Redeem a code ]           │          │ └─────────────────────────┘ │
└─────────────────────────────┘          │ Runs 45 min (max = 45)      │
                                         │ [   🚀 LAUNCH   ]           │
                                         └─────────────────────────────┘

P3  ISSUE CHALLENGE CODE                 P4  REDEEM DROP CODE
┌─────────────────────────────┐          ┌─────────────────────────────┐
│ Which challenge was done?   │          │ Code from the fan           │
│ ( ) Fastest Slice +100      │          │  [ _ _ _ ] - [ _ _ _ ]      │
│ ( ) Dough Toss     +75      │          │ [ REDEEM ]                  │
│ [ ISSUE CODE ]              │          │                             │
│     ┌───────────────┐       │          │ ✔ "10% off any order" —     │
│     │   R7T - 2KD   │       │          │    give the fan this deal   │
│     └───────────────┘       │          │ ✖ "Already used"            │
│   expires in 9:58           │          │ ✖ "Not your drop"           │
└─────────────────────────────┘          └─────────────────────────────┘
```

**Partner sign-out (gap #4, 11 Dec):** a small "Sign out" link at the bottom of the dashboard (P1). Tapping it signs the partner out and shows the partner sign-in screen (P0).

**Launch screen, P2 (design review DR-8):** the audience count ("11 fans free right now") is the biggest thing on the screen, readable on the projector. Tapping LAUNCH asks **"Launch to 11 fans?"** with [ Launch ] and [ Cancel ]; confirming goes straight to the dashboard (P1) with the live counter. At zero fans it says "No one's free that long right now" and LAUNCH is off.

**Date picker, F1 (10 Dec, Alex):** a row of day buttons above the show list, one for each festival day that isn't over. No calendar, since most dates would be empty.
- The current festival day is preselected. Tapping another day swaps the list. Picks on other days are kept, and "N shows picked" counts them all.
- Labels are dates ("Sat 12"), never "Today", which is unclear after midnight. A show after midnight sits under the evening it belongs to, as "00:30 (Mon)".
- Shows are sorted by time, and started ones are hidden. If none are left: "No more shows tonight. Pick another day."
- "Edit interests & shows" uses the same picker. If the fan's next show isn't today, Home shows "Next: Velvet Kilowatt, Sun 13 · 21:00" instead of a countdown.

**Composer inputs (10 Dec, Alex):** the offer and the claim cap are typed; everything else is picked.
- **Interest** and **Minimum tier** are dropdowns (native `<select>`). Interest: Any + the same list as onboarding. Tier: Bronze (everyone), Silver and up, Gold only.
- **Offer** is one free-text field, 3 to 40 characters, with the placeholder "1+1 on all pizzas". There's no discount field or column, because a deal can be anything: 10% off, 1+1, a free burger with a menu. It's stored as `title` and shown exactly as typed.
- **Long offers:** show the whole text, never cut it off. Headlines wrap to 3 lines and shrink when over 20 characters (wireframe F3c).
- The server still validates every value.

**The audience number is live:** it refreshes right away when free time, interest or tier changes, and every 5 seconds while the screen is open, so it climbs as judges join. The old number stays, dimmed, until the new one arrives; late answers to an earlier choice are ignored. If a new choice makes the picked duration too long, the app switches to the longest one allowed.

**Drop limit (§3.3):** P1 and P2 show "N of 3 drops left today", and the confirm says "Uses 1 of your 3 drops today". At zero, New live drop is off: "You've used today's 3 drops." Duration is four buttons: 15, 30, 45, 60 min. The "Spots" field is labeled **"Fans who can claim"**.

**Icons:** the emoji in these sketches are placeholders. Use Lucide icons.

### P1 extra (only if time allows): Venue screen on the projector

```
┌──────────────────────────────────────────────────────────────┐
│  Festival venue · LIVE              21:00 Luna Vey in 1h 08m │
│  👥 11 fans free 45+ min            ⚡ Forno -10%  ▓▓▓▓░ 6/8  │
│  ★ New Gold fan: Ana → Photo with Luna Vey                   │
└──────────────────────────────────────────────────────────────┘
```

---

## 9. Test list (19:30 block, all must pass)

Database-rule tests (2, 3, 4, 5, 7, 8, 10 and the R1/R4/R5 additions) are also automated in `npm run smoke` (R8) and run at every sync point from 15:00. The list below stays the manual check on real phones (CEO D10, D15, 9 Dec): **Lucian** runs #1, 3, 5-11, 15; **Alex** runs #4, 12, 13 (or confirms `npm run smoke` covers them); **both** run #2, #16 and #17. #14 runs inside the 20:30 rehearsals (D16).

1. Launch a drop and watch 3 phones get the alert card within 2 seconds. At least one must be an iPhone. A 4th phone is locked during the launch: on unlock it shows the alert within 3 seconds (R2 resync).
2. **Race:** cap = 1, two phones tap Claim at the same moment. Exactly one gets a code, the other sees "Sold out". Also (R1): one phone double-taps Claim → one code, `claimed_count` +1 only; a claim after `ends_at` returns `ended`.
3. Redeem a drop code once (✔), then the same code again (✖ "Already used").
4. Partner A cannot redeem partner B's drop code. A fan session calling a partner function is refused, and a call with no session is refused (R4).
5. A fan with too little free time (45+ drop, picked a show 20 min away) doesn't get the alert, and claiming through the action returns `not_eligible`.
6. The composer's audience count equals the number of phones that match. It changes when each free-time button is tapped, and goes up within 5 seconds when a new phone joins.
7. Challenge code: issue, redeem on a fan phone, points go up. Redeeming it again fails. A code older than 10 minutes fails.
8. Six wrong codes in a row trigger "Too many tries" (partner: 21, O14). A valid code typed as "KQ7-4ZM" or "kq7 4zm" redeems (R5).
9. Ana: `/demo/ana` link → Copy the Move code issued by the Dance Dome phone (11 Dec; was Fastest Slice / Forno) → Gold → perk visible and claimable.
10. Run `demo:reset`, then a phone that was onboarded earlier sees onboarding again, finishes it and claims a drop without an error (R3).
11. A partner phone opens the fan URL, then `demo:reset` runs, and the partner login still works.
12. 15 anonymous sign-ins from one network all succeed.
13. Page source and network tab show no service key and no `DEMO_KEY`.
14. **Full 4-minute run, twice in a row**, with a reset before each.
15. Times on screen match a Bucharest wall clock (O3). Ana's phone is not counted in N and gets no live-drop alert (O9). A preview URL opens on a phone without a Vercel login (O4).
16. **Many drops (R12, R13):** three partners launch within 10 seconds. A phone on the feed gets one full-screen alert, then one banner for the other two, and all three are in Live deals and claimable (one at a time, #19). A phone showing a code gets nothing over it. A phone locked during the launches shows one banner on unlock.
17. **Drop limit:** a partner's 4th launch today is refused with "You've used today's 3 drops." (also in `npm run smoke`). Forno runs out quickly while testing: run `demo:reset`, and always reset before a rehearsal or the stage.
18. **Date picker:** at 23:59 and 00:30 the same day is preselected; at 06:00 it moves to the next (test `festival_day()` with fixed times in `npm run smoke`). Picks survive switching days. A fan who picked only another day's show isn't counted.
19. **One unused deal:** a fan holding an unused Forno code is refused a Zoobop Arcade deal. After giving up the spot, Forno's counter drops by 1, the old code is refused at the counter, and the fan can claim Zoobop Arcade. Two claims on different drops at the same moment → one code. A used code or a Gold perk doesn't block anything. Points don't change. (Also in `npm run smoke`.)

---

## 10. Demo run sheet and pitch

**Roles (11 Dec update):** Alex is the presenter and holds the partner phone (starts as Forno for the drop, switches to Dance Dome for the challenge). Lucian is the navigator: he runs `demo:reset`, holds Ana's phone, does the Copy the Move challenge live on stage, times every rehearsal and handles the fallback video.

**Setup** (10 minutes before the slot):
- Navigator (Lucian) runs `demo:reset` and notes the time.
- Partner phone (Alex): logged into Forno Pizza Lab, on the composer.
- Fan phone (Lucian): Ana, on the feed.
- Projector: slides, with the QR code on slides 1 and 2 (O6).
- **All our phones use mobile data**, not the venue Wi-Fi: connecting anything but laptops needs the organizers' approval (Art. 5.8). Hotspot on as a backup.

| Time | Screen | Say / do |
|---|---|---|
| 0:00-0:30 | Slide: problem, **with the QR code already on it (O6)** | "Scan this now while I talk. Pick only Luna Vey." Then: "Your concert is in an hour. The pizza place next door is empty. Both lose." |
| 0:30-0:50 | QR slide | "Scan this, keep the page open and the screen on. Pick **only** Luna Vey." The feed reads "about 1h 10m until Luna Vey". |
| 0:50-1:20 | Partner phone mirrored (Alex), P2 | "Forno wants customers now. Who's free for at least 45 minutes? **N** people in this room." (read N from the composer **as late as possible, just before Launch**; set Spots = N − 3, minimum 1, R6, O6) **Launch**, then confirm "Launch to N fans?" (DR-8). |
| 1:20-2:10 | Judges' phones, P1 | Phones buzz, judges claim, spots run out. Redeem one judge's code on the partner phone (Alex), and the dashboard ticks. "Every claim is a real visit, measurable." |
| 2:10-2:50 | Ana's phone (Lucian), F5 → F6 | "Ana is on her 3rd visit this season." Alex switches the partner phone to Dance Dome, Lucian does Copy the Move live on stage (~30s). Alex issues the code (P3), Lucian enters it on Ana's phone, Gold, "Photo with Luna Vey". "Gold takes a season. Ana just got there." |
| 2:50-3:40 | Slides | Why the festival buys it: it owns the fan graph, tiers and drop inventory. Model: license per venue/season plus a fee per drop. Roadmap: crowd steering to quiet zones, push notifications ("in production, drops reach your pocket"), integration with the venue's own app, AI drop suggestions. |
| 3:40-4:00 | Slide: close | One line, e.g. "Less waiting. More living." |

**Fallback:** if wifi fails, play the fallback video and narrate the same beats.

**Q&A prep (answers to write by 10 Dec):**
- How do you stop fraud?
- Why would partners pay?
- What about privacy and GDPR?
- How does this differ from coupon apps?
- How does it integrate with a venue's existing app?
- What does it cost to run?

---

## 11. Text to submit

### 11.1 Registration idea (registration already submitted on 6 Dec; keep this as the short pitch text)

> **Novadrop: live drops and loyalty for entertainment venues.** A fan at a festival has an hour before their concert. Our mobile web app (opened by QR code, no install) counts down to the shows they picked and fills the gap with challenges at partner locations and live, limited deals. Partners launch "Live Drops" on the spot, like 10% off for the first 30 people in the next hour, targeted at fans who are free for at least 45 minutes before their next show, and see exactly how many people that reaches before launching. Challenges earn points and a loyalty tier. Higher tiers unlock exclusive drops, and Gold unlocks festival-only perks like a photo with your favorite artist. The festival owns the fan graph and the drop inventory, turning dead time into engagement for fans and measurable visits for partners.
>
> **Target audience:** festival and entertainment-venue organizers (buyers), their on-site partners (restaurants, attractions, sponsors), and visitors and fans.

Add: Track = **Brand Partnerships** or **Live & Festivals** (recommendation: **Live & Festivals**), and the team's openness to collaboration with the organizer (Art. 4.2).

### 11.2 Submission (13 Dec 09:00; hard deadline 10:00)
- [ ] Production URL
- [ ] GitHub repo URL, with read access for the jury and organizer (Art. 5.5)
- [ ] README: what it is, how to run it, the libraries used, and **AI disclosure**: "All code was written during the event with Claude Code (Anthropic) as an AI coding assistant. The plan, wireframes, logo design and brand kit were prepared before the event with AI help; the logo files were redrawn during it. The product itself uses no AI features." (Drop the redraw part if we used the existing logo.) List every library, Lucide and the Archivo font (Art. 5.2). Update this if P1 AI ships, and label AI text in the UI (Art. 9.2)
- [ ] Slides (PDF)
- [ ] Fallback video link

---

## 12. Open questions (ask the organizers at check-in, 12 Dec)

1. The site says "using artificial intelligence is required". Does building with Claude Code count, or must the app itself use AI?
2. May our demo phones, and the judges' phones, use the venue Wi-Fi? (Art. 5.8; otherwise mobile data.)
3. Is a projector or phone-mirroring cable available?
4. We designed our logo before the event. Can we use it, or should we redraw it here? (Default: redraw, §8.)

~~Overnight work~~ answered: the event runs non-stop (Art. 2.2, 12.5). ~~Real venue names~~ dropped: fictional only. ~~Product name~~ **Novadrop**.

---

## 13. Prompt to start the next session

```text
We're Alex and Lucian, preparing for HACKSTAGE 2026 (Bucharest, build on site from 12 Dec 10:00,
submit 13 Dec 09:00, hard deadline 10:00, 4-min pitch). Read docs/design.md (approved design) and
HACKSTAGE_2026_Handoff_v02_Build_Plan.md (rules, build plan, wireframes, seed content).
Decisions DEC-001 to DEC-018 are closed. Do not reopen them without a concrete reason.

Before 12 Dec we may NOT write project code (rules Art. 5.2): only sketches, content, pitch,
and tool setup. Today's goal: <pick one: finalize seed content | write pitch script + Q&A answers |
refine wireframes | pre-event checklist>.

On 12 Dec: follow §6 of the handoff block by block. Alex owns supabase/, lib/server/, scripts/,
app/demo/, e2e/. Lucian owns app/(fan)/, app/(partner)/, components/, README.md (from 11:00). Follow product rules in §3 exactly.
Live Drop slice must work on production by 15:00.
```

**END OF HANDOFF v02**

---

