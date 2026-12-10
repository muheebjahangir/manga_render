import type { MangaPage, SubtitleClip } from '../../types/studio';

export interface OcrBubbleDetection {
  id: string;
  text: string;
  confidence: number;
  boundingBox: { x: number; y: number; width: number; height: number };
}

/**
 * Provider abstraction prepared for future manga speech-bubble OCR
 * (e.g., MangaOCR, Google Cloud Vision, or Gemini Vision API).
 */
export interface OCRProvider {
  readonly id: string;
  readonly name: string;
  readonly isConfigured: boolean;
  extractTextFromPage(page: MangaPage): Promise<OcrBubbleDetection[]>;
}

/**
 * Provider abstraction prepared for future Speech-to-Text subtitle alignment.
 */
export interface SpeechToTextProvider {
  readonly id: string;
  readonly name: string;
  readonly isConfigured: boolean;
  generateTimedSubtitles(audioBlob: Blob): Promise<SubtitleClip[]>;
}

export class UnconfiguredOCRProvider implements OCRProvider {
  readonly id = 'ocr-unconfigured';
  readonly name = 'Speech Bubble OCR (Provider Not Connected)';
  readonly isConfigured = false;

  async extractTextFromPage(_page: MangaPage): Promise<OcrBubbleDetection[]> {
    throw new Error(
      'OCR provider is not connected in this prototype. Add and time subtitles directly in the Subtitle Inspector.'
    );
  }
}
