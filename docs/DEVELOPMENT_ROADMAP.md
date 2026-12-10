# MangaMotion Studio — Development Roadmap

## Phase 1: Functional Prototype (Current Baseline — Complete)
- **Tasks**:
  - Build Landing Page, Dashboard, and 5-track Manga Editor UI in React + TypeScript + Tailwind CSS.
  - Implement drag-and-drop PNG/JPG/JPEG/WebP page importer with reordering and removal.
  - Build HTML Canvas 2D motion engine (`zoom-in`, `zoom-out`, `pan`, `slow/fast zoom`, `shake`, `fade`, `crossfade`).
  - Implement Web Audio procedural SFX & music engine across 10 categories.
  - Implement browser `SpeechSynthesis` demonstration voice studio behind `TTSProvider`.
  - Implement real client-side Canvas + MediaRecorder WebM capture, FFmpeg MP4 foundation, and `.mangamotion.json` import/export.
  - Author full PRD, architecture, schema, API spec, and OpenCode documentation.
- **Completion Criteria**: Clean `tsc --noEmit` and `vite build`, all 6 core user journeys interactive end-to-end.

---

## Phase 2: Core Editor Enhancements
- **Tasks**:
  - Add drag-to-move and edge-trim handles on clips directly inside `MultiTrackTimeline.tsx`.
  - Add undo/redo history stack (`zundo` or immutable command history in Zustand).
  - Add IndexedDB local blob caching for large sessions alongside `.mangamotion.json` export.
  - Implement PDF comic page rasterization via `PDFImportAdapter` (`pdfjs-dist`).
- **Completion Criteria**: Creators can drag-trim clips visually, undo/redo edits, and import multi-page PDFs.

---

## Phase 3: AI Integration
- **Tasks**:
  - Implement Express backend proxy routes (`/api/v1/narration/synthesize`) keeping provider API keys server-side.
  - Connect real Neural TTS providers (ElevenLabs / Google Cloud TTS / OpenAI TTS) producing downloadable `.mp3`/`.wav` stems stored per `NarrationClip`.
  - Implement `PanelDetectionProvider` to split multi-panel manga pages into ordered `ExtractedPanelRect[]`.
  - Implement `OCRProvider` and `SpeechToTextProvider` for speech-bubble text extraction and auto-timed subtitles.
- **Completion Criteria**: Generated character audio stems mix cleanly into video exports and multi-panel pages auto-split into shots.

---

## Phase 4: Rendering Engine (True MP4 / H.264)
- **Tasks**:
  - Integrate `@ffmpeg/ffmpeg` (WASM) with `COOP`/`COEP` headers for client-side WebM → MP4 transcoding, OR build a server-side FFmpeg render worker mixing generated TTS audio + SFX + 60fps frames.
  - Support export job queue polling, cancellation, and multi-resolution presets (`720p`, `1080p`, `4K`).
- **Completion Criteria**: Users download standards-compliant `.mp4` (`H.264/AAC`) files containing all narration, SFX, music, and subtitles.

---

## Phase 5: SaaS Infrastructure
- **Tasks**:
  - Provision Supabase Auth, PostgreSQL (per `/docs/DATABASE_SCHEMA.md`), and Supabase Storage buckets.
  - Replace `SessionProjectRepository` with `SupabaseProjectRepository` implementing `ProjectRepository`.
  - Add row-level security (RLS) policies and signed asset upload/download URLs.
- **Completion Criteria**: Multi-device cloud saves, user sign-in, and persistent project dashboards.

---

## Phase 6: Commercial Launch
- **Tasks**:
  - Integrate Stripe subscription billing (`Creator`, `Studio Pro`, `Team`) and TTS character usage metering.
  - Add team shared libraries, custom subtitle brand templates, and automated E2E Playwright CI coverage.
- **Completion Criteria**: Production deployment with billing webhooks, monitoring, and SLA-backed render workers.
