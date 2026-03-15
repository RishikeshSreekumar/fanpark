# NRR & Scenario Tracker — MVP Build Plan

> **Version:** 1.0 | **Status:** Ready for Engineering | **Last Updated:** March 2025  
> **Audience:** Frontend, Backend, DevOps engineers, AI coding agents  
> **Infra cost target:** Domain registration only (~$10–12/year)

---

## 1. Product Overview

The **NRR & Scenario Tracker** is a web-based companion tool for IPL fans. It combines:

1. A real-time standings tracker
2. A plain-English NRR translator (no cricket jargon)
3. An interactive What-If scenario sandbox (runs client-side)

### Core Constraints

- **Zero recurring infrastructure cost.** The only permitted spend is domain registration.
- All NRR calculations run **client-side** — no server computation for the scenario engine.
- Data is **admin-managed** — no live cricket API feed in MVP. Admins update manually within 30 minutes of match end.
- **No native apps** — web only, fully responsive.

---

## 2. Features (MVP Scope)

### Included
| Feature | Description |
|---|---|
| My Team Dashboard | Team selection, filtered standings, qualification status |
| Plain-English NRR Translator | Dynamic banner explaining what a team needs to qualify |
| Match Outcome Scenario Engine | Inflection-point calculator showing every scoreline threshold where rankings change. Client-side only. |
| Social Share Cards | PNG generation + deeplink share URLs with WhatsApp/Instagram OG image unfurling |
| Guest Access | Full feature parity without an account. Team preference stored in `localStorage`. |
| Authenticated Access | Cross-device team preference sync + saved scenario persistence via Supabase Auth |
| Admin UI | Password-protected `/admin` route for entering match results and updating standings |

### Explicitly Out of Scope (MVP)
- Live data feed (standings are manually updated)
- Mid-match real-time updates
- Native mobile apps
- Monetisation
- DLS-aware NRR calculation (flag + disclaimer only)
- Super Over modelling (display disclaimer, exclude from bands)

---

## 3. Tech Stack

| Layer | Technology | Tier / Cost |
|---|---|---|
| Frontend SPA | Next.js 15 (App Router) + TypeScript | — |
| Hosting + CDN | Vercel | Hobby (free) |
| Database | Supabase (Postgres) | Free tier |
| Authentication | Supabase Auth | Included in Supabase |
| DNS + Domain | Cloudflare (free) + Namecheap/Porkbun | ~$10–12/year |
| Analytics | PostHog Cloud | Free (1M events/mo) |
| OG Image Generation | Next.js API route + Satori | Edge (included in Vercel) |
| CI/CD | GitHub + GitHub Actions + Vercel | Free |

### Why Next.js (not Vite/React SPA)
- Deeplink share URLs (`/share/{fixture}/{team}/{band}`) require **SSR** to generate correct Open Graph meta tags — WhatsApp and Instagram cannot unfurl previews without SSR.
- The Next.js API route handles OG image generation at the edge via Satori (no separate Worker needed).
- `generateMetadata` in App Router enables per-route OG tag generation co-located with the page.

### Why Supabase (not Airtable)
- Airtable's free tier has a 5 req/sec rate limit. 50 concurrent fans on match day = HTTP 429 errors.
- Supabase is managed Postgres: 500,000 requests/month on free tier with PgBouncer connection pooling.
- Row Level Security (RLS) enforces auth-gated access at the DB layer, not just in app code.
- Supabase Studio gives admins a spreadsheet-like table view — functionally replaces Airtable for data entry.
- Phase 2 migration is clean: live cricket API writes to the same tables; frontend contract unchanged.

---

## 4. Repository & Project Structure

