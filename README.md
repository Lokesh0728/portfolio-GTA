# LOKESH R — GTA-Inspired Scroll-Film Portfolio

Interactive, scroll-scrubbed cinematic portfolio built with **Next.js (App Router, TypeScript)**, **GSAP + ScrollTrigger**, **Lenis**, **Framer Motion**, **Three.js / React Three Fiber**, **Tailwind CSS**, and an **ffmpeg WebP frame-sequence pipeline**.

## Features

- **Continuous 8-Clip Scroll Film:** Plays `shotC -> shotA -> shotB -> clip1 -> clip2 -> clip3 -> clip4 -> clip5` on a `devicePixelRatio`-aware full-screen `<canvas>` with zero cuts or transitions.
- **Muzzle-Flash Synced Callouts (`shotA` & `shotB`):** Key achievements and technical pillars pop in on the exact detected muzzle-flash frames, aligned to the target side of each shot.
- **3D Perspective Screen-Pinned Content (`clip1`–`clip5`):** About, Skills, Projects, Experience, and Contact are rendered directly onto the in-footage screens (hotel facade, neon sign, highway billboard, drive-in screen, blimp) using interpolated 4-corner keyframes and CSS `matrix3d` transforms, recalculated via `ResizeObserver`.
- **Progressive Preloading & GTA HUD:** Boots into a percentage loader, prioritizes opening frames, buffers the remaining sequence in the background, and includes chapter-jump HUD pills + reduced-motion fallback.

## Project Structure

- `raw-clips/` — Source `.mp4` clips (`ShotC.mp4`, `ShotA.mp4`, `ShotB.mp4`, `Clip1.mp4`–`Clip5.mp4`)
- `scripts/extract-frames.mjs` — `ffmpeg` extraction pipeline generating `1920px` (desktop) and `960px` (mobile) WebP sequences + `src/data/frames-manifest.json`
- `scripts/analyze-frames.py` — Muzzle-flash brightness-spike detector and calibration grid generator
- `src/data/resume.ts` — Portfolio content sourced directly from `resume/Lokesh_R_Full_Stack_Developer_Resume.pdf`
- `src/data/scene-tracking.ts` — Calibrated muzzle-flash frame triggers and 4-corner `matrix3d` keyframes per clip
- `src/lib/perspective.ts` — Homography solver (`matrix3d`), cover-fit coordinate mapper, and keyframe interpolator

## Setup & Run Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Extract WebP frame sequences** (uses bundled `ffmpeg-static` + `ffprobe-static`):
   ```bash
   npm run extract-frames
   ```

3. **Run development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

4. **Production build check:**
   ```bash
   npm run build
   npm run start
   ```

## Deploy to Vercel

1. Push the repository (ensure `public/frames/` and `public/resume/` are included or hosted via CDN/Vercel Blob if exceeding Git LFS/repo limits).
2. Import the project in [Vercel](https://vercel.com), keep the default Next.js build settings (`npm run build`), and deploy.
