# MangaMotion Studio — Proposed Database Schema (PostgreSQL / Supabase)

This schema defines the relational persistence model for Phase 2–5 when migrating from the prototype's in-memory session store to Supabase / PostgreSQL.

---

## Entity Relationship Overview

```
users ──< projects ──< pages ──< panels
                 │
                 ├──< voice_configurations
                 ├──< timeline_tracks ──< timeline_clips
                 └──< export_jobs

users ──< subscriptions
audio_assets (global royalty-free catalog + user-uploaded audio)
```

---

## Table Definitions

### 1. `users`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY` | Maps to `auth.users.id` |
| `email` | `text` | `UNIQUE NOT NULL` | Account email |
| `display_name` | `text` | `NOT NULL` | Creator / studio name |
| `avatar_url` | `text` | `NULL` | Profile picture |
| `created_at` | `timestamptz` | `DEFAULT now()` | |

### 2. `subscriptions`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY` | |
| `user_id` | `uuid` | `REFERENCES users(id) ON DELETE CASCADE` | |
| `plan_tier` | `text` | `NOT NULL` | `'creator' \| 'studio_pro' \| 'team'` |
| `status` | `text` | `NOT NULL` | `'active' \| 'trialing' \| 'past_due' \| 'canceled'` |
| `stripe_customer_id` | `text` | `UNIQUE` | Billing provider ID |
| `monthly_tts_chars_limit` | `integer` | `NOT NULL DEFAULT 50000` | Quota enforcement |
| `current_period_end` | `timestamptz` | `NULL` | |

### 3. `projects`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY` | |
| `user_id` | `uuid` | `REFERENCES users(id) ON DELETE CASCADE` | Owner |
| `title` | `text` | `NOT NULL` | Project title |
| `description` | `text` | `DEFAULT ''` | Synopsis |
| `status` | `text` | `NOT NULL DEFAULT 'Draft'` | `'Draft' \| 'In Progress' \| 'Ready to Export' \| 'Exported'` |
| `aspect_ratio` | `text` | `NOT NULL DEFAULT '16:9'` | `'16:9' \| '9:16' \| '1:1'` |
| `resolution` | `text` | `NOT NULL DEFAULT '1080p'` | `'720p' \| '1080p'` |
| `created_at` | `timestamptz` | `DEFAULT now()` | |
| `updated_at` | `timestamptz` | `DEFAULT now()` | |

### 4. `pages`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY` | |
| `project_id` | `uuid` | `REFERENCES projects(id) ON DELETE CASCADE` | |
| `file_name` | `text` | `NOT NULL` | Original filename |
| `storage_path` | `text` | `NOT NULL` | Object storage key |
| `mime_type` | `text` | `NOT NULL` | `image/png`, `image/jpeg`, `image/webp` |
| `width` | `integer` | `NOT NULL` | Pixel width |
| `height` | `integer` | `NOT NULL` | Pixel height |
| `order_index` | `integer` | `NOT NULL` | Sequence order |
| `source_type` | `text` | `NOT NULL DEFAULT 'image'` | `'image' \| 'pdf-page'` |

### 5. `panels`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY` | |
| `page_id` | `uuid` | `REFERENCES pages(id) ON DELETE CASCADE` | Parent page |
| `label` | `text` | `NOT NULL` | Panel identifier |
| `norm_x` | `real` | `NOT NULL` | Normalized `0..1` |
| `norm_y` | `real` | `NOT NULL` | Normalized `0..1` |
| `norm_width` | `real` | `NOT NULL` | Normalized `0..1` |
| `norm_height` | `real` | `NOT NULL` | Normalized `0..1` |
| `reading_order` | `integer` | `NOT NULL` | Manga/comic reading sequence |

### 6. `voice_configurations`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY` | |
| `project_id` | `uuid` | `REFERENCES projects(id) ON DELETE CASCADE` | |
| `character_name` | `text` | `NOT NULL` | e.g. `Narrator`, `Villain` |
| `role_label` | `text` | `DEFAULT ''` | Descriptive tag |
| `gender` | `text` | `NOT NULL` | `'male' \| 'female'` |
| `provider_id` | `text` | `NOT NULL` | `'web-speech-demo' \| 'elevenlabs' \| 'gcp-tts'` |
| `voice_id` | `text` | `NOT NULL` | External voice ID |
| `speed` | `real` | `DEFAULT 1.0` | `0.5..2.0` |
| `pitch` | `real` | `DEFAULT 1.0` | `0.5..2.0` |
| `volume` | `real` | `DEFAULT 0.95` | `0.0..1.0` |
| `style` | `text` | `DEFAULT 'narrative'` | Speaking emotion/style |

### 7. `audio_assets`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY` | |
| `owner_user_id` | `uuid` | `REFERENCES users(id) NULL` | `NULL` for built-in catalog |
| `name` | `text` | `NOT NULL` | Display name |
| `category` | `text` | `NOT NULL` | `Impact`, `Rain`, `Background Music`, etc. |
| `duration_sec` | `real` | `NOT NULL` | Asset length |
| `storage_path` | `text` | `NULL` | Audio file path or synth preset key |
| `is_loopable` | `boolean` | `DEFAULT false` | |

### 8. `timeline_tracks`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY` | |
| `project_id` | `uuid` | `REFERENCES projects(id) ON DELETE CASCADE` | |
| `track_type` | `text` | `NOT NULL` | `'image' \| 'narration' \| 'music' \| 'sfx' \| 'subtitle'` |
| `label` | `text` | `NOT NULL` | Track display label |
| `is_muted` | `boolean` | `DEFAULT false` | |

### 9. `timeline_clips`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY` | |
| `track_id` | `uuid` | `REFERENCES timeline_tracks(id) ON DELETE CASCADE` | |
| `page_id` | `uuid` | `REFERENCES pages(id) NULL` | For `image` clips |
| `panel_id` | `uuid` | `REFERENCES panels(id) NULL` | Optional sub-panel crop |
| `voice_config_id` | `uuid` | `REFERENCES voice_configurations(id) NULL` | For `narration` clips |
| `audio_asset_id` | `uuid` | `REFERENCES audio_assets(id) NULL` | For `music`/`sfx` clips |
| `start_time` | `real` | `NOT NULL` | Seconds from 0 |
| `duration` | `real` | `NOT NULL` | Seconds |
| `properties` | `jsonb` | `NOT NULL DEFAULT '{}'` | Motion params, narration text/URL, subtitle styling |

### 10. `export_jobs`
| Column | Type | Constraints | Notes |
|---|---|---|---|
| `id` | `uuid` | `PRIMARY KEY` | |
| `project_id` | `uuid` | `REFERENCES projects(id) ON DELETE CASCADE` | |
| `user_id` | `uuid` | `REFERENCES users(id) ON DELETE CASCADE` | |
| `format` | `text` | `NOT NULL` | `'mp4' \| 'webm'` |
| `aspect_ratio` | `text` | `NOT NULL` | `'16:9' \| '9:16' \| '1:1'` |
| `resolution` | `text` | `NOT NULL` | `'720p' \| '1080p'` |
| `status` | `text` | `NOT NULL` | `'queued' \| 'rendering' \| 'completed' \| 'failed'` |
| `progress` | `integer` | `DEFAULT 0` | `0..100` |
| `output_url` | `text` | `NULL` | Signed download URL |
| `error_message` | `text` | `NULL` | Failure diagnostics |
| `created_at` | `timestamptz` | `DEFAULT now()` | |