```
/
├── src/
│   ├── app/                        # Next.js App Router pages
│   │   ├── page.tsx                # Home / My Team Dashboard
│   │   ├── table/page.tsx          # Full standings table
│   │   ├── scenario/page.tsx       # What-If Scenario Engine
│   │   ├── share/[fixture]/[team]/[band]/
│   │   │   ├── page.tsx            # Deeplink page (SSR, OG meta tags)
│   │   │   └── opengraph-image.tsx # Satori OG image route
│   │   └── admin/
│   │       ├── results/page.tsx    # Enter match result
│   │       ├── standings/page.tsx  # Update standings
│   │       ├── fixtures/page.tsx   # Fixture status controls
│   │       └── cache/page.tsx      # Invalidate inflection cache
│   ├── lib/
│   │   └── nrr-engine/
│   │       ├── index.ts            # Core NRR engine (pure TS, no UI deps)
│   │       └── index.test.ts       # 30+ unit tests — MUST pass on every CI run
│   ├── components/                 # Shared UI components
│   ├── hooks/                      # TanStack Query hooks
│   └── types/                      # Shared TypeScript types
├── supabase/
│   ├── migrations/                 # SQL migration files
│   └── seed.sql                    # Seed data for one IPL season
├── .env.local                      # Local environment variables (gitignored)
└── .github/
    └── workflows/
        └── ci.yml                  # lint → type-check → NRR tests → build
```

---

## 5. Database Schema

All data lives in **Supabase Postgres**. Use `decimal(6,4)` for all NRR values.

### 5.1 Core Tables

#### `teams`
Static for the season. One row per IPL franchise.
```sql
CREATE TABLE teams (
  team_id   TEXT PRIMARY KEY,   -- e.g. "CSK", "MI"
  name      TEXT NOT NULL,
  short_name TEXT NOT NULL,
  color_hex TEXT               -- Primary brand colour for UI
);
```

#### `fixtures`
One row per scheduled match. Admin creates at season start, updates status after completion.
```sql
CREATE TABLE fixtures (
  fixture_id    TEXT PRIMARY KEY,   -- e.g. "IPL2025-M34"
  team_a_id     TEXT REFERENCES teams(team_id),
  team_b_id     TEXT REFERENCES teams(team_id),
  match_date    TIMESTAMPTZ NOT NULL,
  venue         TEXT,
  status        TEXT DEFAULT 'scheduled',  -- scheduled | completed | abandoned | dls_affected
  result_entered BOOLEAN DEFAULT FALSE
);
```

#### `match_results`
One row per completed match. Admin enters raw scorecard data.
```sql
CREATE TABLE match_results (
  result_id     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fixture_id    TEXT REFERENCES fixtures(fixture_id),
  winning_team_id TEXT REFERENCES teams(team_id),
  losing_team_id  TEXT REFERENCES teams(team_id),
  win_type      TEXT,          -- "runs" | "wickets" | "tie" | "super_over"
  win_margin    INTEGER,
  team_a_runs   INTEGER,
  team_a_overs  DECIMAL(5,1),
  team_a_allout BOOLEAN DEFAULT FALSE,
  team_b_runs   INTEGER,
  team_b_overs  DECIMAL(5,1),
  team_b_allout BOOLEAN DEFAULT FALSE,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);
```

#### `standings`
One row per team. Admin updates after each match with cumulative NRR components.
```sql
CREATE TABLE standings (
  team_id              TEXT PRIMARY KEY REFERENCES teams(team_id),
  points               INTEGER DEFAULT 0,
  matches_played       INTEGER DEFAULT 0,
  wins                 INTEGER DEFAULT 0,
  losses               INTEGER DEFAULT 0,
  no_results           INTEGER DEFAULT 0,
  runs_scored_total    INTEGER DEFAULT 0,
  overs_faced_total    DECIMAL(7,1) DEFAULT 0,
  runs_conceded_total  INTEGER DEFAULT 0,
  overs_bowled_total   DECIMAL(7,1) DEFAULT 0,
  nrr                  DECIMAL(6,4) DEFAULT 0,
  rank                 INTEGER,
  qualification_status TEXT,   -- "qualified" | "eliminated" | "contention" | null
  updated_at           TIMESTAMPTZ DEFAULT NOW()
);
```

