import type {
  AspectRatio,
  ExportJobState,
  MangaProject,
  VideoResolution,
} from '../../types/studio';
import {
  getProjectDuration,
  getResolutionDimensions,
  renderFrameToCanvas,
} from '../animation/motionEngine';
import { webAudioEngine } from '../audio/webAudioEngine';

export interface ExportCapabilities {
  mediaRecorderSupported: boolean;
  supportedMimeType: string | null;
  ffmpegWasmAvailable: boolean;
}

export function detectExportCapabilities(): ExportCapabilities {
  const hasMediaRecorder = typeof MediaRecorder !== 'undefined';
  const candidates = [
    'video/webm;codecs=vp9,opus',
    'video/webm;codecs=vp8,opus',
    'video/webm',
  ];
  const supportedMimeType = hasMediaRecorder
    ? candidates.find((mime) => MediaRecorder.isTypeSupported(mime)) ?? null
    : null;

  return {
    mediaRecorderSupported: Boolean(hasMediaRecorder && supportedMimeType),
    supportedMimeType,
    ffmpegWasmAvailable: false, // Requires @ffmpeg/ffmpeg WASM core + COOP/COEP headers or server FFmpeg worker
  };
}

async function preloadProjectImages(project: MangaProject): Promise<Map<string, HTMLImageElement>> {
  const cache = new Map<string, HTMLImageElement>();
  await Promise.all(
    project.pages.map(
      (page) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            cache.set(page.dataUrl, img);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = page.dataUrl;
        })
    )
  );
  return cache;
}

export interface CanvasRenderHandle {
  cancel: () => void;
  promise: Promise<ExportJobState>;
}

/**
 * Real client-side Canvas + Web Audio MediaRecorder video exporter.
 * Captures the actual motion comic canvas, subtitles, and synthesized audio tracks into a playable WebM file.
 */
