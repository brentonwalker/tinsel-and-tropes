# Tinsel & Tropes — The Holiday Pitch Studio

A modern, cozy-prestige Hallmark movie treatment generator built with **Next.js 16 (App Router)**, **TypeScript**, **Zod**, and modular **Vanilla CSS**.

Live app: https://tinsel-and-tropes.vercel.app

## Features

- **Writers' Room Mixer:** Dial Protagonist, Love Interest, Holiday Crisis, Satire Level (*Cozy* / *Self-Aware* / *Unhinged*), and **trope-reactive intensity sliders** that dynamically adapt their labels and story nuances to your chosen tropes.
- **Lock & Reroll:** Pin a favorite Movie Title, Protagonist, Love Interest, or Crisis and spin the rest of the pitch while preserving canon continuity.
- **Cast Your Family:** Plug real family/friend/pet names into the ensemble with `FAMILY CAST` badges woven through the poster, bios, beat sheet, and cold-read script.
- **Chunked Studio Pitch Dossier:** Browse one crisp chapter at a time (`Story Arc` · `The Cast` · `Scenes & Script` · `Exec Notes & Bingo`, plus a `Full View` toggle).
- **9-Slide Couch / TV Presentation Mode:** High-contrast living-room deck (< 120 words per slide) with keyboard navigation (`1`–`9`, arrows, `Space`, `Esc`) and an interactive **Greenlight Vote**.
- **Table Read Mode & Trope Bingo:** Color-coded 2-person screenplay reader with role swap & font scaling, plus an interactive 3×3 holiday trope bingo card.
- **Poster Artwork & Local Vault (\$0 Cost):** Matched painterly holiday poster gallery, hidden-by-default **Copy Poster Prompt** (for generating custom art in Gemini), **Upload / Paste (`Cmd/Ctrl+V`) Poster**, **Download 2:3 PNG**, and a local `IndexedDB` **Saved Pitches** vault.
- **Season Pack Architecture:** Ships with **v1 Countdown to Christmas** and CSS/data hooks ready for v2 packs (*Autumn*, *Spring*, *Summer*, *Cozy Mystery*).

## Local Development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Optional AI Environment Variables

The app runs out of the box with its built-in deterministic writers' room engine and bundled poster gallery at \$0 API cost. To unlock live AI-written treatments and on-demand Nano Banana poster generation (`/api/poster`), configure either key in `.env.local` or your Vercel Project Environment Variables:

```bash
GOOGLE_GENERATIVE_AI_API_KEY=...
# or
OPENAI_API_KEY=...
```
