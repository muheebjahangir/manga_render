import { create } from 'zustand';
import { SAMPLE_PROJECTS } from '../data/sampleProjects';
import { getPresetDefaults, getProjectDuration } from '../services/animation/motionEngine';
import type {
  AppView,
  AspectRatio,
  AudioAsset,
  AudioClip,
  ImageClip,
  InspectorTab,
  LeftSidebarTab,
  MangaPage,
  MangaProject,
  MotionPreset,
  NarrationClip,
  SubtitleClip,
  TrackType,
  VideoResolution,
  VoiceProfile,
} from '../types/studio';

interface SelectedClipRef {
  track: TrackType;
  id: string;
}

interface StudioState {
  activeView: AppView;
  projects: MangaProject[];
  activeProjectId: string;
  isPlaying: boolean;
  currentTime: number;
  selectedClip: SelectedClipRef | null;
  selectedPageId: string | null;
  leftSidebarTab: LeftSidebarTab;
  inspectorTab: InspectorTab;
  isExportModalOpen: boolean;
  exportedCount: number;
  timelineZoom: number; // pixels per second

  // Navigation & Project CRUD
  setActiveView: (view: AppView) => void;
  openProjectInEditor: (projectId: string) => void;
  createProject: (title: string, description: string, aspectRatio: AspectRatio, resolution: VideoResolution) => string;
  importProject: (project: MangaProject) => void;
  deleteProject: (projectId: string) => void;
  updateActiveProjectMeta: (patch: Partial<Pick<MangaProject, 'title' | 'description' | 'aspectRatio' | 'resolution' | 'status'>>) => void;

  // Playback & Selection
  setIsPlaying: (playing: boolean) => void;
  setCurrentTime: (time: number) => void;
  selectClip: (track: TrackType, id: string) => void;
  clearSelectedClip: () => void;
  selectPage: (pageId: string | null) => void;
  setLeftSidebarTab: (tab: LeftSidebarTab) => void;
  setInspectorTab: (tab: InspectorTab) => void;
  setExportModalOpen: (open: boolean) => void;
  setTimelineZoom: (pxPerSec: number) => void;
  incrementExportedCount: () => void;

  // Manga Pages & Storyboard
  addPagesToActiveProject: (pages: MangaPage[], appendToTimeline?: boolean) => void;
  reorderPage: (pageId: string, direction: 'up' | 'down') => void;
  movePageToIndex: (fromIndex: number, toIndex: number) => void;
  removePage: (pageId: string) => void;
  addPageToTimeline: (pageId: string) => void;

  // Image / Motion Clips
  updateImageClip: (clipId: string, patch: Partial<ImageClip>) => void;
  applyMotionPresetToClip: (clipId: string, preset: MotionPreset) => void;
  removeImageClip: (clipId: string) => void;

  // Voice & Narration
  addVoiceProfile: (profile: Omit<VoiceProfile, 'id'>) => void;
  updateVoiceProfile: (profileId: string, patch: Partial<VoiceProfile>) => void;
  addNarrationClip: (voiceProfileId: string, text: string, startTime?: number) => void;
  updateNarrationClip: (clipId: string, patch: Partial<NarrationClip>) => void;
  removeNarrationClip: (clipId: string) => void;

  // Audio & SFX
  addAudioAssetToTimeline: (asset: AudioAsset, startTime?: number) => void;
  updateAudioClip: (track: 'music' | 'sfx', clipId: string, patch: Partial<AudioClip>) => void;
  removeAudioClip: (track: 'music' | 'sfx', clipId: string) => void;

  // Subtitles
  addSubtitleClip: (text?: string, startTime?: number) => void;
  updateSubtitleClip: (clipId: string, patch: Partial<SubtitleClip>) => void;
  removeSubtitleClip: (clipId: string) => void;
}

function recalculateSequentialImageStarts(clips: ImageClip[]): ImageClip[] {
  let cursor = 0;
  return clips.map((clip) => {
    const next = { ...clip, startTime: Number(cursor.toFixed(2)) };
    cursor += clip.duration;
    return next;
  });
}

function mutateActiveProject(
  state: StudioState,
  updater: (project: MangaProject) => MangaProject
): Partial<StudioState> {
  return {
    projects: state.projects.map((p) =>
      p.id === state.activeProjectId
        ? { ...updater(p), updatedAt: new Date().toISOString() }
        : p
    ),
  };
}

