import type { VoiceGender, VoiceProfile } from '../../types/studio';

export interface TTSVoiceOption {
  id: string;
  name: string;
  lang: string;
  genderHint: VoiceGender | 'neutral';
}

export interface TTSPreviewResult {
  started: boolean;
  isDemoEngine: boolean;
  providerName: string;
  message: string;
}

/**
 * Pluggable TTS Provider Abstraction.
 * Allows swapping browser SpeechSynthesis demo mode for production neural TTS APIs
 * (ElevenLabs, Google Cloud TTS, OpenAI TTS) without altering editor UI components.
 */
export interface TTSProvider {
  readonly id: string;
  readonly displayName: string;
  readonly isDemoEngine: boolean;
  isSupported(): boolean;
  listVoices(): TTSVoiceOption[];
  speakPreview(text: string, profile: VoiceProfile, onEnd?: () => void): TTSPreviewResult;
  stop(): void;
}

function inferGenderHint(voiceName: string): VoiceGender | 'neutral' {
  const lower = voiceName.toLowerCase();
  if (
    /(female|woman|samantha|victoria|karen|zira|aria|jenny|libby|sonia|natasha|fiona|moira|tessa|kyoko|haruka|nanami)/.test(
      lower
    )
  ) {
    return 'female';
  }
  if (
    /(male|man|daniel|alex|david|mark|george|ryan|guy|christopher|rishi|thomas|oliver|ichiro|keita)/.test(
      lower
    )
  ) {
    return 'male';
  }
  return 'neutral';
}

export class WebSpeechDemoProvider implements TTSProvider {
  readonly id = 'web-speech-demo';
  readonly displayName = 'Browser SpeechSynthesis (Demo Preview)';
  readonly isDemoEngine = true;

  isSupported(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  listVoices(): TTSVoiceOption[] {
    if (!this.isSupported()) return [];
    const voices = window.speechSynthesis.getVoices();
    return voices.map((v) => ({
      id: v.voiceURI,
      name: v.name,
      lang: v.lang,
      genderHint: inferGenderHint(v.name),
    }));
  }

  private pickMatchingVoice(profile: VoiceProfile): SpeechSynthesisVoice | undefined {
    const voices = window.speechSynthesis.getVoices();
    if (voices.length === 0) return undefined;

    const exact = voices.find((v) => v.name === profile.voiceName || v.voiceURI === profile.voiceName);
    if (exact) return exact;

    const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    const pool = englishVoices.length > 0 ? englishVoices : voices;

    const genderMatch = pool.find((v) => inferGenderHint(v.name) === profile.gender);
    return genderMatch || pool[0];
  }

  speakPreview(text: string, profile: VoiceProfile, onEnd?: () => void): TTSPreviewResult {
    if (!this.isSupported()) {
      return {
        started: false,
        isDemoEngine: true,
        providerName: this.displayName,
        message: 'Browser SpeechSynthesis is unavailable in this environment.',
      };
    }

    const trimmed = text.trim();
    if (!trimmed) {
      return {
        started: false,
        isDemoEngine: true,
        providerName: this.displayName,
        message: 'Enter narration text before previewing speech.',
      };
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(trimmed);
    const chosenVoice = this.pickMatchingVoice(profile);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    utterance.rate = Math.max(0.5, Math.min(2.0, profile.speed));
    utterance.pitch = Math.max(0.5, Math.min(2.0, profile.pitch));
    utterance.volume = Math.max(0.0, Math.min(1.0, profile.volume));

    if (onEnd) {
      utterance.onend = onEnd;
      utterance.onerror = onEnd;
    }

    window.speechSynthesis.speak(utterance);

    return {
      started: true,
      isDemoEngine: true,
      providerName: this.displayName,
      message: chosenVoice
        ? `Playing demonstration speech via ${chosenVoice.name} (browser engine).`
        : 'Playing demonstration speech via default browser voice.',
    };
  }

  stop(): void {
    if (this.isSupported()) {
      window.speechSynthesis.cancel();
    }
  }
}

/**
 * Typed placeholder for future server-backed Neural TTS providers.
 * Never fabricates generated audio files without a real provider response.
 */
export class ExternalTTSProviderStub implements TTSProvider {
  readonly id: string;
  readonly displayName: string;
  readonly isDemoEngine = false;

  constructor(id: string, displayName: string) {
    this.id = id;
    this.displayName = displayName;
  }

  isSupported(): boolean {
    return false;
  }

  listVoices(): TTSVoiceOption[] {
    return [];
  }

  speakPreview(_text: string, _profile: VoiceProfile): TTSPreviewResult {
    return {
      started: false,
      isDemoEngine: false,
      providerName: this.displayName,
      message: `${this.displayName} is not connected. Configure a server-side TTS API route to synthesize downloadable audio files.`,
    };
  }

  stop(): void {
    // No-op for unconnected external stub
  }
}

export const webSpeechDemoProvider = new WebSpeechDemoProvider();

export const AVAILABLE_TTS_PROVIDERS: TTSProvider[] = [
  webSpeechDemoProvider,
  new ExternalTTSProviderStub('elevenlabs-stub', 'ElevenLabs Studio TTS (API Key Required)'),
  new ExternalTTSProviderStub('gcp-tts-stub', 'Google Cloud Neural2 TTS (API Key Required)'),
];
