import type { ExtractedPanelRect, MangaPage } from '../../types/studio';

export const ACCEPTED_IMAGE_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
] as const;

export const ACCEPTED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];

export interface ImageValidationResult {
  validFiles: File[];
  errors: string[];
}

export function validateMangaImageFiles(files: FileList | File[]): ImageValidationResult {
  const validFiles: File[] = [];
  const errors: string[] = [];

  Array.from(files).forEach((file) => {
    const ext = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();
    const isMimeValid = ACCEPTED_IMAGE_TYPES.includes(
      file.type.toLowerCase() as (typeof ACCEPTED_IMAGE_TYPES)[number]
    );
    const isExtValid = ACCEPTED_EXTENSIONS.includes(ext);

    if (!isMimeValid && !isExtValid) {
      errors.push(`${file.name}: Unsupported format. Upload PNG, JPG, JPEG, or WebP images.`);
      return;
    }

    if (file.size > 25 * 1024 * 1024) {
      errors.push(`${file.name}: Exceeds 25 MB prototype limit.`);
      return;
    }

    validFiles.push(file);
  });

  return { validFiles, errors };
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(`Failed to read image file ${file.name}`));
    reader.readAsDataURL(file);
  });
}

function measureImageDimensions(dataUrl: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 1280, height: img.naturalHeight || 720 });
    img.onerror = () => resolve({ width: 1280, height: 720 });
    img.src = dataUrl;
  });
}

export async function importMangaImageFiles(
  files: File[],
  startingOrderIndex: number
): Promise<MangaPage[]> {
  const pages: MangaPage[] = [];

  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];
    const dataUrl = await readFileAsDataUrl(file);
    const { width, height } = await measureImageDimensions(dataUrl);
    pages.push({
      id: `page-${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 6)}`,
      name: file.name,
      dataUrl,
      width,
      height,
      fileSizeBytes: file.size,
      mimeType: file.type || 'image/png',
      orderIndex: startingOrderIndex + i,
      sourceType: 'image',
    });
  }

  return pages;
}

/**
 * Extensibility interface for future PDF comic/manga import (e.g., via pdfjs-dist).
 */
export interface PDFImportAdapter {
  readonly id: string;
  readonly supportedExtensions: string[];
  extractPages(file: File): Promise<MangaPage[]>;
}

/**
 * Extensibility interface for future AI/computer-vision automatic manga panel detection.
 */
export interface PanelDetectionProvider {
  readonly id: string;
  readonly displayName: string;
  detectPanels(page: MangaPage): Promise<ExtractedPanelRect[]>;
}

export class FuturePanelDetectionStub implements PanelDetectionProvider {
  readonly id = 'panel-detect-stub';
  readonly displayName = 'Automatic Panel Detection (Future CV/AI Adapter)';

  async detectPanels(_page: MangaPage): Promise<ExtractedPanelRect[]> {
    throw new Error(
      'Automatic panel detection requires connecting a vision/CV backend service. Manual framing and timeline zoom/pan are active.'
    );
  }
}
