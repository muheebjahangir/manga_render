import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Download, Film, Terminal, X } from 'lucide-react';
import { exportProjectToJson } from '../../services/api/projectRepository';
import { getProjectDuration, getResolutionDimensions } from '../../services/animation/motionEngine';
import {
  buildFFmpegCommandPreview,
  runFFmpegExportFoundation,
  startCanvasVideoExport,
  type CanvasRenderHandle,
} from '../../services/export/videoExportService';
import { useStudioStore } from '../../store/useStudioStore';
import type {
  AspectRatio,
  ExportFormat,
  ExportJobState,
  MangaProject,
  VideoResolution,
} from '../../types/studio';
import { formatBytes, formatTimecode } from '../../utils/formatTime';

interface ExportModalProps {
  project: MangaProject;
}

export const ExportModal: React.FC<ExportModalProps> = ({ project }) => {
  const isOpen = useStudioStore((s) => s.isExportModalOpen);
  const setExportModalOpen = useStudioStore((s) => s.setExportModalOpen);
  const incrementExportedCount = useStudioStore((s) => s.incrementExportedCount);

  const [aspectRatio, setAspectRatio] = useState<AspectRatio>(project.aspectRatio);
  const [resolution, setResolution] = useState<VideoResolution>(project.resolution);
  const [format, setFormat] = useState<ExportFormat>('webm-canvas');
  const [jobState, setJobState] = useState<ExportJobState>({
    stage: 'idle',
    format: 'webm-canvas',
    aspectRatio: project.aspectRatio,
    resolution: project.resolution,
    progress: 0,
    message: 'Select output format and dimensions to start rendering.',
  });

  const renderHandleRef = useRef<CanvasRenderHandle | null>(null);

  if (!isOpen) return null;

  const { width, height } = getResolutionDimensions(aspectRatio, resolution);
  const totalDuration = getProjectDuration(project);
  const isRunning =
    jobState.stage === 'preparing' ||
    jobState.stage === 'rendering-frames' ||
    jobState.stage === 'encoding';

  const handleStartExport = async () => {
    if (format === 'webm-canvas') {
      const handle = startCanvasVideoExport(project, aspectRatio, resolution, (next) => {
        setJobState(next);
      });
      renderHandleRef.current = handle;
      const finalState = await handle.promise;
      if (finalState.stage === 'completed') {
        incrementExportedCount();
      }
    } else {
      await runFFmpegExportFoundation(project, aspectRatio, resolution, (next) => {
        setJobState(next);
      });
    }
  };

  const handleCancelOrClose = () => {
    if (isRunning && renderHandleRef.current) {
      renderHandleRef.current.cancel();
    }
    setExportModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-xl border border-[#262A36] bg-[#13151B] p-6 space-y-5">
        <div className="flex items-center justify-between pb-4 border-b border-[#262A36]">
          <div className="flex items-center gap-2.5">
            <Film className="w-5 h-5 text-[#7C3AED]" />
            <h2 className="font-display text-xl font-semibold text-white">Export Motion Video</h2>
          </div>
          <button
            type="button"
            onClick={handleCancelOrClose}
            className="text-[#9CA3AF] hover:text-white cursor-pointer"
            aria-label="Close export modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Aspect Ratio & Resolution */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">
              Aspect Ratio
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {(['16:9', '9:16', '1:1'] as AspectRatio[]).map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  disabled={isRunning}
                  onClick={() => setAspectRatio(ratio)}
                  className={`py-2 text-xs font-mono-tabular rounded-md border transition-colors cursor-pointer ${
                    aspectRatio === ratio
                      ? 'border-[#7C3AED] bg-[#7C3AED]/20 text-white'
                      : 'border-[#262A36] bg-[#0B0C10] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#D1D5DB] mb-1.5">Resolution</label>
            <div className="grid grid-cols-2 gap-1.5">
              {(['720p', '1080p'] as VideoResolution[]).map((res) => (
                <button
                  key={res}
                  type="button"
                  disabled={isRunning}
                  onClick={() => setResolution(res)}
                  className={`py-2 text-xs font-mono-tabular rounded-md border transition-colors cursor-pointer ${
                    resolution === res
                      ? 'border-[#7C3AED] bg-[#7C3AED]/20 text-white'
                      : 'border-[#262A36] bg-[#0B0C10] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  {res}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Pipeline Choice */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-[#D1D5DB]">Rendering Pipeline</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isRunning}
              onClick={() => setFormat('webm-canvas')}
              className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                format === 'webm-canvas'
                  ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-white'
                  : 'border-[#262A36] bg-[#0B0C10] text-[#9CA3AF] hover:text-white'
              }`}
            >
              <p className="text-xs font-semibold text-white">Canvas Video Capture (WebM)</p>
              <p className="text-[11px] text-[#9CA3AF] mt-1">
                Real client-side MediaRecorder export capturing motion, subtitles, and Web Audio.
              </p>
            </button>

            <button
              type="button"
              disabled={isRunning}
              onClick={() => setFormat('mp4-ffmpeg')}
              className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                format === 'mp4-ffmpeg'
                  ? 'border-[#3B82F6] bg-[#3B82F6]/15 text-white'
                  : 'border-[#262A36] bg-[#0B0C10] text-[#9CA3AF] hover:text-white'
              }`}
            >
              <p className="text-xs font-semibold text-white">MP4 Pipeline (FFmpeg Module)</p>
              <p className="text-[11px] text-[#9CA3AF] mt-1">
                Modular H.264/AAC export adapter requiring FFmpeg.wasm or server FFmpeg worker.
              </p>
            </button>
          </div>
        </div>

        {/* Render Spec Summary */}
        <div className="rounded-lg border border-[#262A36] bg-[#0B0C10] px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9CA3AF]">
          <span>
            Output:{' '}
            <strong className="font-mono-tabular text-white">
              {width}×{height}
            </strong>
          </span>
          <span>
            Duration:{' '}
            <strong className="font-mono-tabular text-white">
              {formatTimecode(totalDuration)}
            </strong>
          </span>
          <span>
            Note: Browser SpeechSynthesis demo cues are preview-only and not muxed into WebM audio.
          </span>
        </div>

        {/* Status & Progress */}
        <div className="rounded-lg border border-[#262A36] bg-[#0E1015] p-4 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-white">Render Status</span>
            <span className="font-mono-tabular text-[#3B82F6]">{jobState.progress}%</span>
          </div>

          <div className="h-2 w-full bg-[#1A1D26] rounded-full overflow-hidden">
            <div
              className="h-full bg-[#7C3AED] transition-all duration-150"
              style={{ width: `${jobState.progress}%` }}
            />
          </div>

          <p className="text-xs text-[#D1D5DB] leading-relaxed">{jobState.message}</p>

          {jobState.stage === 'completed' && jobState.downloadUrl && (
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#262A36]">
              <div className="flex items-center gap-2 text-xs text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  Ready: {jobState.downloadFilename} (
                  {formatBytes(jobState.fileSizeBytes ?? 0)})
                </span>
              </div>
              <a
                href={jobState.downloadUrl}
                download={jobState.downloadFilename}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Video</span>
              </a>
            </div>
          )}

          {jobState.stage === 'unsupported-mp4' && (
            <div className="pt-2 border-t border-[#262A36] space-y-2">
              <div className="flex items-center gap-2 text-xs text-amber-400">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>FFmpeg MP4 Transcode Command (Ready for CLI or Backend Worker)</span>
              </div>
              <div className="rounded bg-[#0B0C10] border border-[#262A36] p-2.5 text-[11px] font-mono-tabular text-[#9CA3AF] overflow-x-auto flex items-start gap-2">
                <Terminal className="w-3.5 h-3.5 text-[#3B82F6] shrink-0 mt-0.5" />
                <code>
                  {buildFFmpegCommandPreview(
                    `${project.title.toLowerCase().replace(/\s+/g, '-')}.webm`,
                    aspectRatio,
                    resolution
                  )}
                </code>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => exportProjectToJson(project)}
            className="px-3.5 py-2 text-xs font-medium text-[#D1D5DB] border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-lg transition-colors cursor-pointer"
          >
            Export Project JSON
          </button>

          <div className="flex items-center gap-2.5">
            {isRunning && (
              <button
                type="button"
                onClick={() => renderHandleRef.current?.cancel()}
                className="px-4 py-2 text-xs font-medium text-red-300 border border-red-500/40 bg-red-950/30 rounded-lg cursor-pointer"
              >
                Cancel Render
              </button>
            )}
            <button
              type="button"
              disabled={isRunning || project.tracks.images.length === 0}
              onClick={handleStartExport}
              className="px-5 py-2 text-xs font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] disabled:opacity-40 rounded-lg transition-colors cursor-pointer"
            >
              {format === 'webm-canvas' ? 'Render Video (Canvas WebM)' : 'Check MP4 Pipeline'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
