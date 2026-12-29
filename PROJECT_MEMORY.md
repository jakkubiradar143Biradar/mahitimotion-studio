# MahitiMotion Studio — Project Memory & Context Handover

> **When starting a new chat and typing "mahiti motion", read this file first for 100% instant project context.**

## Key Links & Identity
- **App Name:** MahitiMotion Studio (Documentary, Explainer & 3D Reels Maker)
- **Live Vercel URL:** https://mahitimotion-studio.vercel.app/
- **GitHub Repository:** https://github.com/jakkubiradar143Biradar/mahitimotion-studio
- **Latest Commit on `main`:** `4b02cad` (Dec 29, 2026)
- **User's Language Preference:** Kannada (respond clearly in Kannada script/terms)
- **User's Website:** `mahitichakra.in`
- **User's YouTube Channel:** **`RAAYA Explore`**
- **Deployment Workflow:** Type-check with `npx tsc --noEmit` (no heavy `next dev`), then push to GitHub `main` → Vercel auto-deploys in ~45 seconds.

## Security & Login Protection
- **Auth files:** `src/lib/auth.ts`, `src/middleware.ts`, `src/app/login/page.tsx`, `src/app/api/auth/login/route.ts`, `src/app/api/auth/logout/route.ts`.
- **IMPORTANT:** Plaintext credentials are **NEVER** committed to GitHub. They are stored ONLY in Vercel Env Vars (`AUTH_USER`, `AUTH_SALT`, `AUTH_HASH`, `AUTH_SECRET`), local gitignored `.env.local`, and `PRIVATE_LOGIN.txt`.

## Current Architecture & All New Components
- `src/app/page.tsx` — Entry point rendering `MahitiMotionStudio`.
- `src/components/MahitiMotionStudio.tsx` — Main studio:
  - Starts with a **100% pure clean blank project** (`bg-clean-1`, zero demo text/video/audio).
  - Top bar: **`◧ Left`** / **`Right ◨`** panel toggles, **`🧹 Clear Text`**, **`⚡ Auto Video`** (1-click 6-slide Kannada Job/Scheme video generator), **`+ New`**, **`Drafts`**, **`Save Draft`**, **`PNG`**, **`Logout`**, **`Export Video (1080P / 4K)`**.
  - **Export:** Prefers native **`.mp4` (H.264/AAC)** with `.webm` fallback; smooth balanced bitrate (`1080P: 10 Mbps`, `4K: 20 Mbps`); auto slide-cut SFX muted to avoid "dup dup" sounds.
  - **Selected Layer Loop:** When a widget/layer is selected and playing, preview loops continuously over that layer's `startTime → endTime` until deselected (clicking empty canvas, Background clip, Time Ruler, or empty timeline lanes area).
- `src/components/BackgroundSidebar.tsx` — Clean inline left-side **Background** editor:
  - Quick total length strip (`15s`, `30s`, `60s`, `2m`, `5m`).
  - Collapsible **Readymade Background** (10 fresh modern palettes — clicking appends a new 5s BG clip; draggable).
  - Multi-file **Add Image / Video** upload, live thumbnail cards, drag-and-drop sequence reorder, per-clip duration, and Clip Motion (`Static`, `Zoom In`, `Zoom Out`, `Pan Left`, `Pan Right`, `Float 3D`).
- `src/components/WidgetsPanel.tsx` — Right-side panel:
  - Separate **`Layers`** box: `🖼️ / 🎬 + Photo / Video Layer` (true overlay above BG) & `🎵 + Audio Layer (Voice / Music)`.
  - Collapsible **`Widgets`** accordion (**17 animated widgets** including `Subtitle`, `News Ticker`, `Subscribe CTA`, `% Ring Meter`, `Lower Third`, `Counting #`, `Graph / Chart`, `Analytics`, `Alert Box`, `Text Box`, `Stat Card`, `Progress %`, `Checklist`, `Live Badge`, `Quote Card`, `VS Compare`, `Countdown`).
- **Collapsible `3D Widgets` accordion (11 total):**
  - `compare3d` (3D Compare Graph — fixed empty title fallback)
  - `donut3d` (3D Extruded Donut Chart)
  - `seal3d` (3D Verified Seal — metallic scalloped rim, toggleable tick mark & glow, quick presets)
  - `doc3d` (3D Notification Card — tilted sheet + scanning line)
  - `coins3d` (3D Coin Stack — rolling salary + growing gold coins)
  - `portal3d` (3D Web Portal — browser mockup + pulsing CTA)
  - `steps3d` (3D Step Flow — glowing process timeline)
  - `map3d` (3D Map / Street View — From/To city route flight, KM slider, drone camera pan/zoom, Google Maps link, custom screenshot upload)
  - `route3d` (3D Route Line — transparent BG glowing drone route line + KM counter)
  - `indiaMap3d` (3D India Map — 3D extruded map + 31 selectable states/UTs with glowing radar highlight)
  - `human3d` (Real **Three.js WebGL** articulated 3D human host in `src/lib/human3dEngine.ts`, transparent BG, `Talk`/`Wave`/`Walk`/`Point`/`Idle` + suit/pant/skin colors)
  - `robot3d` (3D AI Robot using `public/assets/robot-3d.png`, motion modes, blinking, animated lip-sync waveform)
