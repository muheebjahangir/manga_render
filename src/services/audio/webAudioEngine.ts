import { SAMPLE_AUDIO_LIBRARY } from '../../data/sampleAudio';
import type { AudioAsset, AudioClip } from '../../types/studio';

class WebAudioStudioEngine {
  private ctx: AudioContext | null = null;
  private activeNodes: AudioNode[] = [];
  private activeTimers: number[] = [];

  private ensureContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  getContext(): AudioContext {
    return this.ensureContext();
  }

  stopAll(): void {
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers = [];
    this.activeNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped source nodes
      }
    });
    this.activeNodes = [];
  }

  previewAsset(asset: AudioAsset, volume = 0.7): void {
    this.stopAll();
    const ctx = this.ensureContext();
    this.triggerSynthPreset(
      ctx,
      ctx.destination,
      asset.synthesisPreset,
      ctx.currentTime + 0.02,
      Math.min(asset.duration, 4.5),
      volume
    );
  }

  scheduleTimelineClips(
    clips: AudioClip[],
    timelineOffset: number,
    destination?: AudioNode
  ): void {
    this.stopAll();
    const ctx = this.ensureContext();
    const out = destination ?? ctx.destination;
    const baseAudioTime = ctx.currentTime + 0.03;

    clips.forEach((clip) => {
      const asset = SAMPLE_AUDIO_LIBRARY.find((a) => a.id === clip.assetId);
      if (!asset) return;

      const clipEnd = clip.startTime + clip.duration;
      if (clipEnd <= timelineOffset) return;

      const delay = Math.max(0, clip.startTime - timelineOffset);
      const remainingDuration = Math.min(clip.duration, clipEnd - timelineOffset);

      if (remainingDuration > 0.05) {
        this.triggerSynthPreset(
          ctx,
          out,
          asset.synthesisPreset,
          baseAudioTime + delay,
          remainingDuration,
          clip.volume
        );
      }
    });
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const sampleRate = ctx.sampleRate;
    const frameCount = Math.max(1, Math.floor(sampleRate * durationSec));
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private triggerSynthPreset(
    ctx: AudioContext,
    destination: AudioNode,
    preset: AudioAsset['synthesisPreset'],
    startTime: number,
    duration: number,
    volume: number
  ): void {
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.max(0.001, volume), startTime);
    masterGain.connect(destination);
    this.activeNodes.push(masterGain);

    switch (preset) {
      case 'impact': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(1400, startTime);
        osc.frequency.exponentialRampToValueAtTime(220, startTime + 0.45);
        gain.gain.setValueAtTime(0.65, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(duration, 1.8));
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(startTime);
        osc.stop(startTime + Math.min(duration, 1.9));
        this.activeNodes.push(osc, gain);
        break;
      }

      case 'punch': {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, startTime);
        osc.frequency.exponentialRampToValueAtTime(38, startTime + 0.22);
        gain.gain.setValueAtTime(0.9, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.35);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(startTime);
        osc.stop(startTime + 0.4);
        this.activeNodes.push(osc, gain);
        break;
      }

      case 'explosion': {
        const noise = ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(ctx, Math.min(duration, 3.0));
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(750, startTime);
        filter.frequency.exponentialRampToValueAtTime(65, startTime + Math.min(duration, 2.8));
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.85, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(duration, 2.9));
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        noise.start(startTime);
        noise.stop(startTime + Math.min(duration, 3.0));
        this.activeNodes.push(noise, filter, gain);
        break;
      }

      case 'footsteps': {
        const stepInterval = 0.36;
        const count = Math.floor(duration / stepInterval);
        for (let i = 0; i < count; i += 1) {
          const t = startTime + i * stepInterval;
          const noise = ctx.createBufferSource();
          noise.buffer = this.createNoiseBuffer(ctx, 0.12);
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.setValueAtTime(i % 2 === 0 ? 480 : 620, t);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.42, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
          noise.connect(filter);
          filter.connect(gain);
          gain.connect(masterGain);
          noise.start(t);
          noise.stop(t + 0.12);
          this.activeNodes.push(noise, filter, gain);
        }
        break;
      }

      case 'rain': {
        const noise = ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(ctx, Math.min(duration, 8));
        noise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1600, startTime);
        filter.Q.setValueAtTime(0.65, startTime);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.01, startTime);
        gain.gain.linearRampToValueAtTime(0.22, startTime + 0.3);
        gain.gain.setValueAtTime(0.22, startTime + Math.max(0.35, duration - 0.35));
        gain.gain.linearRampToValueAtTime(0.001, startTime + duration);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        noise.start(startTime);
        noise.stop(startTime + duration);
        this.activeNodes.push(noise, filter, gain);
        break;
      }

      case 'wind': {
        const noise = ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(ctx, Math.min(duration, 6));
        noise.loop = true;
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(280, startTime);
        filter.frequency.linearRampToValueAtTime(640, startTime + duration * 0.5);
        filter.frequency.linearRampToValueAtTime(240, startTime + duration);
        filter.Q.setValueAtTime(2.8, startTime);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.01, startTime);
        gain.gain.linearRampToValueAtTime(0.35, startTime + 0.5);
        gain.gain.linearRampToValueAtTime(0.001, startTime + duration);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        noise.start(startTime);
        noise.stop(startTime + duration);
        this.activeNodes.push(noise, filter, gain);
        break;
      }

      case 'thunder': {
        const noise = ctx.createBufferSource();
        noise.buffer = this.createNoiseBuffer(ctx, Math.min(duration, 4));
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(980, startTime);
        filter.frequency.exponentialRampToValueAtTime(70, startTime + Math.min(duration, 3.6));
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.75, startTime);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + Math.min(duration, 3.8));
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        noise.start(startTime);
        noise.stop(startTime + Math.min(duration, 3.9));
        this.activeNodes.push(noise, filter, gain);
        break;
      }

      case 'suspense': {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(65, startTime);
        osc1.frequency.linearRampToValueAtTime(110, startTime + duration);
        osc2.frequency.setValueAtTime(68, startTime);
        osc2.frequency.linearRampToValueAtTime(114, startTime + duration);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(240, startTime);
        filter.frequency.linearRampToValueAtTime(920, startTime + duration);
        gain.gain.setValueAtTime(0.01, startTime);
        gain.gain.linearRampToValueAtTime(0.32, startTime + duration * 0.75);
        gain.gain.linearRampToValueAtTime(0.001, startTime + duration);
        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        osc1.start(startTime);
        osc2.start(startTime);
        osc1.stop(startTime + duration);
        osc2.stop(startTime + duration);
        this.activeNodes.push(osc1, osc2, filter, gain);
        break;
      }

      case 'magic': {
        const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
        notes.forEach((freq, idx) => {
          const t = startTime + idx * 0.14;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.32, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
          osc.connect(gain);
          gain.connect(masterGain);
          osc.start(t);
          osc.stop(t + 0.95);
          this.activeNodes.push(osc, gain);
        });
        break;
      }

      case 'music-cyber':
      case 'music-celestial': {
        const progression =
          preset === 'music-cyber'
            ? [110, 130.81, 98, 146.83] // Am - C - G - Dm bass roots
            : [130.81, 164.81, 146.83, 196]; // C - Em - Dm - G
        const chordDuration = 2.0;
        const loops = Math.max(1, Math.ceil(duration / chordDuration));
        for (let i = 0; i < loops; i += 1) {
          const t = startTime + i * chordDuration;
          if (t >= startTime + duration) break;
          const segDur = Math.min(chordDuration, startTime + duration - t);
          const root = progression[i % progression.length];

          [root, root * 1.5, root * 2].forEach((freq, voiceIdx) => {
            const osc = ctx.createOscillator();
            osc.type = voiceIdx === 0 && preset === 'music-cyber' ? 'sawtooth' : 'triangle';
            osc.frequency.setValueAtTime(freq, t);
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.setValueAtTime(preset === 'music-cyber' ? 520 : 860, t);
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.005, t);
            gain.gain.linearRampToValueAtTime(0.14 / (voiceIdx + 1), t + 0.25);
            gain.gain.linearRampToValueAtTime(0.005, t + segDur);
            osc.connect(filter);
            filter.connect(gain);
            gain.connect(masterGain);
            osc.start(t);
            osc.stop(t + segDur);
            this.activeNodes.push(osc, filter, gain);
          });
        }
        break;
      }
    }
  }
}

export const webAudioEngine = new WebAudioStudioEngine();
