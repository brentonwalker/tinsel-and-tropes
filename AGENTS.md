# AGENTS.md — Tinsel & Tropes

Guidance for AI coding agents working in `brentonwalker/tinsel-and-tropes`.

## Project Overview

**Tinsel & Tropes — The Holiday Pitch Studio** is a cozy-prestige Hallmark movie treatment generator built for solo fun and living-room family play.

- **Live Production URL:** https://tinsel-and-tropes.vercel.app (auto-deploys from `main` via Vercel GitHub integration)
- **Framework:** Next.js 16 (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`) + React 19 + TypeScript
- **Validation & AI:** Zod v4 (`zod`) + Vercel AI SDK (`ai`, `@ai-sdk/google`, `@ai-sdk/openai`)
- **Styling:** Modular **Vanilla CSS** in `src/styles/` (`tokens.css` → `animations.css`) — **do not introduce Tailwind** unless explicitly requested.
- **Icons & Fonts:** `lucide-react`; `Fraunces` (`--font-display`), `Plus Jakarta Sans` (`--font-sans`), and `Courier Prime` (`--font-mono`) via `next/font/google`.

## Architecture Map

- `src/lib/schemas.ts` — Canonical Zod v4 schemas (`MovieLeversSchema`, `MovieTreatmentSchema`, `AiTreatmentPayloadSchema`, `FamilyCastSchema`, `LockedFieldsSchema`).
- `src/lib/season-packs/` — Pluggable Season Pack registry (`types.ts`, flagship `christmas.ts`, v2 preview stubs `upcoming.ts`, `index.ts`).
- `src/lib/engine/` — Deterministic PRNG (`prng.ts`), anti-cliché `StoryBible` builder (`seed-engine.ts`), structurally varied zero-API-key narrative writer (`deterministic-engine.ts`), and LLM prompt compiler (`prompt-builder.ts`).
- `src/lib/trope-nuance.ts` — Context-sensitive slider labels, endpoints, and effect hints that adapt dynamically to the selected Protagonist, Love Interest, and Crisis.
- `src/lib/posters.ts` & `src/lib/poster-export.ts` — Artwork matcher (`/public/posters/`), hidden-by-default Nano Banana / Gemini prompt builder, and `900×1350` composite PNG poster exporter.
- `src/lib/vault.ts` — Client-side `IndexedDB` vault + WebP/JPEG image compressor (`\$0` local storage for saved stories and uploaded Gemini posters).
- `src/app/api/generate/route.ts` — Hybrid `POST /api/generate` route (uses `GOOGLE_GENERATIVE_AI_API_KEY` or `OPENAI_API_KEY` when set, otherwise falls back cleanly to `deterministic-engine.ts`).
- `src/app/api/poster/route.ts` — Optional `GET`/`POST /api/poster` route for live Nano Banana (`gemini-2.5-flash-image`) poster generation when `GOOGLE_GENERATIVE_AI_API_KEY` is configured.
- `src/components/` — `StudioWorkspace.tsx`, `chrome/`, `mixer/`, `dossier/`, `modals/`, `shared/`.

## Hard-Won Guardrails (Do Not Break)

1. **Next.js 16 `cacheComponents` Rules:**
   - **Never** add `export const runtime = 'nodejs'` to API route handlers — it fails builds when `cacheComponents: true` is enabled.
   - **Never** read `searchParams` outside a `<Suspense>` boundary in `src/app/page.tsx`.
2. **Font Loader Rule:**
   - In `src/app/layout.tsx`, `Fraunces` uses `axes: ["opsz"]`; **never** combine `axes` with a static `weight: [...]` array on a variable font.
3. **Product & UX Rules (from User Testing on iPadOS & Desktop):**
   - **No Walls of Text:** Keep the Studio Pitch Dossier chunked into chapters (`Story Arc` · `The Cast` · `Scenes & Script` · `Exec Notes & Bingo` + `Full View` toggle), with expandable character details and a single-scene spotlight switcher.
   - **Couch Mode Word Budget:** Strictly keep every Couch / TV Mode slide **under ~120–150 words** with large, living-room-readable typography.
   - **iPadOS Above-the-Fold Mixer:** Keep `.mixer-rail` constrained to `calc(100dvh - var(--masthead-height) - 32px)` with scrollable `.mixer-body` and pinned `.mixer-footer` so the pitch CTA is always visible without scrolling on iPad landscape (`1024×768` / `1180×820`).
   - **Poster Grid Overlap Prevention:** Keep `.poster-hero` at `align-items: start` and `.poster-plate` constrained to `width: 100%; max-width: 210px;` so the `2 / 3` aspect-ratio plate never stretches horizontally into `.poster-content`.
   - **Story Variety:** Keep `deterministic-engine.ts` rotating across distinct narrative structures (avoid repetitive `(Crisis: ...)` parentheticals) and keep it browser-safe so `StudioWorkspace.tsx` can fall back cleanly if `/api/generate` is unreachable.
   - **Aesthetic Guardrails:** *"Cozy Prestige meets Festive Camp."* Warm cream paper, deep pine, cranberry, brushed gold. No neon/glowing borders, no purple-on-dark gradients, no pulsing headline pills, no over-nested cards.
4. **Modern Web Platform Patterns:**
   - All modals (`TableReadModal`, `ShareModal`, `SavedVaultModal`, `CouchModeOverlay`, mobile Mixer drawer) use native `<dialog>` with `showModal()`, `closedby="any"` plus a Safari pointer-outside fallback, and `overscroll-behavior: contain` on `dialog:modal` and `dialog::backdrop`. Never add manual `role="dialog"` or `aria-modal`.
   - Keep ambient snowfall and decorative animations strictly opted in under `@media (prefers-reduced-motion: no-preference)`.

## Verification Checklist

Run before pushing any change:

```bash
npx tsc --noEmit && npm run lint && npm run build
```

See [docs/SEASON_PACKS.md](docs/SEASON_PACKS.md) for adding new seasons and [docs/ROADMAP.md](docs/ROADMAP.md) for planned features.
