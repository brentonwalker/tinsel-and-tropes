# Adding a New Season Pack

**Tinsel & Tropes** is architected so new seasonal genres plug in without rewriting the engine or UI. Follow this 6-step checklist when implementing a v2 pack (e.g. `autumn-harvest`, `spring-wedding`, `summer-coastal`, or `cozy-mystery`):

## Checklist

1. **Create the Pack Data Module** (`src/lib/season-packs/<pack-id>.ts`)
   - Implement the `SeasonPack` interface from `src/lib/season-packs/types.ts` with `available: true`.
   - Author non-cliché `seedTables` (towns, mottos, landmarks, festivals, title templates, tiered wardrobes/magic/fiancé schemes, flaws, secret talents, anecdotes, misunderstandings, exec notes, 16+ bingo tropes, and 2 tone-stratified cold-read script templates).
2. **Register the Pack** (`src/lib/season-packs/index.ts` & `upcoming.ts`)
   - Swap the pack's entry in `SEASON_PACKS` from `UPCOMING_PACKS` to your new module and remove its stub from `UPCOMING_PACKS`.
3. **Activate CSS Theme Tokens** (`src/styles/tokens.css`)
   - Verify/refine the `[data-season="<pack-id>"]` custom property block (`--accent-primary`, `--accent-secondary`, `--accent-gold`, poster plate gradients, theater colors).
   - Ensure `StudioWorkspace.tsx` syncs `document.documentElement.dataset.season = levers.seasonPackId` when switching packs.
4. **Add Poster Artwork & Matcher** (`public/posters/` & `src/lib/posters.ts`)
   - Add 2:3 poster illustrations (painterly images or twilight SVGs) under `public/posters/`.
   - Add crisis/archetype matching cases in `getMatchedPoster()` and seasonal art direction in `buildNanoBananaPosterPrompt()`.
5. **Add Trope-Reactive Slider Nuances** (`src/lib/trope-nuance.ts`)
   - Add pack-specific slider labels, endpoint tags, and `effectHint` copy for the new protagonist, love interest, and crisis IDs.
6. **Enable the Pill in the Masthead** (`src/components/chrome/SeasonSwitcher.tsx`)
   - Wire `onSelectPack` so clicking an available pack updates `levers.seasonPackId` and rolls a fresh flagship pitch for that season.
   - Keep pill labels short (1 word, e.g. `Autumn`, `Spring`, `Summer`, `Mystery`) so the masthead never overflows at `1280px`.

## Verify
```bash
npx tsc --noEmit && npm run lint && npm run build
```
