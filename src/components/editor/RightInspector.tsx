import React, { useEffect, useState } from 'react';
import {
  Captions,
  Mic,
  Music,
  Play,
  Plus,
  Sliders,
  Square,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { SAMPLE_AUDIO_LIBRARY } from '../../data/sampleAudio';
import { webAudioEngine } from '../../services/audio/webAudioEngine';
import {
  AVAILABLE_TTS_PROVIDERS,
  webSpeechDemoProvider,
  type TTSVoiceOption,
} from '../../services/voice/ttsProvider';
import { useStudioStore } from '../../store/useStudioStore';
import type {
  InspectorTab,
  MangaProject,
  MotionPreset,
  SubtitleFontFamily,
  SubtitlePosition,
  TransitionType,
  VoiceGender,
  VoiceStyle,
} from '../../types/studio';

interface RightInspectorProps {
  project: MangaProject;
}

const MOTION_PRESETS: { value: MotionPreset; label: string }[] = [
  { value: 'zoom-in', label: 'Zoom In' },
  { value: 'zoom-out', label: 'Zoom Out' },
  { value: 'slow-zoom', label: 'Slow Zoom' },
  { value: 'fast-zoom', label: 'Fast Zoom' },
  { value: 'pan-left', label: 'Pan Left' },
  { value: 'pan-right', label: 'Pan Right' },
  { value: 'pan-up', label: 'Pan Up' },
  { value: 'pan-down', label: 'Pan Down' },
  { value: 'shake', label: 'Shake' },
  { value: 'none', label: 'Static' },
];

export const RightInspector: React.FC<RightInspectorProps> = ({ project }) => {
  const inspectorTab = useStudioStore((s) => s.inspectorTab);
  const setInspectorTab = useStudioStore((s) => s.setInspectorTab);
  const selectedClip = useStudioStore((s) => s.selectedClip);
  const selectClip = useStudioStore((s) => s.selectClip);
  const currentTime = useStudioStore((s) => s.currentTime);

  const updateImageClip = useStudioStore((s) => s.updateImageClip);
  const applyMotionPresetToClip = useStudioStore((s) => s.applyMotionPresetToClip);
  const removeImageClip = useStudioStore((s) => s.removeImageClip);

  const addVoiceProfile = useStudioStore((s) => s.addVoiceProfile);
  const updateVoiceProfile = useStudioStore((s) => s.updateVoiceProfile);
  const addNarrationClip = useStudioStore((s) => s.addNarrationClip);
  const updateNarrationClip = useStudioStore((s) => s.updateNarrationClip);
  const removeNarrationClip = useStudioStore((s) => s.removeNarrationClip);

  const updateAudioClip = useStudioStore((s) => s.updateAudioClip);
  const removeAudioClip = useStudioStore((s) => s.removeAudioClip);

  const addSubtitleClip = useStudioStore((s) => s.addSubtitleClip);
  const updateSubtitleClip = useStudioStore((s) => s.updateSubtitleClip);
  const removeSubtitleClip = useStudioStore((s) => s.removeSubtitleClip);

  // Voice Studio local state
  const [activeVoiceId, setActiveVoiceId] = useState<string>(
    project.voiceProfiles[0]?.id ?? ''
  );
  const [draftNarrationText, setDraftNarrationText] = useState(
    'The neon rain hid every trace of their pursuit across the rooftop.'
  );
  const [speechStatus, setSpeechStatus] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [browserVoices, setBrowserVoices] = useState<TTSVoiceOption[]>([]);
  const [newCharName, setNewCharName] = useState('');
  const [newCharGender, setNewCharGender] = useState<VoiceGender>('female');
  const [showAddChar, setShowAddChar] = useState(false);

  useEffect(() => {
    const loadVoices = () => {
      setBrowserVoices(webSpeechDemoProvider.listVoices());
    };
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.onvoiceschanged = null;
      }
    };
  }, []);

  // Keep active voice synced if project switches
  useEffect(() => {
    if (!project.voiceProfiles.some((vp) => vp.id === activeVoiceId)) {
      setActiveVoiceId(project.voiceProfiles[0]?.id ?? '');
    }
  }, [project.voiceProfiles, activeVoiceId]);

  const activeImageClip =
    selectedClip?.track === 'image'
      ? project.tracks.images.find((c) => c.id === selectedClip.id)
      : project.tracks.images[0];

  const activeNarrationClip =
    selectedClip?.track === 'narration'
      ? project.tracks.narrations.find((c) => c.id === selectedClip.id)
      : undefined;

  const activeAudioClip =
    selectedClip?.track === 'music' || selectedClip?.track === 'sfx'
      ? project.tracks[selectedClip.track].find((c) => c.id === selectedClip.id)
      : project.tracks.sfx[0] ?? project.tracks.music[0];

  const activeSubtitleClip =
    selectedClip?.track === 'subtitle'
      ? project.tracks.subtitles.find((c) => c.id === selectedClip.id)
      : project.tracks.subtitles[0];

  const selectedProfile =
    project.voiceProfiles.find(
      (vp) => vp.id === (activeNarrationClip?.voiceProfileId ?? activeVoiceId)
    ) ?? project.voiceProfiles[0];

  const handlePreviewSpeech = (text: string) => {
    if (!selectedProfile) return;
    const provider =
      AVAILABLE_TTS_PROVIDERS.find((p) => p.id === selectedProfile.providerId) ??
      webSpeechDemoProvider;

    setIsSpeaking(true);
    const res = provider.speakPreview(text, selectedProfile, () => setIsSpeaking(false));
    setSpeechStatus(res.message);
    if (!res.started) {
      setIsSpeaking(false);
    }
  };

  const handleStopSpeech = () => {
    webSpeechDemoProvider.stop();
    setIsSpeaking(false);
    setSpeechStatus('Speech preview stopped.');
  };

  const handleCreateCharacter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCharName.trim()) return;
    addVoiceProfile({
      characterName: newCharName.trim(),
      roleLabel: `${newCharGender === 'male' ? 'Male' : 'Female'}, custom character`,
      gender: newCharGender,
      providerId: 'web-speech-demo',
      voiceName: newCharGender === 'male' ? 'Browser Default Male' : 'Browser Default Female',
      speed: 1.0,
      pitch: newCharGender === 'male' ? 0.9 : 1.12,
      volume: 0.95,
      style: 'dramatic',
      isDemoEngine: true,
    });
    setNewCharName('');
    setShowAddChar(false);
  };

  return (
    <aside className="w-full lg:w-[330px] border-t lg:border-t-0 lg:border-l border-[#262A36] bg-[#13151B] flex flex-col shrink-0 min-h-0">
      {/* Inspector Tabs */}
      <div className="p-2 border-b border-[#262A36] grid grid-cols-4 gap-1 bg-[#0E1015]">
        {(
          [
            { id: 'motion', label: 'Motion', icon: Sliders },
            { id: 'voice', label: 'Voice', icon: Mic },
            { id: 'audio', label: 'Audio', icon: Music },
            { id: 'subtitles', label: 'Subtitles', icon: Captions },
          ] as { id: InspectorTab; label: string; icon: React.ComponentType<{ className?: string }> }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const active = inspectorTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setInspectorTab(tab.id)}
              className={`flex items-center justify-center gap-1 py-2 px-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-[#7C3AED] text-white'
                  : 'text-[#9CA3AF] hover:text-white hover:bg-[#1A1D26]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* MOTION & CAMERA INSPECTOR */}
        {inspectorTab === 'motion' && (
          <>
            {!activeImageClip ? (
              <div className="rounded-lg border border-[#262A36] bg-[#0E1015] p-4 text-xs text-[#9CA3AF]">
                Select an image clip on the timeline or add an uploaded manga page to configure
                zoom, camera pan, shake, and transitions.
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#262A36]">
                  <div className="min-w-0">
                    <p className="text-xs text-[#9CA3AF]">Selected Image Clip</p>
                    <p className="text-sm font-semibold text-white truncate">
                      {activeImageClip.label}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeImageClip(activeImageClip.id)}
                    title="Remove clip from timeline"
                    className="p-1.5 text-[#9CA3AF] hover:text-red-400 border border-[#262A36] bg-[#1A1D26] rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#D1D5DB] mb-2">
                    Camera Motion Preset
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {MOTION_PRESETS.map((preset) => (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() =>
                          applyMotionPresetToClip(activeImageClip.id, preset.value)
                        }
                        className={`py-1.5 px-2.5 text-xs rounded border text-left transition-colors cursor-pointer ${
                          activeImageClip.motionPreset === preset.value
                            ? 'border-[#7C3AED] bg-[#7C3AED]/20 text-white font-medium'
                            : 'border-[#262A36] bg-[#0E1015] text-[#9CA3AF] hover:text-white'
                        }`}
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#262A36]">
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-[#D1D5DB]">Clip Duration</span>
                      <span className="font-mono-tabular text-[#3B82F6]">
                        {activeImageClip.duration.toFixed(1)}s
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={15}
                      step={0.5}
                      value={activeImageClip.duration}
                      onChange={(e) =>
                        updateImageClip(activeImageClip.id, {
                          duration: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#7C3AED]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#D1D5DB]">Start Zoom</span>
                        <span className="font-mono-tabular text-[#9CA3AF]">
                          {activeImageClip.startZoom.toFixed(2)}×
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1.0}
                        max={1.8}
                        step={0.02}
                        value={activeImageClip.startZoom}
                        onChange={(e) =>
                          updateImageClip(activeImageClip.id, {
                            startZoom: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#7C3AED]"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#D1D5DB]">End Zoom</span>
                        <span className="font-mono-tabular text-[#9CA3AF]">
                          {activeImageClip.endZoom.toFixed(2)}×
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1.0}
                        max={1.8}
                        step={0.02}
                        value={activeImageClip.endZoom}
                        onChange={(e) =>
                          updateImageClip(activeImageClip.id, {
                            endZoom: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#7C3AED]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#D1D5DB]">Pan X</span>
                        <span className="font-mono-tabular text-[#9CA3AF]">
                          {activeImageClip.panX.toFixed(2)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-0.35}
                        max={0.35}
                        step={0.01}
                        value={activeImageClip.panX}
                        onChange={(e) =>
                          updateImageClip(activeImageClip.id, { panX: Number(e.target.value) })
                        }
                        className="w-full accent-[#3B82F6]"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#D1D5DB]">Pan Y</span>
                        <span className="font-mono-tabular text-[#9CA3AF]">
                          {activeImageClip.panY.toFixed(2)}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={-0.35}
                        max={0.35}
                        step={0.01}
                        value={activeImageClip.panY}
                        onChange={(e) =>
                          updateImageClip(activeImageClip.id, { panY: Number(e.target.value) })
                        }
                        className="w-full accent-[#3B82F6]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#D1D5DB]">Anim Speed</span>
                        <span className="font-mono-tabular text-[#9CA3AF]">
                          {activeImageClip.animationSpeed.toFixed(2)}×
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={2.0}
                        step={0.05}
                        value={activeImageClip.animationSpeed}
                        onChange={(e) =>
                          updateImageClip(activeImageClip.id, {
                            animationSpeed: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#7C3AED]"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#D1D5DB]">Shake</span>
                        <span className="font-mono-tabular text-[#9CA3AF]">
                          {Math.round(activeImageClip.shakeIntensity * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={activeImageClip.shakeIntensity}
                        onChange={(e) =>
                          updateImageClip(activeImageClip.id, {
                            shakeIntensity: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#7C3AED]"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-3 pt-2 border-t border-[#262A36]">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-[#D1D5DB] mb-1">
                        Transition
                      </label>
                      <select
                        value={activeImageClip.transition}
                        onChange={(e) =>
                          updateImageClip(activeImageClip.id, {
                            transition: e.target.value as TransitionType,
                          })
                        }
                        className="w-full px-2.5 py-1.5 text-xs bg-[#0E1015] border border-[#262A36] rounded text-white focus:outline-none focus:border-[#7C3AED]"
                      >
                        <option value="none">Cut (None)</option>
                        <option value="fade-in">Fade In</option>
                        <option value="fade-out">Fade Out</option>
                        <option value="crossfade">Crossfade</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-[#D1D5DB]">Trans. Dur</span>
                        <span className="font-mono-tabular text-[#9CA3AF]">
                          {activeImageClip.transitionDuration.toFixed(2)}s
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.1}
                        max={1.5}
                        step={0.05}
                        value={activeImageClip.transitionDuration}
                        onChange={(e) =>
                          updateImageClip(activeImageClip.id, {
                            transitionDuration: Number(e.target.value),
                          })
                        }
                        className="w-full accent-[#3B82F6]"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* AI VOICE STUDIO */}
        {inspectorTab === 'voice' && (
          <div className="space-y-4">
            <div className="rounded-lg border border-[#3B82F6]/40 bg-[#3B82F6]/10 p-2.5 text-[11px] text-[#E5E7EB] leading-relaxed">
              Voice preview uses your browser&apos;s built-in SpeechSynthesis engine as a
              demonstration fallback. External neural TTS providers require API credentials and do
              not generate audio files offline.
            </div>

            {/* Character Voice Roster */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-[#D1D5DB]">
                  Character Voice Assignments
                </span>
                <button
                  type="button"
                  onClick={() => setShowAddChar((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs text-[#3B82F6] hover:text-[#60A5FA] cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add Character</span>
                </button>
              </div>

              {showAddChar && (
                <form
                  onSubmit={handleCreateCharacter}
                  className="mb-3 p-2.5 rounded-lg border border-[#262A36] bg-[#0E1015] space-y-2"
                >
                  <input
                    type="text"
                    required
                    value={newCharName}
                    onChange={(e) => setNewCharName(e.target.value)}
                    placeholder="Character name (e.g., Mentor)"
                    className="w-full px-2.5 py-1.5 text-xs bg-[#13151B] border border-[#262A36] rounded text-white focus:outline-none focus:border-[#7C3AED]"
                  />
                  <div className="flex items-center gap-2">
                    <select
                      value={newCharGender}
                      onChange={(e) => setNewCharGender(e.target.value as VoiceGender)}
                      className="flex-1 px-2 py-1.5 text-xs bg-[#13151B] border border-[#262A36] rounded text-white"
                    >
                      <option value="male">Male Voice</option>
                      <option value="female">Female Voice</option>
                    </select>
                    <button
                      type="submit"
                      className="px-3 py-1.5 text-xs font-semibold bg-[#7C3AED] text-white rounded cursor-pointer"
                    >
                      Save
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-1.5">
                {project.voiceProfiles.map((vp) => {
                  const isCurrent = selectedProfile?.id === vp.id;
                  return (
                    <button
                      key={vp.id}
                      type="button"
                      onClick={() => {
                        setActiveVoiceId(vp.id);
                        if (activeNarrationClip) {
                          updateNarrationClip(activeNarrationClip.id, {
                            voiceProfileId: vp.id,
                            characterName: vp.characterName,
                          });
                        }
                      }}
                      className={`w-full text-left px-3 py-2 rounded-lg border transition-colors cursor-pointer ${
                        isCurrent
                          ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-white'
                          : 'border-[#262A36] bg-[#0E1015] text-[#D1D5DB] hover:border-[#383E50]'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{vp.characterName}</span>
                        <span className="text-[11px] font-normal text-[#9CA3AF]">
                          {vp.gender === 'male' ? 'Male' : 'Female'} · {vp.style}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#9CA3AF] mt-0.5">{vp.roleLabel}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedProfile && (
              <div className="space-y-3 pt-3 border-t border-[#262A36]">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#9CA3AF] mb-1">Gender</label>
                    <div className="grid grid-cols-2 gap-1 bg-[#0E1015] p-0.5 rounded border border-[#262A36]">
                      {(['male', 'female'] as VoiceGender[]).map((g) => (
                        <button
                          key={g}
                          type="button"
                          onClick={() => updateVoiceProfile(selectedProfile.id, { gender: g })}
                          className={`py-1 text-xs rounded capitalize cursor-pointer ${
                            selectedProfile.gender === g
                              ? 'bg-[#7C3AED] text-white'
                              : 'text-[#9CA3AF]'
                          }`}
                        >
                          {g}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#9CA3AF] mb-1">Style</label>
                    <select
                      value={selectedProfile.style}
                      onChange={(e) =>
                        updateVoiceProfile(selectedProfile.id, {
                          style: e.target.value as VoiceStyle,
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-[#0E1015] border border-[#262A36] rounded text-white"
                    >
                      <option value="narrative">Narrative</option>
                      <option value="dramatic">Dramatic</option>
                      <option value="calm">Calm</option>
                      <option value="intense">Intense</option>
                      <option value="whisper">Whisper</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#9CA3AF] mb-1">TTS Provider</label>
                  <select
                    value={selectedProfile.providerId}
                    onChange={(e) =>
                      updateVoiceProfile(selectedProfile.id, {
                        providerId: e.target.value,
                        isDemoEngine: e.target.value === 'web-speech-demo',
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-xs bg-[#0E1015] border border-[#262A36] rounded text-white"
                  >
                    {AVAILABLE_TTS_PROVIDERS.map((prov) => (
                      <option key={prov.id} value={prov.id}>
                        {prov.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                {browserVoices.length > 0 && selectedProfile.providerId === 'web-speech-demo' && (
                  <div>
                    <label className="block text-[11px] text-[#9CA3AF] mb-1">
                      Browser Voice ({browserVoices.length} detected)
                    </label>
                    <select
                      value={selectedProfile.voiceName}
                      onChange={(e) =>
                        updateVoiceProfile(selectedProfile.id, { voiceName: e.target.value })
                      }
                      className="w-full px-2.5 py-1.5 text-xs bg-[#0E1015] border border-[#262A36] rounded text-white"
                    >
                      <option value="Browser Default Male">Auto-match Male Voice</option>
                      <option value="Browser Default Female">Auto-match Female Voice</option>
                      {browserVoices.map((bv) => (
                        <option key={bv.id} value={bv.name}>
                          {bv.name} ({bv.lang})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                      <span>Speed</span>
                      <span className="font-mono-tabular">{selectedProfile.speed.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.6}
                      max={1.6}
                      step={0.04}
                      value={selectedProfile.speed}
                      onChange={(e) =>
                        updateVoiceProfile(selectedProfile.id, { speed: Number(e.target.value) })
                      }
                      className="w-full accent-[#7C3AED]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                      <span>Pitch</span>
                      <span className="font-mono-tabular">{selectedProfile.pitch.toFixed(2)}</span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={1.6}
                      step={0.04}
                      value={selectedProfile.pitch}
                      onChange={(e) =>
                        updateVoiceProfile(selectedProfile.id, { pitch: Number(e.target.value) })
                      }
                      className="w-full accent-[#3B82F6]"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                      <span>Vol</span>
                      <span className="font-mono-tabular">
                        {Math.round(selectedProfile.volume * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.1}
                      max={1.0}
                      step={0.05}
                      value={selectedProfile.volume}
                      onChange={(e) =>
                        updateVoiceProfile(selectedProfile.id, {
                          volume: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#7C3AED]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Narration Script & Speech Preview */}
            <div className="space-y-2.5 pt-3 border-t border-[#262A36]">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[#D1D5DB]">
                  {activeNarrationClip
                    ? `Editing Clip (${activeNarrationClip.characterName})`
                    : 'New Narration Line'}
                </label>
                {activeNarrationClip && (
                  <button
                    type="button"
                    onClick={() => removeNarrationClip(activeNarrationClip.id)}
                    className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    Remove Clip
                  </button>
                )}
              </div>

              <textarea
                rows={3}
                value={activeNarrationClip ? activeNarrationClip.text : draftNarrationText}
                onChange={(e) => {
                  if (activeNarrationClip) {
                    updateNarrationClip(activeNarrationClip.id, { text: e.target.value });
                  } else {
                    setDraftNarrationText(e.target.value);
                  }
                }}
                placeholder="Enter dialogue or narrator line..."
                className="w-full px-3 py-2 text-xs bg-[#0E1015] border border-[#262A36] rounded-lg text-white placeholder-[#6B7280] focus:outline-none focus:border-[#7C3AED]"
              />

              {activeNarrationClip && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#9CA3AF] mb-1">Start (s)</label>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      value={activeNarrationClip.startTime}
                      onChange={(e) =>
                        updateNarrationClip(activeNarrationClip.id, {
                          startTime: Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="w-full px-2 py-1 text-xs font-mono-tabular bg-[#0E1015] border border-[#262A36] rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#9CA3AF] mb-1">Duration (s)</label>
                    <input
                      type="number"
                      min={0.5}
                      step={0.1}
                      value={activeNarrationClip.duration}
                      onChange={(e) =>
                        updateNarrationClip(activeNarrationClip.id, {
                          duration: Math.max(0.5, Number(e.target.value)),
                        })
                      }
                      className="w-full px-2 py-1 text-xs font-mono-tabular bg-[#0E1015] border border-[#262A36] rounded text-white"
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    isSpeaking
                      ? handleStopSpeech()
                      : handlePreviewSpeech(
                          activeNarrationClip ? activeNarrationClip.text : draftNarrationText
                        )
                  }
                  className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-medium text-white border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-lg cursor-pointer"
                >
                  {isSpeaking ? <Square className="w-3 h-3" /> : <Play className="w-3 h-3" />}
                  <span>{isSpeaking ? 'Stop Demo Speech' : 'Preview Speech (Demo)'}</span>
                </button>

                {!activeNarrationClip && selectedProfile && (
                  <button
                    type="button"
                    onClick={() =>
                      addNarrationClip(selectedProfile.id, draftNarrationText, currentTime)
                    }
                    className="inline-flex items-center gap-1 py-2 px-3 text-xs font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Clip</span>
                  </button>
                )}
              </div>

              {speechStatus && (
                <p className="text-[11px] text-[#9CA3AF] leading-snug">{speechStatus}</p>
              )}
            </div>
          </div>
        )}

        {/* AUDIO & SFX INSPECTOR */}
        {inspectorTab === 'audio' && (
          <div className="space-y-4">
            {activeAudioClip ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#262A36]">
                  <div className="min-w-0">
                    <p className="text-xs text-[#9CA3AF]">{activeAudioClip.category}</p>
                    <p className="text-sm font-semibold text-white truncate">
                      {activeAudioClip.name}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeAudioClip(activeAudioClip.track, activeAudioClip.id)}
                    className="p-1.5 text-[#9CA3AF] hover:text-red-400 border border-[#262A36] bg-[#1A1D26] rounded cursor-pointer"
                    title="Remove audio clip"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-[#D1D5DB]">Clip Volume</span>
                    <span className="font-mono-tabular text-[#3B82F6]">
                      {Math.round(activeAudioClip.volume * 100)}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={activeAudioClip.volume}
                    onChange={(e) =>
                      updateAudioClip(activeAudioClip.track, activeAudioClip.id, {
                        volume: Number(e.target.value),
                      })
                    }
                    className="w-full accent-[#7C3AED]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#D1D5DB] mb-1">Start Time (s)</label>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      value={activeAudioClip.startTime}
                      onChange={(e) =>
                        updateAudioClip(activeAudioClip.track, activeAudioClip.id, {
                          startTime: Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-[#0E1015] border border-[#262A36] rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#D1D5DB] mb-1">Duration (s)</label>
                    <input
                      type="number"
                      min={0.3}
                      step={0.1}
                      value={activeAudioClip.duration}
                      onChange={(e) =>
                        updateAudioClip(activeAudioClip.track, activeAudioClip.id, {
                          duration: Math.max(0.3, Number(e.target.value)),
                        })
                      }
                      className="w-full px-2.5 py-1.5 text-xs font-mono-tabular bg-[#0E1015] border border-[#262A36] rounded text-white"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const asset = SAMPLE_AUDIO_LIBRARY.find(
                      (a) => a.id === activeAudioClip.assetId
                    );
                    if (asset) webAudioEngine.previewAsset(asset, activeAudioClip.volume);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 py-2 px-3 text-xs font-medium text-white border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-lg cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 text-[#3B82F6]" />
                  <span>Audition at Current Volume</span>
                </button>
              </div>
            ) : (
              <div className="rounded-lg border border-[#262A36] bg-[#0E1015] p-4 text-xs text-[#9CA3AF]">
                Add sound effects or background music from the Left Sidebar Audio tab, then click
                any audio clip on the timeline to mix volume and timing.
              </div>
            )}

            {/* Quick list of placed audio clips */}
            <div className="pt-3 border-t border-[#262A36] space-y-2">
              <p className="text-xs font-medium text-[#D1D5DB]">Placed Timeline Audio</p>
              {[...project.tracks.music, ...project.tracks.sfx].map((clip) => (
                <button
                  key={clip.id}
                  type="button"
                  onClick={() => selectClip(clip.track, clip.id)}
                  className={`w-full text-left px-2.5 py-2 rounded border text-xs flex items-center justify-between cursor-pointer ${
                    activeAudioClip?.id === clip.id
                      ? 'border-[#7C3AED] bg-[#7C3AED]/15 text-white'
                      : 'border-[#262A36] bg-[#0E1015] text-[#9CA3AF] hover:text-white'
                  }`}
                >
                  <span className="truncate">{clip.name}</span>
                  <span className="font-mono-tabular text-[11px] shrink-0 ml-2">
                    {clip.startTime.toFixed(1)}s
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* SUBTITLES INSPECTOR */}
        {inspectorTab === 'subtitles' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#D1D5DB]">Subtitle Editor</span>
              <button
                type="button"
                onClick={() => addSubtitleClip(undefined, currentTime)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add at Playhead</span>
              </button>
            </div>

            {!activeSubtitleClip ? (
              <div className="rounded-lg border border-[#262A36] bg-[#0E1015] p-4 text-xs text-[#9CA3AF]">
                No subtitle selected. Click &ldquo;Add at Playhead&rdquo; or select a subtitle clip
                on the timeline.
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-[#9CA3AF]">Caption Text</span>
                  <button
                    type="button"
                    onClick={() => removeSubtitleClip(activeSubtitleClip.id)}
                    className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
                  >
                    Delete Subtitle
                  </button>
                </div>

                <textarea
                  rows={2}
                  value={activeSubtitleClip.text}
                  onChange={(e) =>
                    updateSubtitleClip(activeSubtitleClip.id, { text: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs bg-[#0E1015] border border-[#262A36] rounded-lg text-white focus:outline-none focus:border-[#7C3AED]"
                />

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#9CA3AF] mb-1">Speaker</label>
                    <input
                      type="text"
                      value={activeSubtitleClip.speaker ?? ''}
                      onChange={(e) =>
                        updateSubtitleClip(activeSubtitleClip.id, { speaker: e.target.value })
                      }
                      className="w-full px-2 py-1 text-xs bg-[#0E1015] border border-[#262A36] rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#9CA3AF] mb-1">Start (s)</label>
                    <input
                      type="number"
                      min={0}
                      step={0.1}
                      value={activeSubtitleClip.startTime}
                      onChange={(e) =>
                        updateSubtitleClip(activeSubtitleClip.id, {
                          startTime: Math.max(0, Number(e.target.value)),
                        })
                      }
                      className="w-full px-2 py-1 text-xs font-mono-tabular bg-[#0E1015] border border-[#262A36] rounded text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#9CA3AF] mb-1">Duration (s)</label>
                    <input
                      type="number"
                      min={0.5}
                      step={0.1}
                      value={activeSubtitleClip.duration}
                      onChange={(e) =>
                        updateSubtitleClip(activeSubtitleClip.id, {
                          duration: Math.max(0.5, Number(e.target.value)),
                        })
                      }
                      className="w-full px-2 py-1 text-xs font-mono-tabular bg-[#0E1015] border border-[#262A36] rounded text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-[#9CA3AF] mb-1">Font Family</label>
                    <select
                      value={activeSubtitleClip.fontFamily}
                      onChange={(e) =>
                        updateSubtitleClip(activeSubtitleClip.id, {
                          fontFamily: e.target.value as SubtitleFontFamily,
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-[#0E1015] border border-[#262A36] rounded text-white"
                    >
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                      <option value="Outfit">Outfit Display</option>
                      <option value="Georgia">Georgia Serif</option>
                      <option value="JetBrains Mono">JetBrains Mono</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#9CA3AF] mb-1">Position</label>
                    <select
                      value={activeSubtitleClip.position}
                      onChange={(e) =>
                        updateSubtitleClip(activeSubtitleClip.id, {
                          position: e.target.value as SubtitlePosition,
                        })
                      }
                      className="w-full px-2 py-1.5 text-xs bg-[#0E1015] border border-[#262A36] rounded text-white"
                    >
                      <option value="bottom">Bottom</option>
                      <option value="middle">Middle</option>
                      <option value="top">Top</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                      <span>Font Size</span>
                      <span className="font-mono-tabular">{activeSubtitleClip.fontSize}px</span>
                    </div>
                    <input
                      type="range"
                      min={14}
                      max={44}
                      step={1}
                      value={activeSubtitleClip.fontSize}
                      onChange={(e) =>
                        updateSubtitleClip(activeSubtitleClip.id, {
                          fontSize: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#7C3AED]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-[#9CA3AF] mb-1">
                      <span>Outline</span>
                      <span className="font-mono-tabular">
                        {activeSubtitleClip.outlineWidth}px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={8}
                      step={1}
                      value={activeSubtitleClip.outlineWidth}
                      onChange={(e) =>
                        updateSubtitleClip(activeSubtitleClip.id, {
                          outlineWidth: Number(e.target.value),
                        })
                      }
                      className="w-full accent-[#3B82F6]"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <label className="flex items-center gap-2 text-xs text-[#D1D5DB]">
                    <span>Text</span>
                    <input
                      type="color"
                      value={activeSubtitleClip.color}
                      onChange={(e) =>
                        updateSubtitleClip(activeSubtitleClip.id, { color: e.target.value })
                      }
                      className="w-7 h-6 bg-transparent border border-[#262A36] rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center gap-2 text-xs text-[#D1D5DB]">
                    <span>Outline</span>
                    <input
                      type="color"
                      value={activeSubtitleClip.outlineColor}
                      onChange={(e) =>
                        updateSubtitleClip(activeSubtitleClip.id, {
                          outlineColor: e.target.value,
                        })
                      }
                      className="w-7 h-6 bg-transparent border border-[#262A36] rounded cursor-pointer"
                    />
                  </label>

                  <label className="flex items-center gap-1.5 text-xs text-[#D1D5DB] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={activeSubtitleClip.shadowEnabled}
                      onChange={(e) =>
                        updateSubtitleClip(activeSubtitleClip.id, {
                          shadowEnabled: e.target.checked,
                        })
                      }
                      className="accent-[#7C3AED]"
                    />
                    <span>Shadow</span>
                  </label>
                </div>
              </div>
            )}

            <div className="rounded-lg border border-[#262A36] bg-[#0E1015] p-3 text-[11px] text-[#9CA3AF] leading-relaxed">
              Future OCR speech-bubble extraction and Speech-to-Text auto-timing providers are
              defined in the OCR service layer.
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
