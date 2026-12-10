# MangaMotion Studio — Product Requirements Document (PRD)

## 1. Product Overview

MangaMotion Studio is a web-based motion-comic production platform that empowers creators, independent comic artists, and authorized publishers to transform static manga, comic pages, and illustrated stories into narrated, sound-designed cinematic videos.

The platform combines a non-linear multi-track timeline editor, keyframed HTML5 Canvas camera choreography, character-assigned voice controls, procedural sound effects, customizable subtitles, and browser-side video capture in one cohesive dark-mode workspace.

---

## 2. Problem Statement

Independent manga and webtoon creators frequently distribute animated teasers and narrated chapters on YouTube, TikTok, and Instagram Reels. Today, that workflow requires stitching together four or five disconnected tools: image cropping software, separate text-to-speech generators, external royalty-free SFX libraries, subtitle captioners, and complex desktop video editors (Premiere Pro, After Effects, DaVinci Resolve). This fragmented toolchain introduces steep learning curves, slow iteration cycles, and high production costs.

---

## 3. Product Vision

Deliver a browser-native creative studio purpose-built for sequential art: upload creator-owned pages, direct smooth camera motion across panels, cast distinct voices per character, layer atmospheric audio, style subtitles, preview in real time, and export production-ready video—without desktop NLE overhead.

---

## 4. Target Audience & User Personas

1. **Solo Webtoon / Indie Manga Creator ("Hana")**
   - *Goal*: Produce 60-second chapter trailers and 1080p YouTube episode recaps of her self-published series.
   - *Pain Point*: Lacks time to animate keyframe curves manually in After Effects.
2. **Comic Dub Collective Producer ("Marcus")**
   - *Goal*: Coordinate multiple character voices, timing, sound effects, and readable captions across 20-page chapters.
   - *Pain Point*: Managing dozens of separate audio files and subtitle SRTs manually.
3. **Digital Manga Publisher / Marketing Lead ("Kenji")**
   - *Goal*: Rapidly turn licensed catalog pages into vertical 9:16 social promos and 16:9 launch trailers.
   - *Pain Point*: Outsourcing motion comics per title takes weeks.

---

## 5. User Stories

- **US-01**: As a creator, I can drag and drop PNG, JPG, JPEG, or WebP manga pages into a project, reorder them, and remove unwanted pages.
- **US-02**: As an editor, I can apply zoom-in, zoom-out, directional pan, shake, fade, and crossfade transitions to any page clip and preview them smoothly on canvas.
- **US-03**: As a producer, I can define character voice profiles (Narrator, Character A, Character B, Villain), choose male or female voices, adjust speed/pitch/volume, and preview spoken narration.
- **US-04**: As a sound designer, I can browse categorized SFX and background music (Impact, Punch, Explosion, Footsteps, Rain, Wind, Thunder, Suspense, Magic, Music), preview them, and place them on the timeline.
- **US-05**: As a subtitler, I can add timed captions, edit text, customize font, size, colors, outline, shadow, and screen position, and see them rendered live on the video stage.
- **US-06**: As a creator, I can choose output aspect ratio (`16:9`, `9:16`, `1:1`) and resolution (`720p`, `1080p`), export playable WebM video via Canvas capture, export portable project JSON, or inspect FFmpeg MP4 rendering status.

---

## 6. Functional Requirements

