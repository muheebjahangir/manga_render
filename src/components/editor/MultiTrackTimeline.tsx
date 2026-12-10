import React, { useRef } from 'react';
import { Captions, Film, Mic, Music, Volume2, ZoomIn, ZoomOut } from 'lucide-react';
import { getProjectDuration } from '../../services/animation/motionEngine';
import { useStudioStore } from '../../store/useStudioStore';
import type { MangaProject, TrackType } from '../../types/studio';
import { formatTimecode } from '../../utils/formatTime';

interface MultiTrackTimelineProps {
  project: MangaProject;
}

export const MultiTrackTimeline: React.FC<MultiTrackTimelineProps> = ({ project }) => {
  const currentTime = useStudioStore((s) => s.currentTime);
  const selectedClip = useStudioStore((s) => s.selectedClip);
  const timelineZoom = useStudioStore((s) => s.timelineZoom);
  const setCurrentTime = useStudioStore((s) => s.setCurrentTime);
  const setIsPlaying = useStudioStore((s) => s.setIsPlaying);
  const selectClip = useStudioStore((s) => s.selectClip);
  const setTimelineZoom = useStudioStore((s) => s.setTimelineZoom);

  const rulerRef = useRef<HTMLDivElement>(null);
  const totalDuration = Math.max(12, Math.ceil(getProjectDuration(project) + 2));
  const trackWidthPx = totalDuration * timelineZoom;

  const handleRulerSeek = (clientX: number) => {
    const el = rulerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = Math.max(0, clientX - rect.left);
    const nextSec = relX / timelineZoom;
    setIsPlaying(false);
    setCurrentTime(nextSec);
  };

  const timeMarkers: number[] = [];
  for (let sec = 0; sec <= totalDuration; sec += 2) {
    timeMarkers.push(sec);
  }

  const tracks: {
    key: TrackType;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    clipColor: string;
    selectedColor: string;
    items: { id: string; label: string; startTime: number; duration: number }[];
  }[] = [
    {
      key: 'image',
      label: 'Images',
      icon: Film,
      clipColor: 'bg-[#7C3AED]/25 border-[#7C3AED]/60 text-white',
      selectedColor: 'bg-[#7C3AED] border-white text-white',
      items: project.tracks.images.map((c) => ({
        id: c.id,
        label: `${c.label} (${c.motionPreset})`,
        startTime: c.startTime,
        duration: c.duration,
      })),
    },
    {
      key: 'narration',
      label: 'Narration',
      icon: Mic,
      clipColor: 'bg-[#3B82F6]/20 border-[#3B82F6]/50 text-blue-100',
      selectedColor: 'bg-[#3B82F6] border-white text-white',
      items: project.tracks.narrations.map((c) => ({
        id: c.id,
        label: `${c.characterName}: ${c.text}`,
        startTime: c.startTime,
        duration: c.duration,
      })),
    },
    {
      key: 'music',
      label: 'Music',
      icon: Music,
      clipColor: 'bg-emerald-500/20 border-emerald-500/50 text-emerald-100',
      selectedColor: 'bg-emerald-600 border-white text-white',
      items: project.tracks.music.map((c) => ({
        id: c.id,
        label: c.name,
        startTime: c.startTime,
        duration: c.duration,
      })),
    },
    {
      key: 'sfx',
      label: 'SFX',
      icon: Volume2,
      clipColor: 'bg-amber-500/20 border-amber-500/50 text-amber-100',
      selectedColor: 'bg-amber-600 border-white text-white',
      items: project.tracks.sfx.map((c) => ({
        id: c.id,
        label: c.name,
        startTime: c.startTime,
        duration: c.duration,
      })),
    },
    {
      key: 'subtitle',
      label: 'Subtitles',
      icon: Captions,
      clipColor: 'bg-slate-600/35 border-slate-500/60 text-slate-100',
      selectedColor: 'bg-slate-500 border-white text-white',
      items: project.tracks.subtitles.map((c) => ({
        id: c.id,
        label: c.text,
        startTime: c.startTime,
        duration: c.duration,
      })),
    },
  ];

  return (
    <section className="h-[235px] border-t border-[#262A36] bg-[#13151B] flex flex-col shrink-0">
      {/* Timeline Toolbar */}
      <div className="h-9 px-4 border-b border-[#262A36] bg-[#0E1015] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 text-xs text-[#9CA3AF]">
          <span className="font-medium text-white">Multi-Track Timeline</span>
          <span aria-hidden="true">·</span>
          <span>Click any clip to edit properties or click ruler to scrub</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setTimelineZoom(timelineZoom - 12)}
            title="Zoom out timeline"
            className="p-1 text-[#9CA3AF] hover:text-white cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono-tabular text-[11px] text-[#9CA3AF] w-12 text-center">
            {timelineZoom}px/s
          </span>
          <button
            type="button"
            onClick={() => setTimelineZoom(timelineZoom + 12)}
            title="Zoom in timeline"
            className="p-1 text-[#9CA3AF] hover:text-white cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tracks + Scrollable Grid */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Track Labels Column */}
        <div className="w-32 border-r border-[#262A36] bg-[#0E1015] shrink-0 flex flex-col">
          <div className="h-7 border-b border-[#262A36] px-3 flex items-center text-[11px] font-mono-tabular text-[#6B7280]">
            {formatTimecode(currentTime)}
          </div>
          {tracks.map((track) => {
            const Icon = track.icon;
            return (
              <div
                key={track.key}
                className="flex-1 border-b border-[#262A36]/70 px-3 flex items-center gap-2 text-xs text-[#D1D5DB]"
              >
                <Icon className="w-3.5 h-3.5 text-[#9CA3AF] shrink-0" />
                <span className="truncate">{track.label}</span>
              </div>
            );
          })}
        </div>

        {/* Scrollable Time Ruler & Clips */}
        <div className="flex-1 overflow-x-auto overflow-y-hidden relative bg-[#0B0C10]">
          <div style={{ width: `${trackWidthPx}px` }} className="h-full flex flex-col relative">
            {/* Time Ruler */}
            <div
              ref={rulerRef}
              onClick={(e) => handleRulerSeek(e.clientX)}
              className="h-7 border-b border-[#262A36] bg-[#13151B] relative cursor-pointer select-none shrink-0"
            >
              {timeMarkers.map((sec) => (
                <div
                  key={sec}
                  style={{ left: `${sec * timelineZoom}px` }}
                  className="absolute top-0 bottom-0 border-l border-[#262A36] pl-1 text-[10px] font-mono-tabular text-[#9CA3AF] flex items-center"
                >
                  {sec}s
                </div>
              ))}
            </div>

            {/* Track Lanes */}
            {tracks.map((track) => (
              <div
                key={track.key}
                onClick={(e) => {
                  if (e.target === e.currentTarget) {
                    handleRulerSeek(e.clientX);
                  }
                }}
                className="flex-1 border-b border-[#262A36]/70 relative"
              >
                {track.items.map((item) => {
                  const isSelected =
                    selectedClip?.track === track.key && selectedClip?.id === item.id;
                  const left = item.startTime * timelineZoom;
                  const width = Math.max(24, item.duration * timelineZoom);

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        selectClip(track.key, item.id);
                        setCurrentTime(item.startTime + 0.05);
                      }}
                      style={{ left: `${left}px`, width: `${width}px` }}
                      title={`${item.label} (${item.startTime.toFixed(1)}s - ${(
                        item.startTime + item.duration
                      ).toFixed(1)}s)`}
                      className={`absolute top-1 bottom-1 rounded border px-2 text-left text-[11px] font-medium truncate transition-colors cursor-pointer ${
                        isSelected ? track.selectedColor : track.clipColor
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ))}

            {/* Playhead Needle */}
            <div
              style={{ left: `${currentTime * timelineZoom}px` }}
              className="absolute top-0 bottom-0 w-px bg-[#3B82F6] pointer-events-none z-20"
            >
              <div className="w-2.5 h-2.5 -ml-[4.5px] bg-[#3B82F6] rounded-xs" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
