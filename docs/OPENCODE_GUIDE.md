# OpenCode Engineering & Continuation Guide

This guide is written specifically for AI coding agents (OpenCode) continuing development on **MangaMotion Studio**.

---

## 1. Project Architecture Overview

MangaMotion Studio is a React 19 + TypeScript + Vite SPA styled with Tailwind CSS v4 and powered by Zustand state management.

- **UI Views (`src/pages/`)**: `LandingPage.tsx`, `DashboardPage.tsx`, `EditorPage.tsx`.
- **Editor Workspace (`src/components/editor/`)**:
  - `EditorHeader.tsx` — Navigation, inline title editing, JSON save, Export modal trigger.
  - `LeftAssetSidebar.tsx` — Page importer/reordering, Storyboard shot list, 10-category Audio library.
  - `VideoPreviewCanvas.tsx` — Interactive HTML5 Canvas stage, `requestAnimationFrame` transport, Web Audio & SpeechSynthesis playback sync.
  - `RightInspector.tsx` — Motion presets/parameters, AI Voice Studio, Audio mixer, Subtitle designer.
  - `MultiTrackTimeline.tsx` — Scrubbable ruler, playhead needle, and 5 interactive tracks (`image`, `narration`, `music`, `sfx`, `subtitle`).
  - `ExportModal.tsx` — Aspect ratio/resolution selection, live Canvas WebM export, FFmpeg MP4 foundation, JSON download.
- **Service Layer (`src/services/`)**:
  - `animation/motionEngine.ts` — Pure frame transform math + Canvas 2D compositor (`renderFrameToCanvas`).
  - `audio/webAudioEngine.ts` — Web Audio procedural SFX/music synthesizer + timeline scheduler.
  - `voice/ttsProvider.ts` — `TTSProvider` interface + `WebSpeechDemoProvider` + `ExternalTTSProviderStub`.
  - `media/imageImporter.ts` — File validation, dimension probing, and future `PDFImportAdapter` / `PanelDetectionProvider` interfaces.
  - `ocr/ocrProvider.ts` — Future `OCRProvider` and `SpeechToTextProvider` interfaces.
  - `export/videoExportService.ts` — `startCanvasVideoExport()` (MediaRecorder WebM) and `runFFmpegExportFoundation()`.
  - `api/projectRepository.ts` — `SessionProjectRepository`, `SupabaseRepositoryStub`, and `.mangamotion.json` serializer.
- **State (`src/store/useStudioStore.ts`)**: Single Zustand store holding session projects, active selection, and playback clock.
- **Types (`src/types/studio.ts`)**: Strict TypeScript interfaces for every domain entity.

---

## 2. Installation & Running Locally

```bash
npm install
npm run dev
```

- Dev server binds to port `3000` (`http://localhost:3000`).
- Production bundle: `npm run build`
- TypeScript validation: `npm run lint` (`tsc --noEmit`)

---

## 3. Coding Conventions

- Keep rendering, audio synthesis, and export logic inside `src/services/`—never embed math or `MediaRecorder` orchestration directly inside UI components.
- Use `src/types/studio.ts` for all shared entity updates.
- Follow the dark studio palette (`#0B0C10` canvas, `#13151B` docks, `#262A36` 1px borders, `#7C3AED` violet primary actions, `#3B82F6` electric-blue timeline accents).
- Maintain `tabular-nums` (`font-mono-tabular`) for all timecodes, zoom factors, and counters.
- Never fake capabilities: if a cloud provider or FFmpeg core is not wired, surface honest status messages.

---

## 4. Existing vs. Incomplete Functionality

### Working Today
- Landing page, Dashboard, New Project modal, search & status filters.
- Two pre-loaded original manga sample projects with generated illustrations.
- PNG/JPG/JPEG/WebP drag-and-drop upload, reordering, deletion, and timeline insertion.
- Real-time Canvas zoom/pan/shake/fade/crossfade preview & subtitle rendering.
- Procedural Web Audio playback across all 10 SFX/Music categories.
- Character voice roster + browser `SpeechSynthesis` demonstration playback.
- Real downloadable `.webm` video export via Canvas + Web Audio `MediaRecorder`.
- Full `.mangamotion.json` export & import.

### Prepared Stubs / Future Work
- **Persistence**: In-memory session only (`SupabaseRepositoryStub` awaits Supabase credentials & schema).
- **MP4 Transcoding**: `FFmpegExportPipeline` awaits `@ffmpeg/ffmpeg` WASM headers or server FFmpeg worker.
- **Neural TTS Audio Files**: `ExternalTTSProviderStub` awaits server `/api/v1/narration/synthesize` route; browser `SpeechSynthesis` audio cannot be captured by `MediaRecorder` into WebM tracks.
- **PDF & Auto-Panel Detection**: Interfaces exist in `src/services/media/imageImporter.ts`.
- **OCR & Speech-to-Text**: Interfaces exist in `src/services/ocr/ocrProvider.ts`.

---

## 5. Recommended Next OpenCode Tasks

1. Add horizontal drag-to-reposition and resize handles to clips in `src/components/editor/MultiTrackTimeline.tsx`.
2. Implement server-side Express routes (`server.ts`) for `/api/v1/narration/synthesize` (connecting ElevenLabs or Google Cloud TTS) so narration audio files mix directly into exported videos.
3. Add `@ffmpeg/ffmpeg` WASM or server FFmpeg worker inside `src/services/export/videoExportService.ts` to produce `.mp4` (H.264/AAC) exports.
4. Wire `SupabaseRepositoryStub` in `src/services/api/projectRepository.ts` using `/docs/DATABASE_SCHEMA.md`.
5. Implement `PDFImportAdapter` using `pdfjs-dist` inside `src/services/media/imageImporter.ts`.

---

## 6. How to Verify Changes

After any code change, run:
```bash
npm run lint
npm run build
```
Then open the app in a browser and verify:
1. Dashboard creates a new project and opens the Editor.
2. Image upload adds pages and updates the Canvas stage.
3. Motion preset changes animate smoothly on Play.
4. Voice Studio previews speech via SpeechSynthesis.
5. Audio tab previews SFX and adds clips to timeline.
6. Subtitles render on Canvas and Export Modal produces a downloadable WebM file.