const DEFAULT_VOICE_PROFILES: VoiceProfile[] = [
  {
    id: 'vp-default-narrator',
    characterName: 'Narrator',
    roleLabel: 'Male, deep voice',
    gender: 'male',
    providerId: 'web-speech-demo',
    voiceName: 'Browser Default Male',
    speed: 0.95,
    pitch: 0.85,
    volume: 0.95,
    style: 'narrative',
    isDemoEngine: true,
  },
  {
    id: 'vp-default-heroine',
    characterName: 'Character A',
    roleLabel: 'Female, soft voice',
    gender: 'female',
    providerId: 'web-speech-demo',
    voiceName: 'Browser Default Female',
    speed: 1.0,
    pitch: 1.1,
    volume: 0.9,
    style: 'calm',
    isDemoEngine: true,
  },
];

export const useStudioStore = create<StudioState>((set, get) => ({
  activeView: 'landing',
  projects: structuredClone(SAMPLE_PROJECTS),
  activeProjectId: SAMPLE_PROJECTS[0].id,
  isPlaying: false,
  currentTime: 0,
  selectedClip: { track: 'image', id: SAMPLE_PROJECTS[0].tracks.images[0].id },
  selectedPageId: SAMPLE_PROJECTS[0].pages[0].id,
  leftSidebarTab: 'pages',
  inspectorTab: 'motion',
  isExportModalOpen: false,
  exportedCount: 1,
  timelineZoom: 48,

  setActiveView: (view) => set({ activeView: view, isPlaying: false }),

  openProjectInEditor: (projectId) => {
    const found = get().projects.find((p) => p.id === projectId);
    if (!found) return;
    set({
      activeProjectId: projectId,
      activeView: 'editor',
      isPlaying: false,
      currentTime: 0,
      selectedPageId: found.pages[0]?.id ?? null,
      selectedClip: found.tracks.images[0]
        ? { track: 'image', id: found.tracks.images[0].id }
        : null,
      inspectorTab: 'motion',
    });
  },

  createProject: (title, description, aspectRatio, resolution) => {
    const id = `proj-${Date.now().toString(36)}`;
    const now = new Date().toISOString();
    const newProject: MangaProject = {
      id,
      title: title.trim() || 'Untitled Motion Comic',
      description:
        description.trim() ||
        'Original creator manga project ready for page import, motion framing, and voice narration.',
      authorNote: 'Created in MangaMotion Studio session.',
      status: 'Draft',
      aspectRatio,
      resolution,
      createdAt: now,
      updatedAt: now,
      pages: [],
      voiceProfiles: structuredClone(DEFAULT_VOICE_PROFILES),
      tracks: {
        images: [],
        narrations: [],
        music: [],
        sfx: [],
        subtitles: [],
      },
    };
    set((state) => ({
      projects: [newProject, ...state.projects],
      activeProjectId: id,
      activeView: 'editor',
      isPlaying: false,
      currentTime: 0,
      selectedClip: null,
      selectedPageId: null,
      leftSidebarTab: 'pages',
      inspectorTab: 'motion',
    }));
    return id;
  },

  importProject: (project) => {
    set((state) => ({
      projects: [project, ...state.projects],
      activeProjectId: project.id,
      activeView: 'editor',
      isPlaying: false,
      currentTime: 0,
      selectedPageId: project.pages[0]?.id ?? null,
      selectedClip: project.tracks.images[0]
        ? { track: 'image', id: project.tracks.images[0].id }
        : null,
    }));
  },

  deleteProject: (projectId) => {
    set((state) => {
      const remaining = state.projects.filter((p) => p.id !== projectId);
      const nextActive =
        state.activeProjectId === projectId
          ? remaining[0]?.id ?? ''
          : state.activeProjectId;
      return { projects: remaining, activeProjectId: nextActive };
    });
  },

  updateActiveProjectMeta: (patch) =>
    set((state) => mutateActiveProject(state, (p) => ({ ...p, ...patch }))),

  setIsPlaying: (playing) => set({ isPlaying: playing }),

  setCurrentTime: (time) => {
    const project = get().projects.find((p) => p.id === get().activeProjectId);
    const maxTime = project ? getProjectDuration(project) : 30;
    set({ currentTime: Math.max(0, Math.min(maxTime, time)) });
  },

  selectClip: (track, id) => {
    const tabMap: Record<TrackType, InspectorTab> = {
      image: 'motion',
      narration: 'voice',
      music: 'audio',
      sfx: 'audio',
      subtitle: 'subtitles',
    };
    set({ selectedClip: { track, id }, inspectorTab: tabMap[track] });
  },

  clearSelectedClip: () => set({ selectedClip: null }),

  selectPage: (pageId) => set({ selectedPageId: pageId }),

  setLeftSidebarTab: (tab) => set({ leftSidebarTab: tab }),

  setInspectorTab: (tab) => set({ inspectorTab: tab }),

  setExportModalOpen: (open) => set({ isExportModalOpen: open }),

  setTimelineZoom: (pxPerSec) => set({ timelineZoom: Math.max(24, Math.min(120, pxPerSec)) }),

  incrementExportedCount: () =>
    set((state) => ({
      exportedCount: state.exportedCount + 1,
      ...mutateActiveProject(state, (p) => ({ ...p, status: 'Exported' })),
    })),

  addPagesToActiveProject: (pages, appendToTimeline = true) =>
    set((state) => {
      let firstNewClipId: string | null = null;
      const updated = mutateActiveProject(state, (project) => {
        const nextPages = [...project.pages, ...pages].map((pg, idx) => ({
          ...pg,
          orderIndex: idx,
        }));
        let nextImages = [...project.tracks.images];
        if (appendToTimeline) {
          const newClips: ImageClip[] = pages.map((pg, idx) => {
            const clipId = `img-clip-${Date.now().toString(36)}-${idx}`;
            if (idx === 0) firstNewClipId = clipId;
            return {
              id: clipId,
              pageId: pg.id,
              label: pg.name.replace(/\.[^.]+$/, ''),
              startTime: 0,
              duration: 4.0,
              motionPreset: idx % 2 === 0 ? 'zoom-in' : 'slow-zoom',
              startZoom: 1.0,
              endZoom: idx % 2 === 0 ? 1.24 : 1.15,
              panX: 0,
              panY: 0,
              animationSpeed: 1.0,
              shakeIntensity: 0,
              transition: 'crossfade',
              transitionDuration: 0.45,
            };
          });
          nextImages = recalculateSequentialImageStarts([...nextImages, ...newClips]);
        }

        return {
          ...project,
          status: project.status === 'Draft' ? 'In Progress' : project.status,
          pages: nextPages,
          tracks: { ...project.tracks, images: nextImages },
        };
      });

      return {
        ...updated,
        selectedPageId: pages[0]?.id ?? state.selectedPageId,
        selectedClip: firstNewClipId
          ? { track: 'image', id: firstNewClipId }
          : state.selectedClip,
      };
    }),

  reorderPage: (pageId, direction) =>
    set((state) =>
      mutateActiveProject(state, (project) => {
        const idx = project.pages.findIndex((p) => p.id === pageId);
        if (idx < 0) return project;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= project.pages.length) return project;

        const nextPages = [...project.pages];
        const [moved] = nextPages.splice(idx, 1);
        nextPages.splice(targetIdx, 0, moved);
        return {
          ...project,
          pages: nextPages.map((pg, i) => ({ ...pg, orderIndex: i })),
        };
      })
    ),

  movePageToIndex: (fromIndex, toIndex) =>
    set((state) =>
      mutateActiveProject(state, (project) => {
        if (
          fromIndex < 0 ||
          toIndex < 0 ||
          fromIndex >= project.pages.length ||
          toIndex >= project.pages.length ||
          fromIndex === toIndex
        ) {
          return project;
        }
        const nextPages = [...project.pages];
        const [moved] = nextPages.splice(fromIndex, 1);
        nextPages.splice(toIndex, 0, moved);
        return {
          ...project,
          pages: nextPages.map((pg, i) => ({ ...pg, orderIndex: i })),
        };
      })
    ),

  removePage: (pageId) =>
    set((state) =>
      mutateActiveProject(state, (project) => {
        const nextPages = project.pages
          .filter((p) => p.id !== pageId)
          .map((pg, i) => ({ ...pg, orderIndex: i }));
        const nextImages = recalculateSequentialImageStarts(
          project.tracks.images.filter((c) => c.pageId !== pageId)
        );
        return {
          ...project,
          pages: nextPages,
          tracks: { ...project.tracks, images: nextImages },
        };
      })
    ),

  addPageToTimeline: (pageId) =>
    set((state) => {
      let newId = '';
      const updated = mutateActiveProject(state, (project) => {
        const page = project.pages.find((p) => p.id === pageId);
        if (!page) return project;
        newId = `img-clip-${Date.now().toString(36)}`;
        const clip: ImageClip = {
          id: newId,
          pageId: page.id,
          label: page.name.replace(/\.[^.]+$/, ''),
          startTime: 0,
          duration: 4.0,
          motionPreset: 'zoom-in',
          startZoom: 1.0,
          endZoom: 1.24,
          panX: 0,
          panY: 0,
          animationSpeed: 1.0,
          shakeIntensity: 0,
          transition: 'crossfade',
          transitionDuration: 0.45,
        };
        const nextImages = recalculateSequentialImageStarts([...project.tracks.images, clip]);
        return {
          ...project,
          tracks: { ...project.tracks, images: nextImages },
        };
      });
      return {
        ...updated,
        selectedClip: newId ? { track: 'image', id: newId } : state.selectedClip,
        inspectorTab: 'motion',
      };
    }),

  updateImageClip: (clipId, patch) =>
    set((state) =>
      mutateActiveProject(state, (project) => {
        const mapped = project.tracks.images.map((c) =>
          c.id === clipId ? { ...c, ...patch } : c
        );
        const nextImages =
          patch.duration !== undefined
            ? recalculateSequentialImageStarts(mapped)
            : mapped;
        return {
          ...project,
          tracks: { ...project.tracks, images: nextImages },
        };
      })
    ),

  applyMotionPresetToClip: (clipId, preset) =>
    set((state) =>
      mutateActiveProject(state, (project) => {
        const defaults = getPresetDefaults(preset);
        const nextImages = project.tracks.images.map((c) =>
          c.id === clipId ? { ...c, motionPreset: preset, ...defaults } : c
        );
        return {
          ...project,
          tracks: { ...project.tracks, images: nextImages },
        };
      })
    ),

  removeImageClip: (clipId) =>
    set((state) => ({
      ...mutateActiveProject(state, (project) => ({
        ...project,
        tracks: {
          ...project.tracks,
          images: recalculateSequentialImageStarts(
            project.tracks.images.filter((c) => c.id !== clipId)
          ),
        },
      })),
      selectedClip:
        state.selectedClip?.id === clipId ? null : state.selectedClip,
    })),

  addVoiceProfile: (profile) =>
    set((state) =>
      mutateActiveProject(state, (project) => ({
        ...project,
        voiceProfiles: [
          ...project.voiceProfiles,
          { ...profile, id: `vp-${Date.now().toString(36)}` },
        ],
      }))
    ),

  updateVoiceProfile: (profileId, patch) =>
    set((state) =>
      mutateActiveProject(state, (project) => ({
        ...project,
        voiceProfiles: project.voiceProfiles.map((vp) =>
          vp.id === profileId ? { ...vp, ...patch } : vp
        ),
      }))
    ),

  addNarrationClip: (voiceProfileId, text, startTime) =>
    set((state) => {
      let newClipId = '';
      const updated = mutateActiveProject(state, (project) => {
        const vp = project.voiceProfiles.find((v) => v.id === voiceProfileId) ?? project.voiceProfiles[0];
        newClipId = `nar-${Date.now().toString(36)}`;
        const wordCount = Math.max(4, text.trim().split(/\s+/).length);
        const estDuration = Math.max(2.0, Math.min(10.0, Number((wordCount * 0.42).toFixed(1))));
        const clip: NarrationClip = {
          id: newClipId,
          voiceProfileId: vp.id,
          characterName: vp.characterName,
          text: text.trim() || 'New character line.',
          startTime: startTime ?? Number(state.currentTime.toFixed(2)),
          duration: estDuration,
          volume: vp.volume,
          audioStatus: 'demo-speech-only',
        };
        return {
          ...project,
          tracks: {
            ...project.tracks,
            narrations: [...project.tracks.narrations, clip],
          },
        };
      });
      return {
        ...updated,
        selectedClip: newClipId ? { track: 'narration', id: newClipId } : state.selectedClip,
        inspectorTab: 'voice',
      };
    }),

  updateNarrationClip: (clipId, patch) =>
    set((state) =>
      mutateActiveProject(state, (project) => ({
        ...project,
        tracks: {
          ...project.tracks,
          narrations: project.tracks.narrations.map((c) =>
            c.id === clipId ? { ...c, ...patch } : c
          ),
        },
      }))
    ),

  removeNarrationClip: (clipId) =>
    set((state) => ({
      ...mutateActiveProject(state, (project) => ({
        ...project,
        tracks: {
          ...project.tracks,
          narrations: project.tracks.narrations.filter((c) => c.id !== clipId),
        },
      })),
      selectedClip:
        state.selectedClip?.id === clipId ? null : state.selectedClip,
    })),

  addAudioAssetToTimeline: (asset, startTime) =>
    set((state) => {
      const track: 'music' | 'sfx' = asset.category === 'Background Music' ? 'music' : 'sfx';
      const newClipId = `${track}-${Date.now().toString(36)}`;
      const updated = mutateActiveProject(state, (project) => {
        const clip: AudioClip = {
          id: newClipId,
          assetId: asset.id,
          name: asset.name,
          category: asset.category,
          track,
          startTime: startTime ?? Number(state.currentTime.toFixed(2)),
          duration: Math.min(asset.duration, track === 'music' ? 12.0 : asset.duration),
          volume: track === 'music' ? 0.38 : 0.72,
        };
        return {
          ...project,
          tracks: {
            ...project.tracks,
            [track]: [...project.tracks[track], clip],
          },
        };
      });
      return {
        ...updated,
        selectedClip: { track, id: newClipId },
        inspectorTab: 'audio',
      };
    }),

  updateAudioClip: (track, clipId, patch) =>
    set((state) =>
      mutateActiveProject(state, (project) => ({
        ...project,
        tracks: {
          ...project.tracks,
          [track]: project.tracks[track].map((c) =>
            c.id === clipId ? { ...c, ...patch } : c
          ),
        },
      }))
    ),

  removeAudioClip: (track, clipId) =>
    set((state) => ({
      ...mutateActiveProject(state, (project) => ({
        ...project,
        tracks: {
          ...project.tracks,
          [track]: project.tracks[track].filter((c) => c.id !== clipId),
        },
      })),
      selectedClip:
        state.selectedClip?.id === clipId ? null : state.selectedClip,
    })),

  addSubtitleClip: (text, startTime) =>
    set((state) => {
      const newId = `sub-${Date.now().toString(36)}`;
      const updated = mutateActiveProject(state, (project) => {
        const sub: SubtitleClip = {
          id: newId,
          text: text?.trim() || 'Enter dialogue or narrator caption here.',
          speaker: 'Narrator',
          startTime: startTime ?? Number(state.currentTime.toFixed(2)),
          duration: 3.5,
          fontFamily: 'Plus Jakarta Sans',
          fontSize: 24,
          color: '#FFFFFF',
          outlineColor: '#0B0C10',
          outlineWidth: 4,
          shadowEnabled: true,
          position: 'bottom',
        };
        return {
          ...project,
          tracks: {
            ...project.tracks,
            subtitles: [...project.tracks.subtitles, sub],
          },
        };
      });
      return {
        ...updated,
        selectedClip: { track: 'subtitle', id: newId },
        inspectorTab: 'subtitles',
      };
    }),

  updateSubtitleClip: (clipId, patch) =>
    set((state) =>
      mutateActiveProject(state, (project) => ({
        ...project,
        tracks: {
          ...project.tracks,
          subtitles: project.tracks.subtitles.map((s) =>
            s.id === clipId ? { ...s, ...patch } : s
          ),
        },
      }))
    ),

  removeSubtitleClip: (clipId) =>
    set((state) => ({
      ...mutateActiveProject(state, (project) => ({
        ...project,
        tracks: {
          ...project.tracks,
          subtitles: project.tracks.subtitles.filter((s) => s.id !== clipId),
        },
      })),
      selectedClip:
        state.selectedClip?.id === clipId ? null : state.selectedClip,
    })),
}));
