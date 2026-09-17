# Learn OS

A gamified, interactive Operating Systems learning platform — from first principles to
interview-ready mastery. Built around the MCA501-2 syllabus (Introduction & System Structure,
Processes & Threads, Synchronization & Deadlocks, Memory/File/I/O Management, Virtualization &
Security) plus a dedicated Interview Prep track.

Every unit pairs a concept explainer with a hand-built, interactive simulation — step through a
CPU scheduler, resolve a deadlock graph, watch page replacement algorithms fault in real time —
not static diagrams. Progress is tracked with XP, levels, streaks, and unlockable badges, backed
by a live leaderboard.

## Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS v4
- **Framer Motion** for all simulation and UI animation
- **Supabase** (Postgres + Auth) for accounts, progress, and the leaderboard
- **Vitest** for unit-testing the gamification engine and simulation algorithms

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Supabase setup (required for auth, XP, and the leaderboard)

1. Create a project at [supabase.com](https://supabase.com).
2. Run [`supabase/schema.sql`](supabase/schema.sql) in the project's SQL editor.
3. Copy `.env.local.example` to `.env.local` and fill in your project's URL and anon key.

Without Supabase configured, the app still runs fully in guest mode — every lesson, simulation,
and quiz works, XP just won't persist.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run test` | Run the Vitest suite |
| `npm run lint` | Run ESLint |

## Project structure

```
src/
  app/            Routes (App Router)
  components/
    ui/           Shared design-system primitives
    gamification/ XP bar, badges, streaks, skill tree
    lesson/       Concept panel, quiz runner, lesson shell
    viz/          Per-unit interactive simulations, keyed by a registry
  content/
    units/        Typed lesson content, one file per unit
  lib/
    gamification/ Pure XP/level/badge logic (unit-tested)
    supabase/     Client/server Supabase setup
  simulations/    Pure algorithm logic backing the visualizations (unit-tested)
supabase/
  schema.sql      Database schema — tables, RLS policies, leaderboard view
```
