# MangaMotion Studio — System Architecture

## 1. High-Level System Architecture

```
┌───────────────────────────────────────────────────────────────────────────┐
│                         Presentation Layer (React)                        │
│   LandingPage         DashboardPage               EditorPage              │
│                                      ┌──────────────────────────────────┐ │
│                                      │ Header · LeftDock · CanvasStage  │ │
│                                      │ RightInspector · MultiTimeline   │ │
│                                      └──────────────────────────────────┘ │
└───────────────────────────────────────┬───────────────────────────────────┘
                                        │ Subscribes / Dispatches
                                        ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                     State Layer (Zustand: useStudioStore)                 │
│  Projects · ActiveProject · Playback Clock · Selection · Inspector State  │
└───────┬───────────────────────┬──────────────────────────┬────────────────┘
        │                       │                          │
        ▼                       ▼                          ▼
┌───────────────┐    ┌─────────────────────┐    ┌──────────────────────────┐
│ Media & Asset │    │ Real-Time Rendering │    │ Export & Persistence     │
│ Services      │    │ & Audio Engines     │    │ Adapters                 │
│ • ImageImport │    │ • motionEngine (2D) │    │ • videoExportService     │
│ • PDF Hook*   │    │ • webAudioEngine    │    │ • projectRepository      │
│ • PanelCV*    │    │ • ttsProvider       │    │ • JSON Serializer        │
│ • OCR/STT*    │    │   (WebSpeech Demo)  │    │ • SupabaseRepoStub*      │
└───────────────┘    └─────────────────────┘    └──────────────────────────┘
  *Prepared interfaces for Phases 2–5 integration
```

---

## 2. Frontend Architecture

- **Framework**: React 19 + TypeScript + Vite + Tailwind CSS v4.
- **View Routing**: Lightweight state-driven view switching (`landing` | `dashboard` | `editor`) inside `App.tsx` backed by Zustand, keeping instant transitions without losing active session images.
- **Component Modularity**:
  - `src/pages/`: Top-level views (`LandingPage`, `DashboardPage`, `EditorPage`).
  - `src/components/editor/`: Focused editor modules (`EditorHeader`, `LeftAssetSidebar`, `VideoPreviewCanvas`, `RightInspector`, `MultiTrackTimeline`, `ExportModal`).
  - Zero business math inside JSX: motion interpolation, audio synthesis, TTS selection, file validation, and video capture live strictly in `src/services/`.

---

## 3. Proposed Backend Architecture (Next Phases)

When scaling beyond the in-memory prototype into a multi-user SaaS:
1. **API Gateway / Backend Server**: Node.js (Express/Fastify) or Next.js Route Handlers / Supabase Edge Functions handling authenticated project CRUD, signed upload URLs, and AI provider proxying.
2. **Object Storage**: Supabase Storage / S3 buckets storing original manga pages, generated TTS `.mp3`/`.wav` narration stems, and rendered `.mp4` exports.
3. **Worker Queue**: Redis / BullMQ workers running headless **FFmpeg** (`libx264` + `aac`) and **Node Canvas / Playwright / Remotion** frame pipelines for fast server-side 1080p/4K MP4 rendering.

---

## 4. Data Flow

1. **Image Import**: User drops files → `validateMangaImageFiles()` checks MIME & size → `importMangaImageFiles()` converts to Data URLs and measures natural dimensions → Zustand `addPagesToActiveProject()` appends `MangaPage` items and auto-creates sequential `ImageClip` entries.
2. **Timeline Editing**: User clicks a clip in `MultiTrackTimeline` → `selectClip(track, id)` updates `selectedClip` and auto-focuses the matching `RightInspector` tab → inspector inputs mutate the active project clip → `VideoPreviewCanvas` redraws immediately via React effect.
3. **Playback**: Clicking Play starts a `requestAnimationFrame` loop advancing `currentTime`, schedules Web Audio SFX/Music from `startOffset`, and optionally triggers `WebSpeechDemoProvider` when crossing narration clip starts.

---

## 5. Media Processing & Rendering Architecture

- **Unified Renderer (`src/services/animation/motionEngine.ts`)**:
  - `evaluateClipTransform(clip, time)` computes eased scale (`startZoom` → `endZoom`), normalized pan (`offsetX`, `offsetY`), deterministic sinusoidal camera shake, and transition opacity (`fade-in`, `fade-out`, `crossfade`).
  - `renderFrameToCanvas(ctx, project, imageCache, time, width, height)` draws the active clip, crossfades from the prior clip if applicable, and composites wrapped subtitles.
  - Because both `VideoPreviewCanvas` and `videoExportService` invoke `renderFrameToCanvas()`, exported video matches preview framing pixel-for-pixel.
- **Procedural Audio (`src/services/audio/webAudioEngine.ts`)**:
  - Generates original sound effects and synth underscores via Web Audio API oscillators, filtered noise buffers, and gain envelopes.
  - Accepts any `AudioNode` destination (`ctx.destination` for speakers during preview, or `MediaStreamAudioDestinationNode` during video export).

---

## 6. AI Provider Architecture

- **TTS (`src/services/voice/ttsProvider.ts`)**: Implements `TTSProvider` (`WebSpeechDemoProvider` active for browser demo; `ExternalTTSProviderStub` ready for ElevenLabs, Google Cloud TTS, or OpenAI TTS via server proxy).
- **OCR & STT (`src/services/ocr/ocrProvider.ts`)**: Defines `OCRProvider` and `SpeechToTextProvider` interfaces for future manga speech-bubble extraction and automatic caption alignment.
- **Panel Detection (`src/services/media/imageImporter.ts`)**: Defines `PDFImportAdapter` and `PanelDetectionProvider` for future multi-panel bounding-box splitting.

---

## 7. Security Considerations

- **No Secrets in Frontend**: All third-party AI keys (`GEMINI_API_KEY`, ElevenLabs, OpenAI, Supabase service role) must stay strictly server-side behind authenticated `/api/*` proxy routes.
- **Content Authorization**: The importer accepts only local user-selected files and never scrapes or bypasses external comic sites.
- **JSON Import Validation**: `importProjectFromJsonFile()` validates required structural fields before hydrating session state.
