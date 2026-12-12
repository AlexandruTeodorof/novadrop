# Novadrop

The festival experience app — built at HACKSTAGE 2026, Bucharest.

Novadrop connects festival partners (food, games, activities) with fans through live drops, challenges and rewards.

## Run locally

```bash
npm install
cp .env.example .env.local  # fill in Supabase keys
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Libraries and fonts

| Category | Package | Purpose |
|----------|---------|---------|
| Framework | `next` (16.x) | React meta-framework (App Router) |
| UI | `react`, `react-dom` (19.x) | Component rendering |
| Database | `@supabase/supabase-js`, `@supabase/ssr` | Supabase client + server-side auth |
| AI | `ai` (4.x), `@ai-sdk/openai`, `@ai-sdk/anthropic`, `@ai-sdk/google` | Vercel AI SDK — multi-provider LLM calls |
| Validation | `zod` | Schema validation |
| Primitives | `@radix-ui/react-checkbox`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-label`, `@radix-ui/react-slot` | Accessible headless UI components |
| Styling | `tailwindcss`, `tailwind-merge`, `clsx`, `class-variance-authority`, `tailwindcss-animate` | Utility-first CSS + variant helpers |
| Theming | `next-themes` | Light/dark mode |
| Icons | `lucide-react` | Icon library (Lucide only) |
| Dev | `typescript` (5.x), `eslint`, `eslint-config-next`, `postcss`, `autoprefixer` | Type checking, linting, build tooling |

**Font:** Archivo (Google Fonts)

## AI disclosure

This project was built during HACKSTAGE 2026 (12-13 December 2026) using AI-assisted development with Claude Code (Anthropic). AI was used for:

**Development assistance:**
- Code generation and pair programming
- Database schema design assistance
- Test writing
- Code review

**In-product AI features (Vercel AI SDK + OpenAI):**
- **Crowd Intelligence** — GPS-based density tracking aggregates fan locations into zone heatmaps; the AI detects hotspots and dispatches dispersal quests to quieter zones
- **AI Narrator** — generates live festival commentary from real-time event data, displayed on the venue screen
- **Partner Advisor** — answers partner questions about optimal launch timing, pricing, and drop strategy
- **Drop Title Composer** — suggests catchy drop titles from a description

All AI features use a BYOK (Bring Your Own Key) pattern — fans and partners can connect their own API key. A system fallback key is used when no personal key is set.

All code was reviewed and approved by the team before committing. The product concept, design, user flows and business rules are original work by the team.

**Team:** Alex Teodorof, Lucian (navigator)
