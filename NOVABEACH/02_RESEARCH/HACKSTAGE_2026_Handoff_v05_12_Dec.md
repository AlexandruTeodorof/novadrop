# HACKSTAGE 2026 — Handoff v05: 12 December (Build Day)

**Written:** 11 Dec 2026 (evening). **For:** Alex + Lucian.

**Start the session with:** "Read HACKSTAGE_2026_Handoff_v05_12_Dec.md — it's build day."

**The build plan is v02 §6.** This file is what changed on 11 Dec and what to do first.

---

## Deadlines

- **Submit:** 13 Dec 09:00. **Hard deadline 10:00 (Art. 5.5).**
- **Live Drop slice on production:** by 15:00.
- **All tests pass:** by 20:30.
- **Two clean rehearsals + fallback video:** by 22:00.

---

## Decided on 11 Dec

### Four gaps (all approved, written into v02)

| Gap | Decision |
|-----|----------|
| Partner sign-in has no screen | P0: one page, email + password |
| Fan sees after their code is used | "Used. Enjoy!" on the code screen (F4) |
| Challenge card doesn't say what to do | Tap the card for instructions and the partner's zone |
| Partner can't sign out | Small "Sign out" link at the bottom of P1 |

### Stage roles and challenge changed

| | Old (v04) | New (v05) |
|---|-----------|-----------|
| **Alex** | Presenter, holds Ana's phone | Presenter, holds the **partner phone** (Forno → switches to Dance Dome) |
| **Lucian** | Navigator, holds the partner phone | Navigator, holds **Ana's phone**, does **Copy the Move live on stage** |
| **On-stage challenge** | Fastest Slice (Forno, 100 pts) | **Copy the Move** (Dance Dome, 100 pts) |

One partner phone, one fan phone. Alex switches Forno → Dance Dome at the 2:10 beat.

### Q&A answers

Written and saved to `docs/qa-answers.md`. Six questions: fraud, GDPR, venue integration, cost, why partners pay, coupon-app difference.

### Lucian's content

Deferred to today. Seed content text is in v02 §7. Pitch script, slide outline and 3D render: Lucian works on these during the build, latest in the 20:30 block.

---

## First hour (10:00-11:00)

**Alex:**
1. Create the GitHub repo from the `with-supabase` Next.js starter
2. Deploy to Vercel, link Supabase
3. Add `CLAUDE.md` (copy from v02 §5.2), `docs/` (design.md + plan-only part of v02 as `docs/handoff.md`), `lib/contract.ts`, `lib/server/actions.ts` (mock bodies), README AI-disclosure stub
4. Raise the anonymous sign-in rate limit
5. Turn off Deployment Protection for previews (or create a bypass token for Playwright)
6. Check `/model` — `.claude/settings.local.json` may have an older model

**Lucian:**
1. Install shadcn/ui, set up the theme and mobile layout
2. Check the 3 test phones open the production URL
3. Redraw the logo and drop symbol (30 min max), unless the organizers OK'd the existing one at check-in. If running late: plain "NOVADROP" text, redraw in the 20:30 block

**Done when:** production URL opens on all phones, Lucian's laptop runs the app.

---

## Ask at check-in (before you sit down)

- Does building with Claude meet the "AI is required" rule? If not, we need a small AI feature.
- Can we use the logo we designed, or should we redraw it?
- Can our demo phones use the venue Wi-Fi? (Default: mobile data, Art. 5.8.)
- Is a projector or phone-mirroring cable available?

---

## Watch out

- **No NIBIRU** in the app, pitch, repo or slides.
- Old files (v01, v03, v02 after "# Eng Review") stay out of the repo.
- Only the plan part of v02 (everything before "# Eng Review") goes into `docs/handoff.md`.
- Pinks: **#FF5CA8** (buttons), **#FF85C2** (borders). Never the old ones.
- Icons: Lucide only.
- Both phones on **mobile data** on stage.

---

## If we finish early

Ranked by demo impact per hour (details in `BACKLOG.md`):

1. **Venue screen** (~1h) — `/venue` page on the projector
2. **Live numbers in the pitch** (~15 min) — read stats during the demo
3. **Leave-behind one-pager** (~45 min) — for the organizer
4. **Schematic map** (2-3h, only if green by 19:00)

---

## Build day is done when

Everything in v02 §9 passes, two clean 4-minute rehearsals are recorded, the fallback video exists, and submission materials are ready for 09:00.
