# Tinsel & Tropes — Product Roadmap & Future Ideas

Captured from initial design & user testing sessions to guide future iterations.

## Shipped (v1 — Countdown to Christmas)
- Hybrid Deterministic + optional Vercel AI SDK treatment engine (`POST /api/generate`)
- Varied narrative templates (6 logline structures, 4 act structures per act)
- Trope-reactive intensity sliders (`src/lib/trope-nuance.ts`)
- Lock & Reroll canon pinning (Title, Protagonist, Love Interest, Crisis)
- Cast Your Family mode with `FAMILY CAST` badges across poster, cast, acts, and script
- Chunked Studio Pitch Dossier with Chapter Tabs + `Full View` toggle
- 9-Slide Breezy Couch / TV Mode (< 120 words per slide) + Living-Room Greenlight Vote
- Color-coded 2-person Table Read Modal + interactive 3×3 Trope Bingo
- Matched painterly poster gallery + hidden-by-default **Copy Poster Prompt** (for Gemini) + Upload/Paste Poster + `900×1350` PNG Composite Download + zero-cost local `IndexedDB` **Saved Pitches** vault
- Optional `/api/poster` route for live Nano Banana (`gemini-2.5-flash-image`) generation via `GOOGLE_GENERATIVE_AI_API_KEY`

---

## Planned / Future Ideas

### 1. v2 Season Packs (Plug-and-Play)
All CSS token stubs and preview pills already exist in `src/styles/tokens.css` and `src/lib/season-packs/upcoming.ts`:
- **Autumn Harvest (`autumn-harvest`)** — Pumpkin patches, cider mills, flannel overload, harvest festival rivalries.
- **Spring Fling / Wedding Season (`spring-wedding`)** — Rival florists, botanical gardens, inherited vineyards, runaway brides.
- **Summer Escape (`summer-coastal`)** — Cape Cod lighthouses, surf shops, small-town boardwalks, inherited beach cottages.
- **Cozy Mystery (`cozy-mystery`)** — Amateur sleuth baker/librarian solves a remarkably polite murder alongside a handsome local detective.
- **Mashup Mode (v3)** — Combine any two packs (e.g., *Cozy Mystery at a Christmas Tree Farm* or *Christmas in July*).

### 2. Tier 2 Shared Cloud Gallery (Passcode-Gated on Vercel)
Currently, uploaded Gemini posters save locally in the browser's `IndexedDB` (\$0 cost, single-device). To support permanent shared URLs where other devices see uploaded posters:
- **Storage:** Vercel Blob (free Hobby tier: 1 GB storage / 10 GB bandwidth) for compressed WebP posters (< 250 KB) + Upstash Redis / Vercel Postgres for treatment JSON under short slugs (`/m/cocoa-4821`).
- **Abuse Protection:** Gate cloud publishing behind a simple `STUDIO_PASSCODE` env var + 500 KB upload limit + IP rate limiting, while keeping local `IndexedDB` saves open to everyone.
- **Rich Social Previews:** Add dynamic `next/og` (`@vercel/og`) Open Graph poster preview cards so shared links render movie art directly in iMessage/WhatsApp.

### 3. Group & Living-Room Party Upgrades
- **"Greenlight or Pass" 30-Second Pitch Timer:** Built into Couch Mode so each family member gets a countdown timer to pitch their spun movie before the room votes.
- **Multi-Round Family Leaderboard:** Track Greenlight vs. Cocoa votes across multiple pitches during a holiday game night.
- **Printable Pitch Packet:** Print stylesheet (`@media print`) formatting the full dossier + 3×3 Trope Bingo card cleanly onto 2 letter pages.

### 4. Live AI Enhancements
- **Streaming `streamObject`:** Upgrade `/api/generate` to stream treatment sections progressively when `GOOGLE_GENERATIVE_AI_API_KEY` or `OPENAI_API_KEY` is configured.
- **Optional In-Browser BYOK:** Allow power users to paste a temporary session-only Gemini key (stored in `sessionStorage`, never logged) for live Nano Banana posters without setting server env vars.
