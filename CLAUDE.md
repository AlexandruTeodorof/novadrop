# Novadrop — Claude Code rules

## Folder ownership

```
app/(fan)/            Lucian: fan screens            (/, /feed, /drop/[id], /code, /me)
app/(partner)/        Lucian: partner screens        (/p, /p/compose, /p/codes)
app/demo/ana/route.ts Alex:   seeded Ana login
components/           Lucian: shared UI (shadcn/ui)
e2e/                  Alex:   Playwright specs
lib/contract.ts       SHARED: types + reason unions only, no functions
lib/server/actions.ts Alex:   the ONLY module screens import ('use server'); returns mocks first, bodies replaced in place
lib/server/           Alex:   Supabase server client, db.types.ts
supabase/migrations/  Alex:   schema, functions, RLS
scripts/demo-reset.ts Alex:   demo:reset
README.md             Lucian: includes the AI-disclosure section
```

**Do not edit files outside the folders owned by your name. If a change is needed elsewhere, stop and tell me.**

## Security

- Never put secrets in client code. Never write to tables from the browser. Use `lib/contract.ts` types.
- Never call database functions with the service-role key from server actions; use the user's session client. Service role only in `scripts/demo-reset.ts` and `app/demo/ana`.
- `SUPABASE_SERVICE_ROLE_KEY` and `DEMO_KEY` are server-only. Nothing secret uses the `NEXT_PUBLIC_` prefix.

## Product rules

Product rules live in `docs/handoff.md` §3. Follow them exactly.

## Working rules

- Shared files (`lib/contract.ts`, `package.json`, config) change only after saying so out loud.
- Schema changes only through `supabase/migrations/*.sql`, never the dashboard. Migrations only add (no rename, no drop).
- Run `supabase gen types typescript` into `lib/server/db.types.ts` after each migration.
- Screens import only `lib/server/actions.ts` ('use server'). Unknown database results map to `{ error: 'unknown' }`.
- Every screen footer says "Demo — fictional partners and artists".
- All wall-clock times formatted with `timeZone: 'Europe/Bucharest'`.
- Pinks: **#FF5CA8** (buttons), **#FF85C2** (borders). Never the old pinks.
- Icons: Lucide only.
- No real venue or brand names anywhere.
