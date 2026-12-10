# MangaMotion Studio — API Specification (Backend Proposal)

All endpoints below are prefixed with `/api/v1` and require a valid `Authorization: Bearer <token>` header in production multi-user deployments.

---

## 1. Project Management

### `GET /api/v1/projects`
Lists projects owned by the authenticated user.
- **Query Params**: `?status=In%20Progress&search=ronin`
- **Response (`200 OK`)**: `{ "projects": [ProjectSummary] }`

### `POST /api/v1/projects`
Creates a new motion-comic project.
- **Body**:
  ```json
  {
    "title": "Neon Ronin: Chapter 01",
    "description": "Cyberpunk samurai prologue",
    "aspectRatio": "16:9",
    "resolution": "1080p"
  }
  ```
- **Response (`201 Created`)**: `{ "project": MangaProject }`

### `GET /api/v1/projects/:projectId`
Retrieves full project state including pages, voice configurations, and all five timeline tracks.

### `PATCH /api/v1/projects/:projectId`
Updates project metadata, page ordering, or timeline clip structures.

### `DELETE /api/v1/projects/:projectId`
Deletes a project and associated storage objects.

---

## 2. Uploads & Page Ingestion

### `POST /api/v1/projects/:projectId/uploads/presign`
Generates a signed object-storage upload URL for authorized PNG, JPG, JPEG, or WebP files.
- **Body**: `{ "fileName": "page01.png", "mimeType": "image/png", "fileSizeBytes": 420120 }`
- **Response (`200 OK`)**: `{ "uploadUrl": "...", "storagePath": "...", "pageId": "..." }`

### `POST /api/v1/projects/:projectId/pages/reorder`
Persists a new ordered array of `pageIds`.

### `POST /api/v1/projects/:projectId/pages/:pageId/detect-panels` *(Phase 3)*
Runs computer-vision / AI panel detection and returns normalized `ExtractedPanelRect[]`.

---

## 3. Voice Generation (TTS Proxy)

### `GET /api/v1/voices/providers`
Returns available server-configured TTS providers and voice catalogs.

### `POST /api/v1/projects/:projectId/narration/synthesize`
Server-side TTS proxy route (keeps provider API keys secret).
- **Body**:
  ```json
  {
    "narrationClipId": "nar-1",
    "providerId": "elevenlabs",
    "voiceId": "voice_abc",
    "text": "Rain fell over the upper ward.",
    "speed": 0.95,
    "pitch": 0.9,
    "style": "narrative"
  }
  ```
- **Response (`200 OK`)**: `{ "audioUrl": "https://cdn.../nar-1.mp3", "durationSec": 3.8 }`

---

## 4. Audio Assets

### `GET /api/v1/audio-assets`
Lists royalty-free SFX and background music assets filtered by `?category=Impact`.

### `POST /api/v1/audio-assets/upload`
Allows creators to upload custom licensed `.mp3`/`.wav` stems to their private library.

---

## 5. Video Rendering & Export Management

### `POST /api/v1/projects/:projectId/exports`
Queues a server-side FFmpeg render job (`libx264` MP4).
- **Body**:
  ```json
  {
    "format": "mp4",
    "aspectRatio": "16:9",
    "resolution": "1080p"
  }
  ```
- **Response (`202 Accepted`)**: `{ "exportJobId": "exp-981", "status": "queued" }`

### `GET /api/v1/exports/:exportJobId`
Polls render progress (`queued` | `rendering` | `completed` | `failed`) and returns `outputUrl` once complete.

### `DELETE /api/v1/exports/:exportJobId`
Cancels an active render job or removes a completed export artifact.