### 5.2 New Tables (not in PRD — required for MVP)

#### `calculated_match_results`
NRR audit trail. Pre-computed NRR delta per team per match.
```sql
CREATE TABLE calculated_match_results (
  calc_id       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fixture_id    TEXT REFERENCES fixtures(fixture_id),
  team_id       TEXT REFERENCES teams(team_id),
  nrr_before    DECIMAL(6,4),
  nrr_after     DECIMAL(6,4),
  nrr_delta     DECIMAL(6,4),
  runs_scored   INTEGER,
  overs_faced   DECIMAL(5,1),
  runs_conceded INTEGER,
  overs_bowled  DECIMAL(5,1),
  computed_at   TIMESTAMPTZ DEFAULT NOW()
);
```

> **Validation rule:** On every admin save to `standings`, a Supabase DB function must assert that `standings.nrr` matches the value derived from summing all `calculated_match_results` rows for that team. A mismatch triggers a Supabase webhook → email alert.

#### `inflection_point_cache`
Caches deterministic inflection-band calculations. Cache key = `(fixture_id + standings_hash)`.
```sql
CREATE TABLE inflection_point_cache (
  cache_id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  fixture_id      TEXT,
  standings_hash  TEXT,        -- SHA-256 of standings JSON snapshot
  winning_team_id TEXT,
  margin_mode     TEXT,        -- "runs" | "wickets"
  bands_json      JSONB,       -- Full serialised InflectionBand[] array
  computed_at     TIMESTAMPTZ DEFAULT NOW(),
  hit_count       INTEGER DEFAULT 0
);
```

**Cache invalidation:** When admin updates standings, the `standings_hash` changes, making prior entries stale automatically. A nightly `pg_cron` job cleans old entries (available on Supabase free tier).

### 5.3 User Tables (RLS enforced)

#### `user_preferences`
```sql
CREATE TABLE user_preferences (
  user_id     UUID PRIMARY KEY REFERENCES auth.users(id),
  team_id     TEXT REFERENCES teams(team_id),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);
-- RLS: users can only read/write their own row
```

#### `saved_scenarios`
```sql
CREATE TABLE saved_scenarios (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID REFERENCES auth.users(id),
  fixture_id      TEXT,
  winning_team_id TEXT,
  band_number     INTEGER,
  label           TEXT,
  saved_at        TIMESTAMPTZ DEFAULT NOW()
);
-- RLS: users can only read/write their own rows
```

---

## 6. NRR Calculation Engine

> **Critical:** This is the product's core IP. Build and fully test this module **before any UI work begins**. It must have zero UI dependencies, zero network calls, and zero side effects.

### 6.1 Module Location
```
src/lib/nrr-engine/index.ts
```

### 6.2 TypeScript Interface
```typescript
// src/lib/nrr-engine/index.ts

export type TeamStanding = {
  team_id: string;
  points: number;
  runs_scored_total: number;
  overs_faced_total: number;
  runs_conceded_total: number;
  overs_bowled_total: number;
  nrr: number;
};

export type RankedTeam = TeamStanding & { rank: number };

export type InflectionBand = {
  margin_min: number;
  margin_max: number | null;  // null = open-ended e.g. "35+ runs"
  standings_snapshot: RankedTeam[];
};

export function computeInflectionBands(
  standings: TeamStanding[],
  winning_team_id: string,
  losing_team_id: string,
  margin_mode: "runs" | "wickets"
): InflectionBand[]

export function computeNRR(standing: TeamStanding): number

export function hashStandings(standings: TeamStanding[]): string
```

### 6.3 NRR Formula Rules

```
NRR = (runs_scored_total / overs_faced_total) - (runs_conceded_total / overs_bowled_total)
```

