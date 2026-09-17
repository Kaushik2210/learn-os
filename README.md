# Learn OS

A gamified, interactive Operating Systems learning platform — from first principles to
interview-ready mastery. Built around the MCA501-2 syllabus (Introduction & System Structure,
Processes & Threads, Synchronization & Deadlocks, Memory/File/I/O Management, Virtualization &
Security) plus a dedicated Interview Prep track.

Every unit pairs a concept explainer with a hand-built, interactive simulation — step through a
CPU scheduler, resolve a deadlock graph, watch page replacement algorithms fault in real time —
not static diagrams. No sign-up, no account: open a unit and start. XP, streaks, and badges are
tracked entirely in your browser's local storage.

## Stack

- **Next.js 16** (App Router) + TypeScript + Tailwind CSS v4
- **Framer Motion** for all simulation and UI animation
- **Vitest** for unit-testing the gamification engine and simulation algorithms

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). There's no backend or environment setup —
the app is fully static/client-driven, and progress persists per-browser via `localStorage`.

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
    localProgress.ts  Browser-local progress store (no server, no accounts)
  simulations/    Pure algorithm logic backing the visualizations (unit-tested)
```
