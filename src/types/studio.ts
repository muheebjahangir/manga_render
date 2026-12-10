/**
 * Core domain types for MangaMotion Studio.
 * Designed for clean separation between UI, media engines, and future backend persistence.
 */

export type AppView = 'landing' | 'dashboard' | 'editor';

export type AspectRatio = '16:9' | '9:16' | '1:1';

export type VideoResolution = '720p' | '1080p';

export type ProjectStatus = 'Draft' | 'In Progress' | 'Ready to Export' | 'Exported';

export type MotionPreset =
  | 'none'
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-left'
  | 'pan-right'
  | 'pan-up'
  | 'pan-down'
  | 'slow-zoom'
  | 'fast-zoom'
  | 'shake';

export type TransitionType = 'none' | 'fade-in' | 'fade-out' | 'crossfade';

export type TrackType = 'image' | 'narration' | 'music' | 'sfx' | 'subtitle';

export type InspectorTab = 'motion' | 'voice' | 'audio' | 'subtitles';

export type LeftSidebarTab = 'pages' | 'storyboard' | 'audio';

export type AudioCategory =
  | 'Impact'
  | 'Punch'
  | 'Explosion'
  | 'Footsteps'
  | 'Rain'
  | 'Wind'
  | 'Thunder'
  | 'Suspense'
  | 'Magic'
  | 'Background Music';

export type VoiceGender = 'male' | 'female';

export type VoiceStyle = 'narrative' | 'dramatic' | 'calm' | 'intense' | 'whisper';

export type SubtitlePosition = 'top' | 'middle' | 'bottom';

export type SubtitleFontFamily =
  | 'Plus Jakarta Sans'
  | 'Outfit'
  | 'Georgia'
  | 'JetBrains Mono';

export interface ExtractedPanelRect {
  id: string;
  label: string;
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  width: number; // normalized 0..1
  height: number; // normalized 0..1
}

export interface MangaPage {
  id: string;
  name: string;
  dataUrl: string;
  width: number;
  height: number;
  fileSizeBytes: number;
  mimeType: string;
  orderIndex: number;
  sourceType: 'image' | 'pdf-page' | 'auto-panel';
  extractedPanels?: ExtractedPanelRect[];
}

export interface ImageClip {
  id: string;
  pageId: string;
  label: string;
  startTime: number;
  duration: number;
  motionPreset: MotionPreset;
  startZoom: number; // 1.0 = 100%
  endZoom: number; // e.g., 1.25 = 125%
  panX: number; // -0.5 to 0.5 normalized offset
  panY: number; // -0.5 to 0.5 normalized offset
  animationSpeed: number; // multiplier 0.5 to 2.5
  shakeIntensity: number; // 0 to 1
  transition: TransitionType;
  transitionDuration: number; // seconds
}

export interface VoiceProfile {
  id: string;
  characterName: string;
  roleLabel: string;
  gender: VoiceGender;
  providerId: string; // e.g. 'web-speech-demo' | 'elevenlabs-stub' | 'gcp-tts-stub'
  voiceName: string;
  speed: number; // 0.5 to 2.0
  pitch: number; // 0.5 to 2.0
  volume: number; // 0.0 to 1.0
  style: VoiceStyle;
  isDemoEngine: boolean;
}

export interface NarrationClip {
  id: string;
  voiceProfileId: string;
  characterName: string;
  text: string;
  startTime: number;
  duration: number;
  volume: number; // 0..1
  audioStatus: 'demo-speech-only' | 'generated-audio';
  generatedAudioUrl?: string;
}

export interface AudioAsset {
  id: string;
  name: string;
  category: AudioCategory;
  duration: number;
  description: string;
  isLoopable: boolean;
  synthesisPreset:
    | 'impact'
    | 'punch'
    | 'explosion'
    | 'footsteps'
    | 'rain'
    | 'wind'
    | 'thunder'
    | 'suspense'
    | 'magic'
    | 'music-cyber'
    | 'music-celestial';
}

export interface AudioClip {
  id: string;
  assetId: string;
  name: string;
  category: AudioCategory;
  track: 'music' | 'sfx';
  startTime: number;
  duration: number;
  volume: number; // 0..1
}

export interface SubtitleClip {
  id: string;
  text: string;
  speaker?: string;
  startTime: number;
  duration: number;
  fontFamily: SubtitleFontFamily;
  fontSize: number; // px relative to 720p base
  color: string;
  outlineColor: string;
  outlineWidth: number;
  shadowEnabled: boolean;
  position: SubtitlePosition;
}

export interface ProjectTracks {
  images: ImageClip[];
  narrations: NarrationClip[];
  music: AudioClip[];
  sfx: AudioClip[];
  subtitles: SubtitleClip[];
}

export interface MangaProject {
  id: string;
  title: string;
  description: string;
  authorNote: string;
  status: ProjectStatus;
  aspectRatio: AspectRatio;
  resolution: VideoResolution;
  createdAt: string;
  updatedAt: string;
  pages: MangaPage[];
  voiceProfiles: VoiceProfile[];
  tracks: ProjectTracks;
}

export type ExportFormat = 'webm-canvas' | 'mp4-ffmpeg';

export type ExportStage =
  | 'idle'
  | 'preparing'
  | 'rendering-frames'
  | 'encoding'
  | 'completed'
  | 'unsupported-mp4'
  | 'error';

export interface ExportJobState {
  stage: ExportStage;
  format: ExportFormat;
  aspectRatio: AspectRatio;
  resolution: VideoResolution;
  progress: number; // 0..100
  message: string;
  downloadUrl?: string;
  downloadFilename?: string;
  fileSizeBytes?: number;
}