| Scenario | Rule |
|---|---|
| Team all-out | Use `20.0` as overs denominator regardless of actual overs faced |
| Wins by runs | Winning team uses `20.0` overs as denominator; losing team uses actual overs (or `20.0` if all-out) |
| Wins by wickets | Winning team uses actual overs used as denominator |
| Tied match | NRR-neutral — no delta applied |
| DLS-affected match | Flag with disclaimer. **Do not run inflection-point engine.** |
| Super Over | Display "Tied — Super Over not modelled". Exclude from band calculations. |
| Runs mode sweep cap | Maximum 200 runs |
| Wickets mode sweep cap | Maximum 10 wickets |
| Equal NRR tiebreak | Resolve by head-to-head record per IPL tiebreaker rules |

### 6.4 Test Requirements

Minimum **30 unit test cases** covering:
- Runs win (normal)
- Wickets win (normal)
- Batting team all-out
- Bowling team all-out
- DLS flag (no bands computed)
- Super Over (disclaimer only)
- Tied match (NRR-neutral)
- Head-to-head tiebreak
- Edge cases: 1-run win, 1-wicket win, maximum margin caps
- At least **3 full match scenarios** manually verified by a cricket domain expert

> **CI rule:** NRR engine unit tests MUST pass on every CI run. No merge to `main` is permitted if they fail.

---

## 7. Key Frontend Components

### 7.1 Libraries
| Library | Purpose |
|---|---|
| TypeScript | Mandatory. NRR engine requires type safety for 4-decimal-place arithmetic. |
| TanStack Query (React Query) | Data fetching, caching, background refresh, stale-data banner logic |
| Tailwind CSS | Utility-first responsive layout |
| html2canvas | Client-side PNG generation for share card (targets hidden off-screen div) |
| Satori | Server-side OG image generation (1200×630 PNG at edge, in Next.js API route) |

### 7.2 Pages & Routes

| Route | Component | Notes |
|---|---|---|
| `/` | My Team Dashboard | Team selector, filtered standings, NRR Translator banner |
| `/table` | Full Standings Table | All 10 teams, NRR, qualification status |
| `/scenario` | What-If Scenario Engine | Band tabs, winner/loser toggle, runs/wickets mode toggle |
| `/share/[fixture]/[team]/[band]` | Deeplink page | SSR — generates OG meta tags |
| `/share/[fixture]/[team]/[band]/opengraph-image` | Satori OG image | Edge-rendered 1200×630 PNG |
| `/admin/results` | Match result entry | Admin only. Completable in <3 minutes. |
| `/admin/standings` | Standings updater | Inline editable, auto-calculates NRR |
| `/admin/fixtures` | Fixture status | Read-only list with status controls |
| `/admin/cache` | Cache manager | View and manually invalidate cache entries |

### 7.3 Stale Data Banner
Use TanStack Query's `dataUpdatedAt` to surface a "Last updated X minutes ago" warning. Trigger a prominent warning banner if data is more than 90 minutes old.

---

## 8. Authentication

### Auth Model
| User type | Access | Storage |
|---|---|---|
| Guest | Full access to all features | Team preference in `localStorage` |
| Signed-in | Full access + cross-device sync + saved scenarios | Supabase `user_preferences` and `saved_scenarios` tables |

### Rules
- "Continue as Guest" must **always** be visible. Account creation is prompted, never mandatory.
- Supabase Auth issues a JWT. RLS policies enforce users can only read/write their own rows.
- Supported sign-in methods: Google OAuth + email/password.
- Admin access: `role` column in `auth.users` set to `admin`. Admin routes check this role server-side.

---

## 9. Share Card & Deeplink Architecture

### Two Sharing Modes

| Mode | Trigger | Output | Use case |
|---|---|---|---|
| PNG download | User taps "Share" in app | 1080×1080 PNG via `html2canvas` | WhatsApp image share, Instagram story, direct download |
| Deeplink URL | User taps "Copy Link" | `/share/{fixture}/{team}/{band}` | Rich preview unfurl in WhatsApp, Twitter, Telegram |

