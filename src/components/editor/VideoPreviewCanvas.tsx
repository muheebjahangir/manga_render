import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, SkipBack, Volume2, VolumeX } from 'lucide-react';
import {
  getProjectDuration,
  getResolutionDimensions,
  renderFrameToCanvas,
} from '../../services/animation/motionEngine';
import { webAudioEngine } from '../../services/audio/webAudioEngine';
import { webSpeechDemoProvider } from '../../services/voice/ttsProvider';
import { useStudioStore } from '../../store/useStudioStore';
import type { AspectRatio, MangaProject, VideoResolution } from '../../types/studio';
import { formatTimecode } from '../../utils/formatTime';

interface VideoPreviewCanvasProps {
  project: MangaProject;
}

export const VideoPreviewCanvas: React.FC<VideoPreviewCanvasProps> = ({ project }) => {
  const isPlaying = useStudioStore((s) => s.isPlaying);
  const currentTime = useStudioStore((s) => s.currentTime);
  const setIsPlaying = useStudioStore((s) => s.setIsPlaying);
  const setCurrentTime = useStudioStore((s) => s.setCurrentTime);
  const updateActiveProjectMeta = useStudioStore((s) => s.updateActiveProjectMeta);

  const [enableDemoSpeechSync, setEnableDemoSpeechSync] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const spokenIdsRef = useRef<Set<string>>(new Set());
  const projectRef = useRef(project);
  projectRef.current = project;

  const totalDuration = getProjectDuration(project);
  const { width: targetW, height: targetH } = getResolutionDimensions(
    project.aspectRatio,
    project.resolution
  );

  // Preload project images into cache
  useEffect(() => {
    const cache = imageCacheRef.current;
    let active = true;

    project.pages.forEach((page) => {
      if (!cache.has(page.dataUrl)) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (active && canvasRef.current) {
            const ctx = canvasRef.current.getContext('2d');
            if (ctx) {
              renderFrameToCanvas(
                ctx,
                projectRef.current,
                cache,
                useStudioStore.getState().currentTime,
                targetW,
                targetH
              );
            }
          }
        };
        img.src = page.dataUrl;
        cache.set(page.dataUrl, img);
      }
    });

    return () => {
      active = false;
    };
  }, [project.pages, targetW, targetH]);

  // Draw frame whenever currentTime, project settings, or dimensions change
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderFrameToCanvas(ctx, project, imageCacheRef.current, currentTime, targetW, targetH);
  }, [project, currentTime, targetW, targetH]);

  // Playback loop + Web Audio scheduling + optional Browser SpeechSynthesis narration sync
  useEffect(() => {
    if (!isPlaying) {
      webAudioEngine.stopAll();
      webSpeechDemoProvider.stop();
      spokenIdsRef.current.clear();
      return;
    }

    const startOffset = useStudioStore.getState().currentTime;
    const startWall = performance.now();
    const currentProj = projectRef.current;

    webAudioEngine.scheduleTimelineClips(
      [...currentProj.tracks.music, ...currentProj.tracks.sfx],
      startOffset
    );

    let rafId = 0;

    const tick = () => {
      const elapsed = (performance.now() - startWall) / 1000;
      const nextTime = startOffset + elapsed;
      const proj = projectRef.current;
      const dur = getProjectDuration(proj);

      if (nextTime >= dur) {
        setCurrentTime(0);
        setIsPlaying(false);
        return;
      }

      setCurrentTime(nextTime);

      // Trigger demonstration speech cues once as playhead enters narration clips
      if (enableDemoSpeechSync) {
        proj.tracks.narrations.forEach((nar) => {
          if (
            nextTime >= nar.startTime &&
            nextTime <= nar.startTime + 0.35 &&
            !spokenIdsRef.current.has(nar.id)
          ) {
            spokenIdsRef.current.add(nar.id);
            const vp = proj.voiceProfiles.find((v) => v.id === nar.voiceProfileId);
            if (vp) {
              webSpeechDemoProvider.speakPreview(nar.text, vp);
            }
          }
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      webAudioEngine.stopAll();
      webSpeechDemoProvider.stop();
    };
  }, [isPlaying, enableDemoSpeechSync, setCurrentTime, setIsPlaying]);

  const handleTogglePlay = () => {
    if (!isPlaying && currentTime >= totalDuration - 0.1) {
      setCurrentTime(0);
    }
    setIsPlaying(!isPlaying);
  };

  return (
    <section className="flex-1 bg-[#08090C] flex flex-col min-w-0 min-h-0">
      {/* Canvas Stage */}
      <div className="flex-1 flex items-center justify-center p-4 min-h-0 overflow-hidden">
        <div
          className="relative max-w-full max-h-full rounded-lg border border-[#262A36] bg-black overflow-hidden flex items-center justify-center"
          style={{
            aspectRatio:
              project.aspectRatio === '16:9'
                ? '16 / 9'
                : project.aspectRatio === '9:16'
                ? '9 / 16'
                : '1 / 1',
            height: project.aspectRatio === '9:16' ? '100%' : 'auto',
            width: project.aspectRatio === '16:9' ? '100%' : 'auto',
            maxHeight: '100%',
            maxWidth: '100%',
          }}
        >
          <canvas
            ref={canvasRef}
            width={targetW}
            height={targetH}
            className="w-full h-full object-contain block"
          />
        </div>
      </div>

      {/* Transport & Format Controls */}
      <div className="border-t border-[#262A36] bg-[#13151B] px-4 py-2.5 flex flex-wrap items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIsPlaying(false);
              setCurrentTime(0);
            }}
            title="Return to start"
            className="p-2 text-[#9CA3AF] hover:text-white border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-md transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setCurrentTime(Math.max(0, currentTime - 1))}
            title="Step back 1 second"
            className="p-2 text-[#9CA3AF] hover:text-white border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-md transition-colors cursor-pointer"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={handleTogglePlay}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded-md transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <div className="ml-2 font-mono-tabular text-xs text-[#E5E7EB]">
            <span>{formatTimecode(currentTime)}</span>
            <span className="text-[#6B7280] mx-1">/</span>
            <span className="text-[#9CA3AF]">{formatTimecode(totalDuration)}</span>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => setEnableDemoSpeechSync((v) => !v)}
            title="Toggle browser demonstration speech during playback"
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
              enableDemoSpeechSync
                ? 'border-[#3B82F6]/60 bg-[#3B82F6]/15 text-[#E5E7EB]'
                : 'border-[#262A36] bg-[#1A1D26] text-[#9CA3AF]'
            }`}
          >
            {enableDemoSpeechSync ? (
              <Volume2 className="w-3.5 h-3.5 text-[#3B82F6]" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" />
            )}
            <span>Demo Voice Sync</span>
          </button>

          <div className="flex items-center gap-1 bg-[#0B0C10] border border-[#262A36] rounded-md p-0.5">
            {(['16:9', '9:16', '1:1'] as AspectRatio[]).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => updateActiveProjectMeta({ aspectRatio: ratio })}
                className={`px-2.5 py-1 text-xs font-mono-tabular rounded transition-colors cursor-pointer ${
                  project.aspectRatio === ratio
                    ? 'bg-[#7C3AED] text-white'
                    : 'text-[#9CA3AF] hover:text-white'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>

          <select
            aria-label="Preview resolution"
            value={project.resolution}
            onChange={(e) =>
              updateActiveProjectMeta({ resolution: e.target.value as VideoResolution })
            }
            className="px-2.5 py-1.5 text-xs font-mono-tabular bg-[#0B0C10] border border-[#262A36] rounded-md text-white focus:outline-none focus:border-[#7C3AED]"
          >
            <option value="720p">720p</option>
            <option value="1080p">1080p</option>
          </select>
        </div>
      </div>
    </section>
  );
};
