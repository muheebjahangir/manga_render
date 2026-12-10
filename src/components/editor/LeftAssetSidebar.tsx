import React, { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ImagePlus,
  Layers,
  Music,
  Play,
  Plus,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';
import { AUDIO_CATEGORIES, SAMPLE_AUDIO_LIBRARY } from '../../data/sampleAudio';
import { webAudioEngine } from '../../services/audio/webAudioEngine';
import {
  importMangaImageFiles,
  validateMangaImageFiles,
} from '../../services/media/imageImporter';
import { useStudioStore } from '../../store/useStudioStore';
import type { AudioCategory, MangaProject } from '../../types/studio';
import { formatBytes, formatTimecode } from '../../utils/formatTime';

interface LeftAssetSidebarProps {
  project: MangaProject;
}

export const LeftAssetSidebar: React.FC<LeftAssetSidebarProps> = ({ project }) => {
  const leftSidebarTab = useStudioStore((s) => s.leftSidebarTab);
  const setLeftSidebarTab = useStudioStore((s) => s.setLeftSidebarTab);
  const selectedPageId = useStudioStore((s) => s.selectedPageId);
  const selectPage = useStudioStore((s) => s.selectPage);
  const addPagesToActiveProject = useStudioStore((s) => s.addPagesToActiveProject);
  const reorderPage = useStudioStore((s) => s.reorderPage);
  const movePageToIndex = useStudioStore((s) => s.movePageToIndex);
  const removePage = useStudioStore((s) => s.removePage);
  const addPageToTimeline = useStudioStore((s) => s.addPageToTimeline);
  const selectClip = useStudioStore((s) => s.selectClip);
  const setCurrentTime = useStudioStore((s) => s.setCurrentTime);
  const addAudioAssetToTimeline = useStudioStore((s) => s.addAudioAssetToTimeline);

  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [dragPageIdx, setDragPageIdx] = useState<number | null>(null);
  const [audioFilter, setAudioFilter] = useState<'All' | AudioCategory>('All');
  const [previewingAudioId, setPreviewingAudioId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFilesSelected = async (files: FileList | File[]) => {
    const { validFiles, errors } = validateMangaImageFiles(files);
    setUploadErrors(errors);
    if (validFiles.length === 0) return;

    const importedPages = await importMangaImageFiles(validFiles, project.pages.length);
    addPagesToActiveProject(importedPages, true);
  };

  const handleDropZone = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleFilesSelected(e.dataTransfer.files);
    }
  };

  const filteredAudio = SAMPLE_AUDIO_LIBRARY.filter(
    (item) => audioFilter === 'All' || item.category === audioFilter
  );

  const toggleAudioPreview = (assetId: string) => {
    if (previewingAudioId === assetId) {
      webAudioEngine.stopAll();
      setPreviewingAudioId(null);
      return;
    }
    const asset = SAMPLE_AUDIO_LIBRARY.find((a) => a.id === assetId);
    if (!asset) return;
    setPreviewingAudioId(assetId);
    webAudioEngine.previewAsset(asset);
    window.setTimeout(() => {
      setPreviewingAudioId((curr) => (curr === assetId ? null : curr));
    }, Math.min(asset.duration, 4.5) * 1000);
  };

  return (
    <aside className="w-full lg:w-[290px] border-b lg:border-b-0 lg:border-r border-[#262A36] bg-[#13151B] flex flex-col shrink-0 min-h-0">
      {/* Sidebar Tabs */}
      <div className="p-2 border-b border-[#262A36] grid grid-cols-3 gap-1 bg-[#0E1015]">
        {(
          [
            { id: 'pages', label: 'Pages', icon: ImagePlus },
            { id: 'storyboard', label: 'Storyboard', icon: Layers },
            { id: 'audio', label: 'Audio', icon: Music },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = leftSidebarTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setLeftSidebarTab(tab.id)}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-[#9CA3AF] hover:text-white hover:bg-[#1A1D26]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {leftSidebarTab === 'pages' && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp"
              onChange={(e) => {
                if (e.target.files) void handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDropZone}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
              }}
              className={`rounded-lg border border-dashed p-4 text-center cursor-pointer transition-colors ${
                isDragOver
                  ? 'border-[#3B82F6] bg-[#3B82F6]/10'
                  : 'border-[#323848] bg-[#0E1015] hover:border-[#7C3AED]'
              }`}
            >
              <Upload className="w-5 h-5 text-[#3B82F6] mx-auto mb-2" />
              <p className="text-xs font-semibold text-white">
                Drop manga pages or click to upload
              </p>
              <p className="text-[11px] text-[#9CA3AF] mt-1">
                PNG, JPG, JPEG, WebP · User-owned artwork only
              </p>
            </div>

            {uploadErrors.length > 0 && (
              <div className="rounded-lg border border-red-500/40 bg-red-950/30 p-2.5 text-xs text-red-200 space-y-1">
                {uploadErrors.map((err) => (
                  <p key={err}>{err}</p>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between text-xs text-[#9CA3AF] pt-1">
              <span>Uploaded Pages</span>
              <span className="font-mono-tabular">{project.pages.length}</span>
            </div>

            {project.pages.length === 0 ? (
              <div className="rounded-lg border border-[#262A36] bg-[#0E1015] p-4 text-xs text-[#9CA3AF] text-center">
                No pages in this project yet. Upload PNG, JPG, or WebP comic artwork above.
              </div>
            ) : (
              <div className="space-y-2">
                {project.pages.map((page, index) => {
                  const isSelected = selectedPageId === page.id;
                  return (
                    <div
                      key={page.id}
                      draggable
                      onDragStart={() => setDragPageIdx(index)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragPageIdx !== null && dragPageIdx !== index) {
                          movePageToIndex(dragPageIdx, index);
                        }
                        setDragPageIdx(null);
                      }}
                      onClick={() => selectPage(page.id)}
                      className={`rounded-lg border p-2 flex items-center gap-2.5 cursor-pointer transition-colors ${
                        isSelected
                          ? 'border-[#7C3AED] bg-[#1A1D26]'
                          : 'border-[#262A36] bg-[#0E1015] hover:border-[#383E50]'
                      }`}
                    >
                      <img
                        src={page.dataUrl}
                        alt={page.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-14 object-cover rounded bg-[#08090C] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-white truncate">{page.name}</p>
                        <p className="text-[11px] text-[#9CA3AF] font-mono-tabular mt-0.5">
                          #{index + 1} · {page.width}×{page.height}
                        </p>
                        <p className="text-[11px] text-[#6B7280] font-mono-tabular">
                          {formatBytes(page.fileSizeBytes)}
                        </p>
                      </div>

                      <div className="flex flex-col gap-1 shrink-0">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              reorderPage(page.id, 'up');
                            }}
                            disabled={index === 0}
                            title="Move page up"
                            className="p-1 text-[#9CA3AF] hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              reorderPage(page.id, 'down');
                            }}
                            disabled={index === project.pages.length - 1}
                            title="Move page down"
                            className="p-1 text-[#9CA3AF] hover:text-white disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              addPageToTimeline(page.id);
                            }}
                            title="Add page clip to timeline"
                            className="p-1 text-[#3B82F6] hover:text-[#60A5FA] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removePage(page.id);
                            }}
                            title="Remove page"
                            className="p-1 text-[#9CA3AF] hover:text-red-400 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="rounded-lg border border-[#262A36] bg-[#0E1015] p-3 text-[11px] text-[#9CA3AF] leading-relaxed">
              PDF import and automatic AI panel splitting interfaces are prepared in the importer
              service for Phase 3 integration.
            </div>
          </>
        )}

        {leftSidebarTab === 'storyboard' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-[#9CA3AF]">
              <span>Timeline Shot Sequence</span>
              <span className="font-mono-tabular">{project.tracks.images.length} shots</span>
            </div>

            {project.tracks.images.length === 0 ? (
              <div className="rounded-lg border border-[#262A36] bg-[#0E1015] p-4 text-xs text-[#9CA3AF]">
                Add uploaded pages from the Pages tab to assemble your storyboard sequence.
              </div>
            ) : (
              project.tracks.images.map((clip, idx) => {
                const page = project.pages.find((p) => p.id === clip.pageId);
                return (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => {
                      selectClip('image', clip.id);
                      setCurrentTime(clip.startTime + 0.05);
                    }}
                    className="w-full text-left rounded-lg border border-[#262A36] bg-[#0E1015] hover:border-[#7C3AED] p-2.5 flex items-center gap-3 transition-colors cursor-pointer"
                  >
                    {page && (
                      <img
                        src={page.dataUrl}
                        alt={clip.label}
                        referrerPolicy="no-referrer"
                        className="w-12 h-10 object-cover rounded bg-[#08090C] shrink-0"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-white truncate">
                        Shot {idx + 1}: {clip.label}
                      </p>
                      <p className="text-[11px] text-[#9CA3AF] font-mono-tabular mt-0.5">
                        {formatTimecode(clip.startTime)} · {clip.duration.toFixed(1)}s ·{' '}
                        {clip.motionPreset}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}

        {leftSidebarTab === 'audio' && (
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-medium text-[#9CA3AF] mb-1">
                Filter by Category
              </label>
              <select
                value={audioFilter}
                onChange={(e) => setAudioFilter(e.target.value as 'All' | AudioCategory)}
                className="w-full px-2.5 py-1.5 text-xs bg-[#0E1015] border border-[#262A36] rounded-md text-white focus:outline-none focus:border-[#7C3AED]"
              >
                <option value="All">All Categories (10)</option>
                {AUDIO_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              {filteredAudio.map((asset) => {
                const isPreviewing = previewingAudioId === asset.id;
                return (
                  <div
                    key={asset.id}
                    className="rounded-lg border border-[#262A36] bg-[#0E1015] p-2.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-white truncate">{asset.name}</p>
                        <p className="text-[11px] text-[#9CA3AF]">
                          {asset.category} ·{' '}
                          <span className="font-mono-tabular">{asset.duration.toFixed(1)}s</span>
                        </p>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#9CA3AF] leading-snug">{asset.description}</p>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => toggleAudioPreview(asset.id)}
                        className={`flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 px-2 text-xs font-medium rounded border transition-colors cursor-pointer ${
                          isPreviewing
                            ? 'border-[#3B82F6] bg-[#3B82F6]/20 text-white'
                            : 'border-[#262A36] bg-[#1A1D26] text-[#D1D5DB] hover:text-white'
                        }`}
                      >
                        {isPreviewing ? (
                          <>
                            <Square className="w-3 h-3" />
                            <span>Stop</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3" />
                            <span>Preview</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => addAudioAssetToTimeline(asset)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 text-xs font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Track</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