### Deeplink Flow
1. User copies link → `/share/IPL2025-M34/CSK/band-2`
2. WhatsApp crawls the URL for OG meta tags
3. Next.js App Router SSR generates `og:title`, `og:description`, `og:image`
4. `og:image` points to the same route's `opengraph-image.tsx` handler
5. Satori renders a 1200×630 PNG at the edge, reading from `inflection_point_cache`
6. On cache miss: compute on the fly, write result back to cache

```typescript
// app/share/[fixture]/[team]/[band]/opengraph-image.tsx
// → Next.js ImageResponse using Satori
// → reads from inflection_point_cache in Supabase
// → falls back to computing on cache miss, writes result back
// No separate Worker. No separate service. One Next.js route.
```

---

## 10. Admin Layer

### Admin UI Pages
All routes under `/admin` are protected by Supabase Auth admin role check.

| Route | Purpose | SLA |
|---|---|---|
| `/admin/results` | Enter match result: winning team, win type, margin, both teams' runs and overs, all-out flags | Completable in <3 minutes |
| `/admin/standings` | Verify auto-calculated NRR deltas, confirm and publish | <30 min of match end |
| `/admin/fixtures` | Update fixture status (scheduled → completed / abandoned / dls_affected) | — |
| `/admin/cache` | View and manually invalidate `inflection_point_cache` entries | On demand |

### Post-Match Update Workflow (SLA: within 30 min of match end)

1. Open `/admin/results` → enter winning team, win type, margin, both teams' scores and overs, all-out flags → Submit
2. System auto-updates `fixtures.status` = `completed` and `result_entered` = `true`
3. Open `/admin/standings` → verify auto-calculated NRR deltas → confirm and publish (rank and `qualification_status` update)
4. Open the frontend → confirm NRR Translator banner and Scenario Engine reflect updated data

> **Fallback:** Supabase Studio is available as a backup admin interface. Admins can be given direct Studio access for emergency edits without the custom admin UI.

---

## 11. Environment Variables

| Variable | Scope | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Client + server | Public — safe to expose |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client + server | Public — Supabase RLS enforces access |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only (API routes) | **Secret — never expose to client** |
| `NEXT_PUBLIC_POSTHOG_KEY` | Client | Public — PostHog project key |
| `ADMIN_SECRET` | Server only | Simple secret for admin route access |

---

## 12. CI/CD Pipeline

```yaml
# .github/workflows/ci.yml
# Triggered on: push to main after PR merge

steps:
  - lint          # ESLint
  - type-check    # tsc --noEmit
  - test          # NRR engine unit tests (30+ cases) — MUST PASS
  - build         # next build
```

### Deployment Flow

| Event | Action | Environment |
|---|---|---|
| Push to any branch | Vercel preview deployment | Preview URL (unique per branch) |
| PR opened | Vercel posts preview URL as PR comment | Preview URL |
| Merge to `main` + CI passes | Vercel auto-deploys to production | Production (custom domain) |

---

## 13. Analytics (PostHog)

PostHog Cloud free tier: 1 million events/month, session replay, funnel analysis.  
All instrumentation is **client-side only** — no server-side tracking in MVP.

### 8 Required Events (from PRD)
Instrument all 8 events defined in the PRD. Key events include:
- Team selected
- Scenario Engine opened
- Band tab clicked
- Share card generated (PNG)
- Deeplink copied
- Sign-in initiated
- Guest mode chosen
- Scenario saved (authenticated users only)

---

## 14. Build Sequence (6 Sprints)

Work in this order. Do not start UI before the NRR engine has passing tests.

### Sprint 1 — NRR Engine + DB Schema
**Deliverable:** Pure TS NRR module with 30+ passing unit tests. Supabase schema created with seed data for one IPL season.  
**Dependencies:** Domain registered, Supabase project created.