export function startCanvasVideoExport(
  project: MangaProject,
  aspectRatio: AspectRatio,
  resolution: VideoResolution,
  onProgress: (state: ExportJobState) => void
): CanvasRenderHandle {
  let cancelled = false;
  let recorder: MediaRecorder | null = null;
  let rafId = 0;

  const cancel = () => {
    cancelled = true;
    if (rafId) cancelAnimationFrame(rafId);
    webAudioEngine.stopAll();
    if (recorder && recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {
        // Ignore stop errors during cancellation
      }
    }
  };

  const promise = (async (): Promise<ExportJobState> => {
    const capabilities = detectExportCapabilities();
    if (!capabilities.mediaRecorderSupported || !capabilities.supportedMimeType) {
      const errorState: ExportJobState = {
        stage: 'error',
        format: 'webm-canvas',
        aspectRatio,
        resolution,
        progress: 0,
        message: 'MediaRecorder video capture is not supported in this browser.',
      };
      onProgress(errorState);
      return errorState;
    }

    onProgress({
      stage: 'preparing',
      format: 'webm-canvas',
      aspectRatio,
      resolution,
      progress: 5,
      message: 'Preloading manga panels and initializing render canvas...',
    });

    const imageCache = await preloadProjectImages(project);
    if (cancelled) {
      return {
        stage: 'idle',
        format: 'webm-canvas',
        aspectRatio,
        resolution,
        progress: 0,
        message: 'Export cancelled.',
      };
    }

    const { width, height } = getResolutionDimensions(aspectRatio, resolution);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');

    if (!ctx) {
      const err: ExportJobState = {
        stage: 'error',
        format: 'webm-canvas',
        aspectRatio,
        resolution,
        progress: 0,
        message: 'Failed to acquire 2D rendering context.',
      };
      onProgress(err);
      return err;
    }

    const totalDuration = getProjectDuration(project);
    const canvasStream = canvas.captureStream(30);

    // Route Web Audio SFX & Music into the recorded stream
    const audioCtx = webAudioEngine.getContext();
    const audioDest = audioCtx.createMediaStreamDestination();
    webAudioEngine.scheduleTimelineClips(
      [...project.tracks.music, ...project.tracks.sfx],
      0,
      audioDest
    );

    const combinedStream = new MediaStream([
      ...canvasStream.getVideoTracks(),
      ...audioDest.stream.getAudioTracks(),
    ]);

    const chunks: BlobPart[] = [];
    recorder = new MediaRecorder(combinedStream, {
      mimeType: capabilities.supportedMimeType,
      videoBitsPerSecond: resolution === '1080p' ? 5_500_000 : 3_000_000,
    });

    recorder.ondataavailable = (event) => {
      if (event.data && event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    const completedPromise = new Promise<ExportJobState>((resolve) => {
      if (!recorder) return;
      recorder.onstop = () => {
        webAudioEngine.stopAll();
        if (cancelled) {
          const canceledState: ExportJobState = {
            stage: 'idle',
            format: 'webm-canvas',
            aspectRatio,
            resolution,
            progress: 0,
            message: 'Export cancelled by user.',
          };
          onProgress(canceledState);
          resolve(canceledState);
          return;
        }

        const blob = new Blob(chunks, { type: capabilities.supportedMimeType || 'video/webm' });
        const downloadUrl = URL.createObjectURL(blob);
        const safeName = project.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, '');
        const doneState: ExportJobState = {
          stage: 'completed',
          format: 'webm-canvas',
          aspectRatio,
          resolution,
          progress: 100,
          message: `Rendered ${width}x${height} WebM video with synchronized effects, subtitles, and synthesized audio.`,
          downloadUrl,
          downloadFilename: `${safeName || 'mangamotion'}-${resolution}.webm`,
          fileSizeBytes: blob.size,
        };
        onProgress(doneState);
        resolve(doneState);
      };
    });

    recorder.start(250);
    const startWallTime = performance.now();

    const tick = () => {
      if (cancelled) return;
      const elapsedSec = (performance.now() - startWallTime) / 1000;
      const clamped = Math.min(totalDuration, elapsedSec);

      renderFrameToCanvas(ctx, project, imageCache, clamped, width, height);

      const pct = Math.min(96, Math.round(10 + (clamped / totalDuration) * 86));
      onProgress({
        stage: 'rendering-frames',
        format: 'webm-canvas',
        aspectRatio,
        resolution,
        progress: pct,
        message: `Capturing ${width}x${height} timeline (${clamped.toFixed(1)}s / ${totalDuration.toFixed(1)}s)...`,
      });

      if (elapsedSec < totalDuration) {
        rafId = requestAnimationFrame(tick);
      } else {
        onProgress({
          stage: 'encoding',
          format: 'webm-canvas',
          aspectRatio,
          resolution,
          progress: 98,
          message: 'Finalizing WebM video container...',
        });
        if (recorder && recorder.state !== 'inactive') {
          recorder.stop();
        }
      }
    };

    rafId = requestAnimationFrame(tick);
    return completedPromise;
  })();

  return { cancel, promise };
}

/**
 * Modular FFmpeg MP4 Export Pipeline foundation.
 * Reports honest capability status when FFmpeg.wasm or server-side FFmpeg is not attached.
 */
export function buildFFmpegCommandPreview(
  inputFilename: string,
  aspectRatio: AspectRatio,
  resolution: VideoResolution
): string {
  const { width, height } = getResolutionDimensions(aspectRatio, resolution);
  return `ffmpeg -i "${inputFilename}" -vf "scale=${width}:${height}:force_original_aspect_ratio=decrease,pad=${width}:${height}:(ow-iw)/2:(oh-ih)/2" -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k -movflags +faststart "output-${resolution}.mp4"`;
}

export async function runFFmpegExportFoundation(
  project: MangaProject,
  aspectRatio: AspectRatio,
  resolution: VideoResolution,
  onProgress: (state: ExportJobState) => void
): Promise<ExportJobState> {
  const capabilities = detectExportCapabilities();
  onProgress({
    stage: 'preparing',
    format: 'mp4-ffmpeg',
    aspectRatio,
    resolution,
    progress: 15,
    message: 'Checking FFmpeg.wasm / server transcoding pipeline...',
  });

  await new Promise((r) => setTimeout(r, 350));

  if (!capabilities.ffmpegWasmAvailable) {
    const honestState: ExportJobState = {
      stage: 'unsupported-mp4',
      format: 'mp4-ffmpeg',
      aspectRatio,
      resolution,
      progress: 0,
      message:
        `Direct MP4 (H.264/AAC) encoding requires attaching @ffmpeg/ffmpeg WASM with COOP/COEP headers or a server-side FFmpeg worker. ` +
        `Use "Render Video (Canvas WebM)" right below for an immediate real video download of "${project.title}", then transcode via FFmpeg if MP4 is required.`,
    };
    onProgress(honestState);
    return honestState;
  }

  return {
    stage: 'idle',
    format: 'mp4-ffmpeg',
    aspectRatio,
    resolution,
    progress: 0,
    message: 'Ready.',
  };
}