- **FR-01 Landing & Navigation**: Landing page with hero preview, feature bento grid, workflow steps, pricing tiers, and direct transition to Dashboard and Sample Editor.
- **FR-02 Project Dashboard**: Creation stats, search & status filtering, project creation modal, JSON import/export, and project deletion.
- **FR-03 Image Ingestion**: Drag-and-drop and picker support for PNG, JPG, JPEG, WebP with MIME/extension validation, dimension reading, and ordering.
- **FR-04 Motion Engine**: 10 camera presets (`zoom-in`, `zoom-out`, `slow-zoom`, `fast-zoom`, `pan-left`, `pan-right`, `pan-up`, `pan-down`, `shake`, `none`), configurable duration, start/end zoom, pan X/Y, speed, shake intensity, and transition (`none`, `fade-in`, `fade-out`, `crossfade`).
- **FR-05 Voice Studio**: Character roster management, gender selection, tunable speed/pitch/volume/style, browser `SpeechSynthesis` demonstration preview, and pluggable TTS provider interface.
- **FR-06 Audio & SFX Engine**: 10 audio categories synthesized via Web Audio API with auditioning and timeline placement/mixing.
- **FR-07 Subtitle System**: Multi-line wrapped Canvas subtitle renderer with font, size, color, outline, shadow, and top/middle/bottom placement.
- **FR-08 Multi-Track Timeline**: 5 synchronized tracks (Images, Narration, Music, SFX, Subtitles), zoomable ruler, scrubbable playhead, and clip selection.
- **FR-09 Video Export**: Real client-side Canvas + Web Audio `MediaRecorder` WebM export plus modular FFmpeg MP4 foundation with honest status reporting.

---

## 7. Non-Functional Requirements

- **Performance**: Smooth 30–60fps Canvas preview rendering during playback and scrubbing.
- **Reliability**: Zero broken images via preloading and fallback containers; zero fabricated TTS or fake MP4 downloads.
- **Security & Ethics**: Authorized creator-owned content only; no scraping tools; no hardcoded API secrets in client bundles.
- **Maintainability**: Strict TypeScript types, modular separation of UI, state, media engines, and provider stubs.

---

## 8. MVP Scope vs. Out-of-Scope

### MVP Scope (Implemented in Prototype)
- Landing page, Dashboard, and full 5-track Manga Editor.
- PNG/JPG/JPEG/WebP upload, reorder, delete, and sample projects.
- Live Canvas motion/transition/subtitle engine.
- Procedural Web Audio SFX/music engine and Web Speech demo preview.
- In-memory Zustand session store with `.mangamotion.json` export/import.
- Real Canvas MediaRecorder WebM capture + FFmpeg MP4 foundation.

### Out-of-Scope for Prototype (Planned Phases 2–6)
- Automated comic panel bounding-box AI/CV extraction.
- PDF multi-page rasterization.
- Live neural TTS cloud generation (ElevenLabs / Google Cloud TTS).
- Speech-bubble OCR and automatic Whisper Speech-to-Text subtitle timing.
- Server-side FFmpeg MP4 transcoding cluster & Stripe subscription billing.

---

## 9. User Journeys & Acceptance Criteria

1. **Dashboard → Upload**: Create project → upload valid PNG/JPG/WebP → page appears in Left Sidebar and Image Track.
2. **Motion Preview**: Select image clip → pick `zoom-in` or `shake` → press Play → Canvas animates smoothly.
3. **Voice Studio**: Select Narrator or Character A → edit line → click `Preview Speech (Demo)` → browser plays speech with tuned speed/pitch and clearly labels demo engine.
4. **Audio Layering**: Open Audio tab → filter category → Preview SFX → click `Add Track` → clip appears on SFX/Music track and plays during timeline playback.
5. **Subtitle Customization**: Open Subtitles tab → add/edit caption → change font/color/position → preview updates immediately on Canvas.
6. **Export Workflow**: Open Export Modal → pick aspect ratio & resolution → render real WebM video download or inspect honest FFmpeg MP4 status.

---

## 10. Success Metrics

- Time from first page upload to playable motion preview (< 60 seconds).
- Export completion reliability (> 98% successful Canvas capture in Chromium/Firefox).
- Zero discrepancy between Canvas preview framing and exported video output.

---

## 11. Risks & Assumptions

- **Browser SpeechSynthesis Limitations**: Available voices vary by OS/browser and cannot be routed directly into `MediaRecorder` streams; production MP4 narration requires server-side neural TTS audio files.
- **Session Memory Limits**: Very large multi-chapter projects with dozens of high-res images should migrate to Supabase Storage / IndexedDB in Phase 2.

---

## 12. Future Roadmap Summary

See `/docs/DEVELOPMENT_ROADMAP.md` for the phased 6-stage commercialization plan.