Tasks:
- [ ] Implement `computeNRR()`, `computeInflectionBands()`, `hashStandings()` in `src/lib/nrr-engine/index.ts`
- [ ] Write 30+ unit tests covering all match states
- [ ] Domain expert review of at least 3 manually computed scenarios
- [ ] Create all Supabase tables with migrations (see Section 5)
- [ ] Write seed data for all 10 IPL 2025 teams and fixtures
- [ ] Configure GitHub Actions CI to run NRR tests

### Sprint 2 — Data Layer + Admin UI
**Deliverable:** Supabase RLS policies. `/admin` routes for match result entry and standings update. Inflection-point cache table.  
**Dependencies:** Sprint 1 complete.

Tasks:
- [ ] Configure Supabase RLS on all tables
- [ ] Set up Supabase Auth with Google OAuth + email/password
- [ ] Build `/admin/results` form
- [ ] Build `/admin/standings` inline-editable table with auto-NRR calculation
- [ ] Build `/admin/fixtures` status controls
- [ ] Build `/admin/cache` viewer
- [ ] Write DB validation function (NRR consistency check + webhook alert)
- [ ] Set up `pg_cron` for nightly cache cleanup

### Sprint 3 — Core Fan UI
**Deliverable:** Team selection, My Team dashboard, Plain-English Translator banner, Full Table view. Supabase Auth (Google OAuth + guest).  
**Dependencies:** Sprint 2 complete.

Tasks:
- [ ] Implement team selector (guest: `localStorage`; authenticated: `user_preferences`)
- [ ] Build My Team Dashboard page
- [ ] Build NRR Translator banner logic
- [ ] Build Full Standings Table page
- [ ] Implement stale-data banner (TanStack Query `dataUpdatedAt`)
- [ ] Integrate Supabase Auth flow (Google OAuth + email + guest)
- [ ] Set up PostHog and instrument first events

### Sprint 4 — Scenario Engine UI
**Deliverable:** What-If sandbox with band tabs, winner toggle, margin mode toggle, rank movement indicators. Cache read/write integrated.  
**Dependencies:** Sprint 3 complete.

Tasks:
- [ ] Build Scenario Engine page layout
- [ ] Wire up `computeInflectionBands()` from NRR engine
- [ ] Implement band tabs rendering
- [ ] Implement winner toggle and runs/wickets mode toggle
- [ ] Implement rank movement indicators per band
- [ ] Read from `inflection_point_cache` before computing; write on cache miss
- [ ] Handle DLS flag (display disclaimer, disable engine)
- [ ] Handle Super Over (display disclaimer only)
- [ ] Implement save scenario for authenticated users

### Sprint 5 — Share + Deeplink
**Deliverable:** html2canvas PNG share. Deeplink URL generation. Next.js OG image route with Satori. Web Share API on mobile, download fallback on desktop.  
**Dependencies:** Sprint 4 complete.

Tasks:
- [ ] Build hidden off-screen share card div (mirrors scenario band card)
- [ ] Implement html2canvas PNG generation (1080×1080)
- [ ] Implement Web Share API with download fallback
- [ ] Build `/share/[fixture]/[team]/[band]/page.tsx` with SSR OG meta tags
- [ ] Build `opengraph-image.tsx` Satori route (1200×630 PNG)
- [ ] Wire `opengraph-image.tsx` to read from `inflection_point_cache`, compute on miss
- [ ] Validate WhatsApp + Telegram + Twitter unfurl behaviour

### Sprint 6 — Analytics + QA + Launch
**Deliverable:** PostHog event instrumentation (all 8 events). Cross-browser testing. Domain + Cloudflare DNS configured. Production deployment.  
**Dependencies:** Sprint 5 complete.

