# MangaMotion Studio

**MangaMotion Studio** is a dark-mode web production suite that transforms user-owned or authorized manga, comics, and illustrated stories into narrated cinematic videos.

---

## Key Capabilities

- **Project Dashboard & Portable JSON**: Manage multiple motion-comic chapters, view session stats, create new projects, and save/reload entire projects via `.mangamotion.json` files.
- **Manga Page Importer**: Drag-and-drop `PNG`, `JPG`, `JPEG`, and `WebP` pages with size/MIME validation, thumbnail previews, page reordering, and storyboard shot sequencing (with extensible hooks for PDF import and automatic panel detection).
- **Cinematic Canvas Motion Engine**: Real-time HTML5 Canvas preview and rendering for `zoom-in`, `zoom-out`, `slow-zoom`, `fast-zoom`, `pan-left`, `pan-right`, `pan-up`, `pan-down`, `shake`, `fade-in`, `fade-out`, and `crossfade` transitions.
- **AI Voice Studio (Demo + Provider Abstraction)**: Assign Male/Female voices across `Narrator`, `Character A`, `Character B`, `Villain`, and custom characters with tunable speed, pitch, volume, and speaking style. Includes live browser `SpeechSynthesis` demonstration preview behind a pluggable `TTSProvider` interface.
- **10-Category Synthesized Audio & SFX Library**: Original Web Audio API procedural sound effects and underscores (`Impact`, `Punch`, `Explosion`, `Footsteps`, `Rain`, `Wind`, `Thunder`, `Suspense`, `Magic`, `Background Music`) with auditioning and timeline mixing.
- **Styled Subtitle System**: Author timed captions with customizable font family, size, text color, outline width/color, drop shadow, and top/middle/bottom placement.
- **Video Export Foundation**: Configure `16:9`, `9:16`, or `1:1` aspect ratios at `720p` or `1080p`, capture playable `.webm` video directly via Canvas + Web Audio `MediaRecorder`, or inspect the modular FFmpeg MP4 transcoding command and pipeline.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **State Management**: Zustand (`src/store/useStudioStore.ts`)
- **Media Engines**: HTML5 Canvas 2D, Web Audio API, MediaRecorder API, Web Speech API (`SpeechSynthesis`)

---

## Local Setup & Scripts

### Prerequisites
- Node.js 20+ and npm

### Install & Run

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in a modern Chromium or Firefox browser.

### Verification Commands

```bash
npm run lint   # Runs TypeScript type-checking (tsc --noEmit)
npm run build  # Builds production bundle into dist/
```

---

## Documentation Suite

Comprehensive product and engineering specifications live in `/docs`:
- `/docs/PRD.md` — Product Requirements Document
- `/docs/ARCHITECTURE.md` — System, media, rendering, and AI provider architecture
- `/docs/DATABASE_SCHEMA.md` — Relational PostgreSQL/Supabase table design
- `/docs/API_SPECIFICATION.md` — Proposed REST API endpoints
- `/docs/UI_UX_GUIDELINES.md` — Dark studio color tokens, typography, and layout rules
- `/docs/DEVELOPMENT_ROADMAP.md` — 6-phase commercialization roadmap
- `/docs/OPENCODE_GUIDE.md` — Guide for AI coding agents continuing development
- `/AGENTS.md` — Persistent coding standards for OpenCode