- **Collapsible `Job Template` accordion (`src/lib/jobTemplateGenerator.ts`):**
  - Pre-filled with LIC Housing Finance — Junior Assistant Kannada script.
  - Separate **`📱 Reels (9:16)`** (vertical stacked) and **`📺 Video (16:9)`** (50/50 Mahiti Siri navy-gold split) generator buttons.
- **Timeline & Layer Upgrades:**
  - Dragging layers freely moves them across BG clips (`onMoveWidgetToSlide`).
  - Left & right resize handles extend across earlier/later BG clips.
  - `motionRenderer.ts` renders **spillover widgets** across subsequent BGs and renders widgets on top of `fullPhoto` video/image BGs.
  - Drag-and-drop **BG clip reordering** (`onReorderSlides`).
  - **`SLIDE LAYERS` `↑` / `↓`** z-order buttons.
  - **`BackgroundSidebar.tsx`:** **`🔄 Replace Selected BG`**, **`Clear`**, and Readymade Background click replaces selected BG theme in-place.
  - **`MahitiMotionStudio.tsx`:** `slideVideoRef` syncs with selected BG video AND respects `isPlaying` (pauses properly). Auto-reflows widgets when switching `16:9` ↔ `9:16`.
  - **`WidgetInspector.tsx`:** **`📊 Data Labels & Values`** editor for `donut3d`/`compare3d`/`graph`/`analytics`, **`⛶ Fit Screen`**, **`Rotate (-180°..+180°)`**, `150%` width slider, and **`🎬 Live Image / Video Motion`** (`Static`, `Zoom In`, `Zoom Out`, `Pan Left`, `Pan Right`, `Float 3D`, `Cinematic`).
  - **`SLIDE LAYERS`** list — newest added at the **top**, click jumps playhead straight to that layer's `startTime`.
- `src/components/WidgetInspector.tsx` — KineMaster-style left-side inspector:
  - `Timing` (`Start`, `End`, `Full Slide`), **`Animation In` + `Animation Out`**, **`Speed` (`0.15s–2.0s`)**, **`Delay` (`0s–5.0s`, widget stays visible and reacts after delay)**, **`Widget Sound (SFX)` ON/OFF + Test**.
  - **`Remove BG`** toggle (removes background, border, AND shadow).
  - `Subtitle` premium styles (`Cinema Gold`, `Bold Yellow`, `Glass White`, `Neon Cyan`).
- `src/components/AudioInspector.tsx` — Pro left-side audio inspector:
  - Live **Record Voiceover (Mic)**, **Cut/Trim**, **Volume/Mute**, **Speed Control (`0.5×–1.5×`)**, **Voice Change / Pitch presets**, **Replace/Delete**.
- `src/components/ProTimeline.tsx` — Full-width bottom VEED-style multi-track timeline:
  - Mobile-responsive height (`h-[210px] sm:h-[280px] lg:h-[320px]`), `28px` clean left gutter, `touch-pan-x`.
  - **Smart Lane Packing:** Non-overlapping layers fill the **same horizontal row** side-by-side (`L1`, `L2`, `L3`...)!
  - **4-direction mouse drag** (left/right timing + up/down row swap) strictly guarded by active left mouse button press (`e.button === 0`, `ev.buttons & 1`).
  - **Ultra-bright selected layer highlight** (white border + gold ring + glow + scale pop).
  - **True Multi-Clip Audio Track (`audioClips[]`)** with `Split Audio` into separate pieces + right-edge mouse trim.
  - **Smart Toolbar:** `Split` / `Split Layer` / `Cut Audio`, `Duplicate`, `Delete`, `+ Add BG`, Play/Pause/Seek, Zoom (`-`/`+`/`Fit`).
- `src/lib/widgetRenderer.ts` — 60fps Canvas 2D renderer for all 17 widgets + `3D Compare Graph` + `imageLayer`/`videoLayer` + auto-wrapped `textBox`.
- `src/lib/autoJobVideoGenerator.ts` — 1-click 6-slide Kannada Job/Scheme video generator.

## Ready Next Steps (User mentioned)
- User wants to continue adding **pro-level settings for `3D Widgets`** (`3D Compare Graph` and more 3D widgets) in the next chat!