Tasks:
- [ ] Complete PostHog instrumentation for all 8 events
- [ ] Session replay audit on Scenario Engine navigation
- [ ] Cross-browser testing: iOS Safari, Android Chrome, desktop Chrome/Firefox
- [ ] Visual regression test for PNG share card output
- [ ] Integration test for post-match admin update workflow end-to-end
- [ ] Register domain (Namecheap or Porkbun, `.in` TLD preferred)
- [ ] Configure Cloudflare DNS, point to Vercel
- [ ] Configure all production environment variables in Vercel
- [ ] Final production deployment and smoke test

---

## 15. Cost Summary

| Service | Plan | Monthly | Annual | Risk |
|---|---|---|---|---|
| Domain (Namecheap/Porkbun) | Standard | $0 | ~$10–12 | Low |
| Cloudflare DNS + proxy | Free forever | $0 | $0 | None |
| Vercel hosting | Hobby (free) | $0 | $0 | Medium — pricing history |
| Supabase DB + Auth + Storage | Free tier | $0 | $0 | Medium — inactivity pause |
| PostHog analytics | Free (1M events/mo) | $0 | $0 | Low |
| GitHub | Free | $0 | $0 | None |
| **Total** | | **$0/month** | **~$10–12/year** | |

### Known Risks
- **Supabase inactivity pause:** Free tier pauses projects after 7 days of inactivity and may delete after 90 days. For an IPL-season product (active April–May), manually keep alive in off-season or upgrade to Pro ($25/month).
- **Vercel free tier:** Pricing has changed historically. Migration path: Cloudflare Pages with `@cloudflare/next-on-pages` adapter (free) or $5/month VPS.

---

## 16. Phase 2 Upgrade Path

The MVP architecture is designed so Phase 2 **replaces data sources, not the application**.

| Phase 2 Feature | What changes | What stays the same |
|---|---|---|
| Live data feed (cricket API) | A Supabase Edge Function or cron job fetches from CricAPI and writes to the same `standings` and `match_results` tables | Frontend data contract, NRR engine, all UI |
| Live mid-match scenario engine | Scenario Engine reads a `live_state` flag and uses current over/run values instead of pre-match state | Inflection-point algorithm, all band rendering logic |
| Multi-match scenario chaining | Engine extended to accept an array of fixture outcomes; each feeds the next as starting standings state | Core NRR calculation functions |
| Private prediction lobbies | New Supabase tables: `lobbies`, `lobby_members`, `lobby_predictions`. New pages in Next.js. | All existing features untouched |
| Push notifications | Supabase Realtime + web push (VAPID keys). New Edge Function for push dispatch. | Frontend app, all existing features |
| Monetisation (freemium) | Stripe integration. New RLS policies for premium-only features. | All MVP features remain free |

**Phase 2 cost trigger:** When live cricket API is added (CricAPI, Cricbuzz), that data feed will be the first non-trivial line item. Also budget Supabase Pro ($25/month) at Phase 2 to eliminate inactivity pause risk.

---

## 17. Open Questions (Decisions Required Before Build)

| Question | Owner | Deadline |
|---|---|---|
| IPL team logo licensing — can official logos be used in the app and on OG share cards? If not, custom illustrated icons must be ready at launch. | Product + Legal | Before Sprint 3 UI build begins |
| Admin team onboarding — who are the 2–3 admins and how quickly can they learn the post-match update workflow? Affects QA scope. | Product | Before Sprint 6 launch |
| Supabase off-season plan — upgrade to Supabase Pro ($25/month) after IPL 2025 season, or manually keep alive? | Product + Finance | End of IPL 2025 season |
| Phase 2 data source — CricAPI vs Cricbuzz API vs proprietary scraping pipeline? Cost and ToS evaluation needed before Phase 2 scoping. | Engineering Lead | Phase 2 kickoff |
| DLS recalculation priority — implement DLS-aware NRR before or alongside the live data feed in Phase 2? | Product + Engineering | Phase 2 scoping |

---

*This plan supersedes all prior architecture discussions. Any changes to technology choices or scope must be approved by the Engineering Lead and reflected here before implementation begins.*
