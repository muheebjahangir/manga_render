import React from 'react';
import {
  ArrowRight,
  Captions,
  Film,
  Layers,
  Mic,
  Music,
  Play,
  Sliders,
  Upload,
} from 'lucide-react';
import { HERO_ARTWORK_URL } from '../data/sampleProjects';
import { useStudioStore } from '../store/useStudioStore';

export const LandingPage: React.FC = () => {
  const setActiveView = useStudioStore((s) => s.setActiveView);
  const openProjectInEditor = useStudioStore((s) => s.openProjectInEditor);
  const projects = useStudioStore((s) => s.projects);

  const sampleProjectId = projects[0]?.id;

  return (
    <div className="min-h-screen bg-[#0B0C10] text-[#F4F4F5] flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-[#262A36] bg-[#0B0C10]/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            MangaMotion Studio
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9CA3AF]">
            <a
              href="#capabilities"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <a
              href="#pricing"
              className="hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              Pricing
            </a>
            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Dashboard
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className="px-4 py-2 text-sm font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start Creating
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-5 flex flex-col justify-between py-2">
              <div>
                <p className="text-sm font-medium text-[#3B82F6] mb-4">
                  Motion Comic &amp; Narration Production Workspace
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white leading-[1.08] [text-wrap:balance]">
                  Turn static manga pages into narrated cinema.
                </h1>
                <p className="mt-6 text-base text-[#9CA3AF] leading-relaxed max-w-xl">
                  Import your creator-owned comic pages, choreograph keyframed camera pans and
                  zooms, assign character voices, mix original sound effects, and export playable
                  video directly from one focused dark studio.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setActiveView('dashboard')}
                    className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Start Creating</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {sampleProjectId && (
                    <button
                      type="button"
                      onClick={() => openProjectInEditor(sampleProjectId)}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#E5E7EB] border border-[#262A36] bg-[#13151B] hover:bg-[#1A1D26] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Play className="w-4 h-4 text-[#3B82F6]" />
                      <span>Open Sample Project</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-10 pt-6 border-t border-[#262A36] flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#9CA3AF]">
                <span>PNG, JPG, JPEG &amp; WebP Import</span>
                <span aria-hidden="true">·</span>
                <span>5-Track Timeline Editor</span>
                <span aria-hidden="true">·</span>
                <span>16:9, 9:16 &amp; 1:1 Canvas Capture</span>
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="h-full min-h-[320px] rounded-xl border border-[#262A36] bg-[#13151B] overflow-hidden flex flex-col">
                <div className="px-4 py-2.5 border-b border-[#262A36] flex items-center justify-between text-xs text-[#9CA3AF]">
                  <span>Preview Stage · Neon Ronin: Chapter 01</span>
                  <span className="font-mono-tabular text-[#E5E7EB]">1920×1080 · 16:9</span>
                </div>
                <div className="relative flex-1 bg-[#08090C] overflow-hidden">
                  <img
                    src={HERO_ARTWORK_URL}
                    alt="Original cyberpunk samurai manga illustration on a rain-soaked rooftop"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#08090C]/90 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                    <div className="bg-[#0B0C10]/85 border border-[#262A36] rounded-lg px-4 py-2.5 max-w-md">
                      <p className="text-xs text-[#9CA3AF]">Narrator · Male, deep voice</p>
                      <p className="text-sm font-medium text-white mt-0.5">
                        &ldquo;Rain fell over the upper ward as the last blade cleared its sheath.&rdquo;
                      </p>
                    </div>
                    <div className="hidden sm:block bg-[#0B0C10]/85 border border-[#262A36] rounded-lg px-3 py-2 text-xs font-mono-tabular text-[#3B82F6]">
                      Zoom 1.00× → 1.22×
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Capabilities Bento Showcase */}
        <section id="capabilities" className="border-t border-[#262A36] bg-[#0E1015] py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Built like a non-linear video suite, tuned for sequential art.
              </h2>
              <p className="mt-3 text-base text-[#9CA3AF]">
                Every panel, camera move, character voice, sound effect, and subtitle lives on an
                editable multi-track timeline.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 rounded-xl border border-[#262A36] bg-[#13151B] p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-white font-display text-xl font-semibold">
                    <Film className="w-5 h-5 text-[#7C3AED]" />
                    <span>Cinematic Camera &amp; Effects Engine</span>
                  </div>
                  <p className="mt-3 text-sm text-[#9CA3AF] leading-relaxed max-w-2xl">
                    Apply smooth zoom-in, zoom-out, directional pans, impact shake, fade-in/out, and
                    crossfade transitions per panel. Configure start scale, end scale, X/Y framing,
                    and playback speed with live Canvas preview parity.
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-[#262A36] grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div>
                    <p className="text-[#9CA3AF]">Camera Moves</p>
                    <p className="font-mono-tabular text-white mt-1">10 Presets</p>
                  </div>
                  <div>
                    <p className="text-[#9CA3AF]">Transitions</p>
                    <p className="font-mono-tabular text-white mt-1">Fade &amp; Crossfade</p>
                  </div>
                  <div>
                    <p className="text-[#9CA3AF]">Aspect Ratios</p>
                    <p className="font-mono-tabular text-white mt-1">16:9 · 9:16 · 1:1</p>
                  </div>
                  <div>
                    <p className="text-[#9CA3AF]">Preview Engine</p>
                    <p className="font-mono-tabular text-white mt-1">HTML5 Canvas 2D</p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-[#262A36] bg-[#13151B] p-7 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-3 text-white font-display text-xl font-semibold">
                    <Mic className="w-5 h-5 text-[#3B82F6]" />
                    <span>Character Voice Studio</span>
                  </div>
                  <p className="mt-3 text-sm text-[#9CA3AF] leading-relaxed">
                    Cast male and female profiles for your Narrator, Hero, and Villain with tunable
                    speed, pitch, and volume. Preview lines via browser SpeechSynthesis behind a
                    pluggable TTS provider interface.
                  </p>
                </div>
                <p className="mt-6 pt-4 border-t border-[#262A36] text-xs text-[#9CA3AF]">
                  Honest Demo Speech · Pluggable Neural TTS API Ready
                </p>
              </div>

              <div className="rounded-xl border border-[#262A36] bg-[#13151B] p-7">
                <div className="flex items-center gap-3 text-white font-display text-xl font-semibold">
                  <Music className="w-5 h-5 text-[#7C3AED]" />
                  <span>10-Category SFX &amp; Score Library</span>
                </div>
                <p className="mt-3 text-sm text-[#9CA3AF] leading-relaxed">
                  Audition and place original synthesized Impact, Punch, Explosion, Footsteps, Rain,
                  Wind, Thunder, Suspense, Magic, and Background Music directly onto timeline tracks.
                </p>
              </div>

              <div className="rounded-xl border border-[#262A36] bg-[#13151B] p-7">
                <div className="flex items-center gap-3 text-white font-display text-xl font-semibold">
                  <Captions className="w-5 h-5 text-[#3B82F6]" />
                  <span>Styled Subtitle Track</span>
                </div>
                <p className="mt-3 text-sm text-[#9CA3AF] leading-relaxed">
                  Customize font family, size, text color, outline thickness, drop shadow, and top,
                  middle, or bottom framing with OCR and speech-to-text interfaces ready for expansion.
                </p>
              </div>

              <div className="rounded-xl border border-[#262A36] bg-[#13151B] p-7">
                <div className="flex items-center gap-3 text-white font-display text-xl font-semibold">
                  <Layers className="w-5 h-5 text-[#7C3AED]" />
                  <span>Canvas Capture &amp; JSON Portability</span>
                </div>
                <p className="mt-3 text-sm text-[#9CA3AF] leading-relaxed">
                  Render playable WebM video directly from the browser Canvas and Web Audio mix,
                  inspect FFmpeg MP4 export commands, and save or reload projects as portable JSON.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Workflow Section */}
        <section id="workflow" className="border-t border-[#262A36] py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Four focused steps from raw pages to finished video.
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  num: '01. Import Authorized Art',
                  icon: Upload,
                  desc: 'Drag and drop PNG, JPG, JPEG, or WebP comic pages, reorder sequences, and build your storyboard.',
                },
                {
                  num: '02. Direct Camera Motion',
                  icon: Sliders,
                  desc: 'Set pan paths, zoom curves, shake bursts, and crossfades for every panel clip on the timeline.',
                },
                {
                  num: '03. Layer Voices & SFX',
                  icon: Mic,
                  desc: 'Assign narrator and character voices, place atmospheric rain or impact SFX, and time styled captions.',
                },
                {
                  num: '04. Render & Export',
                  icon: Film,
                  desc: 'Choose 16:9, 9:16, or 1:1 at 720p or 1080p and capture your timeline into a downloadable video.',
                },
              ].map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.num}
                    className="rounded-xl border border-[#262A36] bg-[#13151B] p-6 flex flex-col"
                  >
                    <Icon className="w-5 h-5 text-[#3B82F6] mb-4" />
                    <h3 className="font-display text-base font-semibold text-white">{step.num}</h3>
                    <p className="mt-2 text-sm text-[#9CA3AF] leading-relaxed">{step.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing Preview */}
        <section id="pricing" className="border-t border-[#262A36] bg-[#0E1015] py-20">
          <div className="max-w-7xl mx-auto px-6">
            <div className="max-w-2xl mb-12">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
                Transparent plans for solo creators and dubbing studios.
              </h2>
              <p className="mt-3 text-base text-[#9CA3AF]">
                The current workspace prototype is unlocked for immediate testing—no account or API
                key required.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-xl border border-[#262A36] bg-[#13151B] p-7 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-medium text-[#9CA3AF]">For solo comic creators</p>
                  <h3 className="font-display text-xl font-bold text-white mt-1">Creator</h3>
                  <p className="font-mono-tabular text-3xl font-bold text-white mt-4">
                    $0 <span className="text-sm font-normal text-[#9CA3AF]">/ month</span>
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm text-[#D1D5DB]">
                    <li>Unlimited local browser sessions</li>
                    <li>720p Canvas WebM export</li>
                    <li>10 synthesized SFX &amp; music categories</li>
                    <li>Full JSON project import &amp; export</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('dashboard')}
                  className="mt-8 w-full py-2.5 px-4 text-sm font-medium text-white border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-lg transition-colors cursor-pointer"
                >
                  Launch Workspace
                </button>
              </div>

              <div className="rounded-xl border border-[#7C3AED] bg-[#13151B] p-7 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-medium text-[#A78BFA]">For serialized webtoon channels</p>
                  <h3 className="font-display text-xl font-bold text-white mt-1">Studio Pro</h3>
                  <p className="font-mono-tabular text-3xl font-bold text-white mt-4">
                    $24 <span className="text-sm font-normal text-[#9CA3AF]">/ month</span>
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm text-[#D1D5DB]">
                    <li>1080p &amp; 4K server FFmpeg MP4 renders</li>
                    <li>Connected neural TTS character voices</li>
                    <li>Automated panel &amp; speech-bubble OCR</li>
                    <li>Cloud project sync via Supabase</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('dashboard')}
                  className="mt-8 w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#7C3AED] hover:bg-[#6D28D9] rounded-lg transition-colors cursor-pointer"
                >
                  Try Prototype Now
                </button>
              </div>

              <div className="rounded-xl border border-[#262A36] bg-[#13151B] p-7 flex flex-col justify-between">
                <div>
                  <p className="text-sm font-medium text-[#9CA3AF]">For publishers &amp; dub collectives</p>
                  <h3 className="font-display text-xl font-bold text-white mt-1">Team</h3>
                  <p className="font-mono-tabular text-3xl font-bold text-white mt-4">
                    $68 <span className="text-sm font-normal text-[#9CA3AF]">/ month</span>
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm text-[#D1D5DB]">
                    <li>5 shared editor seats &amp; voice libraries</li>
                    <li>PDF chapter ingestion pipeline</li>
                    <li>Priority batch MP4 export queue</li>
                    <li>Custom subtitle brand presets</li>
                  </ul>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveView('dashboard')}
                  className="mt-8 w-full py-2.5 px-4 text-sm font-medium text-white border border-[#262A36] bg-[#1A1D26] hover:bg-[#232734] rounded-lg transition-colors cursor-pointer"
                >
                  Explore Studio
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#262A36] bg-[#0B0C10]">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#9CA3AF]">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold text-white">MangaMotion Studio</span>
            <span aria-hidden="true">·</span>
            <span>Built exclusively for creator-owned and authorized comic works.</span>
          </div>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Projects Dashboard
            </button>
            {sampleProjectId && (
              <button
                type="button"
                onClick={() => openProjectInEditor(sampleProjectId)}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Sample Editor
              </button>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
};
