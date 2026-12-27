# MahitiMotion Studio — Project Memory & Context Handover

> **When starting a new chat and typing "mahiti motion", read this file first for 100% instant project context.**

## Key Links & Identity
- **App Name:** MahitiMotion Studio (Documentary, Explainer & 3D Reels Maker)
- **Live Vercel URL:** https://mahitimotion-studio.vercel.app/
- **GitHub Repository:** https://github.com/jakkubiradar143Biradar/mahitimotion-studio
- **Vercel Dashboard:** https://vercel.com/jakkubiradar/mahitimotion-studio
- **User's Language Preference:** Kannada (respond clearly in Kannada script/terms)
- **User's Website:** `mahitichakra.in` (Kannada Govt Schemes, Job Updates, Farmer Schemes, Education)
- **User's YouTube Channel:** **`RAAYA Explore`**
- **Deployment Workflow:** Push to `main` on GitHub → Vercel automatically builds & deploys in ~45 seconds.
- **Note:** User prefers NOT running heavy local dev servers (`next dev`) unnecessarily because of laptop load — type-check with `npx tsc --noEmit` and push to GitHub/Vercel!

## Security & Login Protection
- **MANDATORY AUTH:** App is strictly locked behind **server-side Next.js Edge Middleware (`src/middleware.ts`)** + **`scrypt` salted password hash** + **`HMAC-SHA256` signed `HttpOnly; Secure; SameSite=Strict` cookie** (7-day session).
- **Zero bypass:** Nobody can open `/`, `/api/fetch-post`, or `/motivation/*` without logging in at `/login`.
- **Auth files:** `src/lib/auth.ts`, `src/middleware.ts`, `src/app/login/page.tsx`, `src/app/api/auth/login/route.ts`, `src/app/api/auth/logout/route.ts`.
- **IMPORTANT:** Plaintext credentials are **NEVER** committed to GitHub (the repo is public). They are stored ONLY in:
  - Vercel Environment Variables: `AUTH_USER`, `AUTH_SALT`, `AUTH_HASH`, `AUTH_SECRET`
  - Local gitignored `.env.local` and `PRIVATE_LOGIN.txt` on the owner's computer.

## Architecture & File Map
- `src/app/page.tsx` — Entry point rendering `MahitiMotionStudio`.
- `src/app/layout.tsx` — Loads Google Fonts: `Noto Sans Kannada`, `Tiro Kannada`, `Inter`, `Montserrat`, `Space Grotesk`, `Bebas Neue`, `Playfair Display`.
- `src/app/api/fetch-post/route.ts` — Serverless API route that fetches `mahitichakra.in` post title, description, featured image, bullet points, and category.
- `src/types/motion.ts` — All types for **10 Themes**, **21 Pro Slide Layouts**, **8 Photo/Device Frame Styles**, **6 Aspect Ratios**, **11 Transitions**, **7 Photo Motions**, **Free Draggable Text Layers**, **SFX**, **Host Avatar PNG**, **Stepper**, and **Global VFX**.
- `src/lib/motionRenderer.ts` — 60fps Canvas 2D renderer with:
  - Cream Graph Grid, Dark Forest Green diagonal sunbeams, Midnight Blueprint, Obsidian Cinema Gold, Vox Documentary, Breaking Crimson, etc.
  - Top horizontal sliding-window **Chapter Stepper** (`✓ 1 → ✓ 2 → (3) → 4`).
  - Floating **Host Avatar Cutout PNG** (Left/Right + scale).
  - **Multi-Beat Motion Subtitles** (`||` splits sentences into animated beats; `*word*` highlights in gold `#F5C518`).
  - **Rolling Range Odometer** (`From → To` + speed).
  - **Animated Charts/Graphs** (`bar`, `line`, `donut`).
  - **3D Device Mockups** (`phoneFrame` iPhone, `laptopFrame` MacBook, `tilt3d`, `polaroid`, `neonGlass`, `circle`, `whiteCard`, `fullBleed`) with **Size (`mediaScale`) & X/Y position sliders**.
  - **Alive ambient golden particles, sweeping light sheen, optional HUD frame & 35mm film grain**.
  - **Optimized for 60fps live preview** (CPU blur only runs during full `1080p`/`4K` export; UI `setCurrentTime` throttled to ~120ms).
- `src/lib/sfxEngine.ts` — Built-in Web Audio API SFX synthesizer (`whoosh`, `pop`, `tick`, `chime`, `impact`, `typeClick`), played live AND mixed into exported WebM audio!
- `src/components/MahitiMotionStudio.tsx` — Full mobile-responsive studio UI:
  - **Master Audio Clock Lock:** When voiceover is playing, `timeRef.current = voiceRef.current.currentTime` (0% drift!).
  - **`📁 Drafts` Library** (save/open/delete up to 20 drafts in `localStorage`).
  - **`⚡ Auto-Sync All Slides to Voice Length`** & **`⏱️ Set Fast Engaging Pace (12s / slide)`**.
  - **Export Video (`1080P` / `4K`)** mixes ElevenLabs voice + BGM + all slide SFX into downloadable `.webm`.

## Ready-Made Projects & Assets
- **Preset 1 (Default): `RAAYA Explore` — ಮೌನವಾಗಿ ಬೆಳಿ (Motivational Documentary)**
  - File: `src/lib/motivation10MinPreset.ts`
  - Audio: `public/motivation/voice-raaya-full.mp3` (**2:39 / 159.0s**, ElevenLabs `Srivatsa - Warm Deep Kannada Friend`, `Eleven v4`, stitched via FFmpeg from Part 1 `0:38` + `0.5s` pause + Part 2 `2:00`; ~6,328 ElevenLabs credits remained on user's account as of Dec 27, 2026).
  - Images (`public/motivation/`): `summit-sunrise.jpg`, `silent-focus.jpg`, `golden-hourglass.jpg`, `golden-path.jpg`.
  - Full 10-min script: `MOTIVATION_10MIN_SCRIPT.md`.
- **Preset 2: `LIC HFL Junior Assistant 2026–27` (5 Min / 300s)**
  - File: `src/lib/licHflPreset.ts`
  - Source post: `https://mahitichakra.in/lic-hfl-junior-assistant-recruitment-kannada/`
  - Script: `LIC_HFL_5MIN_SCRIPT.md`.
- **Legacy 3D Three.js Components (kept in repo, available if needed):** `ReelStage.tsx`, `StudioEditor.tsx`, `objects3D.ts`, `overlayRenderer.ts`, `vfxEffects.ts`, `presets.ts`.

## Reference Channels Analyzed
- **Mahiti Siri:** Cream graph-paper grid (`#F7F3EE` + `#F26513`), dark forest-green diagonal stripes (`#0B2814` + `#B6E62E`), blur-fade reveals, checklist/numbered white cards, tilted document mockups, odometer counters.
- **Growthesh:** Midnight navy blueprint grid (`#030916` + `#F5C518`), top horizontal stepper, suited statue host cutout PNG, word-highlighted bottom subtitles, red-bordered mistake cards, dark-glass Studio Analytics dashboard, curved dotted flowchart arrows.
