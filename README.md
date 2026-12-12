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
| QR | `qrcode.react` | QR code generation for challenge/drop codes |
| QR Scanner | `html5-qrcode` | Camera-based QR code scanning |
| 3D | `model-viewer` (CDN) | Interactive 3D venue map |
| Dev | `typescript` (5.x), `eslint`, `eslint-config-next`, `postcss`, `autoprefixer` | Type checking, linting, build tooling |
| Dev | `@gltf-transform/cli` | 3D model compression (Draco) |
| Testing | `@playwright/test` | End-to-end browser tests |

**Font:** Archivo (Google Fonts)

## AI disclosure

This project was built during HACKSTAGE 2026 (12-13 December 2026) using AI-assisted development with Claude Code (Anthropic). AI was used for:

**Development assistance:**
- Code generation and pair programming
- Database schema design assistance
- Test writing
- Code review

**In-product AI features (Vercel AI SDK + OpenAI gpt-4o-mini):**
- **Experience Recap** — "My Festival Story" generates a personalized narrative of a fan's festival experience (challenges done, deals claimed, tier, interests)
- **Event Pulse** — "My Event Pulse" gives partners actionable recommendations based on their drop performance and crowd density
- **Crowd Intelligence** — GPS-based density tracking aggregates fan locations into zone heatmaps; the AI detects hotspots and dispatches dispersal quests to quieter zones
- **AI Narrator** — generates live festival commentary from real-time event data, displayed on the venue screen
- **Drop Title Composer** — suggests catchy drop titles from a description

All AI features are powered by a server-side API key (OpenAI, with Anthropic and Google as fallbacks). AI-generated content is labeled in the UI.

All code was reviewed and approved by the team before committing. The product concept, design, user flows and business rules are original work by the team.

**Team:** Alex Teodorof, Lucian (navigator)
