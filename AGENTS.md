# AGENTS.md — Persistent Instructions for OpenCode

You are working on **MangaMotion Studio**, a web-based motion-comic production SaaS built with React, TypeScript, Vite, Tailwind CSS v4, and Zustand.

## Mandatory Rules for AI Coding Agents

1. **Read Documentation First**: Before making structural or architectural changes, read `/docs/ARCHITECTURE.md`, `/docs/OPENCODE_GUIDE.md`, and `/docs/DATABASE_SCHEMA.md`.
2. **Preserve Existing Functionality**: Keep all six core user journeys working (Project creation & upload, Motion/Camera Canvas preview, AI Voice Studio preview, 10-category Audio/SFX timeline layering, Subtitle styling, and Canvas Video Export + JSON Export/Import).
3. **Strict TypeScript**: Define and update shared interfaces in `src/types/studio.ts`. Zero `any` escape hatches unless strictly typed at external boundaries.
4. **Keep Components Modular**: Keep UI components in `src/pages/` and `src/components/editor/` focused on presentation and user events. Keep math, audio synthesis, TTS adapters, file importers, and video rendering inside `src/services/`.
5. **Avoid Unnecessary Dependencies**: Prefer standard Web APIs (Canvas 2D, Web Audio, MediaRecorder, SpeechSynthesis) and existing packages (`zustand`, `lucide-react`, `motion`) before adding new npm dependencies.
6. **Never Hardcode API Secrets**: Never embed API keys, Supabase service tokens, or TTS keys in client files. Route authenticated third-party calls through server endpoints (`/api/*`) and document env vars in `.env.example`.
7. **Be Honest About Capabilities**: Never fake TTS audio generation, OCR results, or MP4 encoding success. Clearly distinguish browser demonstration engines from server/cloud integrations.
8. **Error Handling**: Validate file uploads (`PNG`, `JPG`, `JPEG`, `WebP`), validate `.mangamotion.json` imports, and surface clear user-facing error messages.
9. **Authorized Content Only**: Only process user-uploaded or project-licensed files. Never add comic scraping or DRM-bypass utilities.
10. **Verify Every Change**: Always run `npm run lint` (`tsc --noEmit`) and `npm run build` after modifying code, and update `/docs/*` when architecture, schemas, or workflows change.
