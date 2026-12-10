import type {
  AspectRatio,
  ImageClip,
  MangaPage,
  MangaProject,
  MotionPreset,
  SubtitleClip,
  VideoResolution,
} from '../../types/studio';

export interface EvaluatedTransform {
  scale: number;
  offsetX: number; // normalized fraction of canvas width
  offsetY: number; // normalized fraction of canvas height
  opacity: number;
  shakeX: number; // pixels at 720p baseline
  shakeY: number;
}

export function getResolutionDimensions(
  aspectRatio: AspectRatio,
  resolution: VideoResolution
): { width: number; height: number } {
  const shortSide = resolution === '1080p' ? 1080 : 720;
  switch (aspectRatio) {
    case '16:9':
      return resolution === '1080p'
        ? { width: 1920, height: 1080 }
        : { width: 1280, height: 720 };
    case '9:16':
      return resolution === '1080p'
        ? { width: 1080, height: 1920 }
        : { width: 720, height: 1280 };
    case '1:1':
      return { width: shortSide, height: shortSide };
  }
}

export function getPresetDefaults(preset: MotionPreset): Partial<ImageClip> {
  switch (preset) {
    case 'zoom-in':
      return { startZoom: 1.0, endZoom: 1.26, panX: 0, panY: 0, animationSpeed: 1.0, shakeIntensity: 0 };
    case 'zoom-out':
      return { startZoom: 1.28, endZoom: 1.0, panX: 0, panY: 0, animationSpeed: 1.0, shakeIntensity: 0 };
    case 'slow-zoom':
      return { startZoom: 1.0, endZoom: 1.15, panX: 0, panY: -0.02, animationSpeed: 0.75, shakeIntensity: 0 };
    case 'fast-zoom':
      return { startZoom: 1.0, endZoom: 1.42, panX: 0, panY: 0, animationSpeed: 1.5, shakeIntensity: 0.25 };
    case 'pan-left':
      return { startZoom: 1.18, endZoom: 1.18, panX: -0.14, panY: 0, animationSpeed: 1.0, shakeIntensity: 0 };
    case 'pan-right':
      return { startZoom: 1.18, endZoom: 1.18, panX: 0.14, panY: 0, animationSpeed: 1.0, shakeIntensity: 0 };
    case 'pan-up':
      return { startZoom: 1.2, endZoom: 1.2, panX: 0, panY: -0.14, animationSpeed: 1.0, shakeIntensity: 0 };
    case 'pan-down':
      return { startZoom: 1.2, endZoom: 1.2, panX: 0, panY: 0.14, animationSpeed: 1.0, shakeIntensity: 0 };
    case 'shake':
      return { startZoom: 1.12, endZoom: 1.16, panX: 0, panY: 0, animationSpeed: 1.3, shakeIntensity: 0.85 };
    case 'none':
    default:
      return { startZoom: 1.0, endZoom: 1.0, panX: 0, panY: 0, animationSpeed: 1.0, shakeIntensity: 0 };
  }
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function evaluateClipTransform(clip: ImageClip, globalTime: number): EvaluatedTransform {
  const localTime = Math.max(0, globalTime - clip.startTime);
  const rawProgress = clip.duration > 0 ? Math.min(1, localTime / clip.duration) : 0;
  const speedAdjusted = Math.min(1, rawProgress * Math.max(0.3, clip.animationSpeed));
  const eased = easeInOutCubic(speedAdjusted);

  let startPanX = 0;
  let endPanX = clip.panX;
  let startPanY = 0;
  let endPanY = clip.panY;

  if (clip.motionPreset === 'pan-left') {
    startPanX = 0.08;
    endPanX = clip.panX !== 0 ? clip.panX : -0.12;
  } else if (clip.motionPreset === 'pan-right') {
    startPanX = -0.08;
    endPanX = clip.panX !== 0 ? clip.panX : 0.12;
  } else if (clip.motionPreset === 'pan-up') {
    startPanY = 0.08;
    endPanY = clip.panY !== 0 ? clip.panY : -0.12;
  } else if (clip.motionPreset === 'pan-down') {
    startPanY = -0.08;
    endPanY = clip.panY !== 0 ? clip.panY : 0.12;
  }

  const scale = clip.startZoom + (clip.endZoom - clip.startZoom) * eased;
  const offsetX = startPanX + (endPanX - startPanX) * eased;
  const offsetY = startPanY + (endPanY - startPanY) * eased;

  // Deterministic camera shake wave so export and scrubbing remain consistent
  const effectiveShake = clip.motionPreset === 'shake' ? Math.max(0.45, clip.shakeIntensity) : clip.shakeIntensity;
  const shakeFreq = 26 * Math.max(0.6, clip.animationSpeed);
  const shakeEnvelope = effectiveShake > 0 ? Math.sin(rawProgress * Math.PI) : 0;
  const shakeX = Math.sin(localTime * shakeFreq) * 12 * effectiveShake * shakeEnvelope;
  const shakeY = Math.cos(localTime * shakeFreq * 1.37) * 9 * effectiveShake * shakeEnvelope;

  let opacity = 1;
  const td = Math.max(0.05, Math.min(clip.transitionDuration, clip.duration * 0.45));
  if (clip.transition === 'fade-in' || clip.transition === 'crossfade') {
    if (localTime < td) {
      opacity = Math.max(0, Math.min(1, localTime / td));
    }
  }
  if (clip.transition === 'fade-out') {
    const remaining = clip.duration - localTime;
    if (remaining < td) {
      opacity = Math.max(0, Math.min(1, remaining / td));
    }
  }

  return { scale, offsetX, offsetY, opacity, shakeX, shakeY };
}

export function getProjectDuration(project: MangaProject): number {
  const imageEnd = project.tracks.images.reduce(
    (max, c) => Math.max(max, c.startTime + c.duration),
    0
  );
  const narEnd = project.tracks.narrations.reduce(
    (max, c) => Math.max(max, c.startTime + c.duration),
    0
  );
  const sfxEnd = project.tracks.sfx.reduce(
    (max, c) => Math.max(max, c.startTime + c.duration),
    0
  );
  const subEnd = project.tracks.subtitles.reduce(
    (max, c) => Math.max(max, c.startTime + c.duration),
    0
  );
  return Math.max(5, imageEnd, narEnd, sfxEnd, subEnd);
}

function drawImageWithTransform(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  canvasWidth: number,
  canvasHeight: number,
  transform: EvaluatedTransform
): void {
  const imgAspect = (img.naturalWidth || 1280) / (img.naturalHeight || 720);
  const canvasAspect = canvasWidth / canvasHeight;

  let baseW = canvasWidth;
  let baseH = canvasHeight;
  if (imgAspect > canvasAspect) {
    baseH = canvasHeight;
    baseW = canvasHeight * imgAspect;
  } else {
    baseW = canvasWidth;
    baseH = canvasWidth / imgAspect;
  }

  // Ensure slight overscan when panning so edges stay covered
  const overscan = Math.max(1, transform.scale);
  const drawW = baseW * overscan;
  const drawH = baseH * overscan;

  const scaleFactor = canvasHeight / 720;
  const centerX = canvasWidth / 2 + transform.offsetX * canvasWidth + transform.shakeX * scaleFactor;
  const centerY = canvasHeight / 2 + transform.offsetY * canvasHeight + transform.shakeY * scaleFactor;

  ctx.save();
  ctx.globalAlpha = transform.opacity;
  ctx.drawImage(img, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
  ctx.restore();
}

function wrapSubtitleLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const testLine = current ? `${current} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = testLine;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

function drawSubtitle(
  ctx: CanvasRenderingContext2D,
  subtitle: SubtitleClip,
  canvasWidth: number,
  canvasHeight: number
): void {
  const scaleFactor = canvasHeight / 720;
  const fontSize = Math.round(subtitle.fontSize * scaleFactor);
  ctx.save();
  ctx.font = `600 ${fontSize}px "${subtitle.fontFamily}", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const maxWidth = canvasWidth * 0.84;
  const prefix = subtitle.speaker ? `${subtitle.speaker}: ` : '';
  const lines = wrapSubtitleLines(ctx, `${prefix}${subtitle.text}`, maxWidth);
  const lineHeight = fontSize * 1.32;
  const totalBlockHeight = lines.length * lineHeight;

  let startY = canvasHeight * 0.86 - totalBlockHeight / 2;
  if (subtitle.position === 'top') {
    startY = canvasHeight * 0.14 - totalBlockHeight / 2;
  } else if (subtitle.position === 'middle') {
    startY = canvasHeight * 0.5 - totalBlockHeight / 2;
  }

  // Subtle dark cinema backdrop bar behind subtitle lines for WCAG legibility
  const padX = 24 * scaleFactor;
  const padY = 12 * scaleFactor;
  const widest = Math.max(...lines.map((l) => ctx.measureText(l).width));
  const boxW = Math.min(canvasWidth * 0.9, widest + padX * 2);
  const boxH = totalBlockHeight + padY * 2;
  const boxX = (canvasWidth - boxW) / 2;
  const boxY = startY - lineHeight / 2 - padY;

  ctx.fillStyle = 'rgba(8, 9, 12, 0.72)';
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 8 * scaleFactor);
  ctx.fill();

  if (subtitle.shadowEnabled) {
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 8 * scaleFactor;
    ctx.shadowOffsetY = 2 * scaleFactor;
  }

  lines.forEach((line, idx) => {
    const y = startY + idx * lineHeight;
    if (subtitle.outlineWidth > 0) {
      ctx.strokeStyle = subtitle.outlineColor;
      ctx.lineWidth = subtitle.outlineWidth * scaleFactor;
      ctx.lineJoin = 'round';
      ctx.strokeText(line, canvasWidth / 2, y);
    }
    ctx.fillStyle = subtitle.color;
    ctx.fillText(line, canvasWidth / 2, y);
  });

  ctx.restore();
}

export function renderFrameToCanvas(
  ctx: CanvasRenderingContext2D,
  project: MangaProject,
  imageCache: Map<string, HTMLImageElement>,
  time: number,
  canvasWidth: number,
  canvasHeight: number
): void {
  // Deep charcoal cinema background
  ctx.fillStyle = '#08090C';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  const sortedClips = [...project.tracks.images].sort((a, b) => a.startTime - b.startTime);
  const activeIdx = sortedClips.findIndex(
    (c) => time >= c.startTime && time < c.startTime + c.duration
  );

  const pagesById = new Map<string, MangaPage>();
  project.pages.forEach((p) => pagesById.set(p.id, p));

  if (activeIdx >= 0) {
    const activeClip = sortedClips[activeIdx];
    const activeTransform = evaluateClipTransform(activeClip, time);

    // If crossfading in, render previous clip underneath
    if (
      activeClip.transition === 'crossfade' &&
      activeIdx > 0 &&
      activeTransform.opacity < 1
    ) {
      const prevClip = sortedClips[activeIdx - 1];
      const prevPage = pagesById.get(prevClip.pageId);
      const prevImg = prevPage ? imageCache.get(prevPage.dataUrl) : undefined;
      if (prevImg && prevImg.complete && prevImg.naturalWidth > 0) {
        const prevTransform = evaluateClipTransform(prevClip, prevClip.startTime + prevClip.duration);
        drawImageWithTransform(ctx, prevImg, canvasWidth, canvasHeight, {
          ...prevTransform,
          opacity: 1 - activeTransform.opacity * 0.4,
        });
      }
    }

    const activePage = pagesById.get(activeClip.pageId);
    const activeImg = activePage ? imageCache.get(activePage.dataUrl) : undefined;
    if (activeImg && activeImg.complete && activeImg.naturalWidth > 0) {
      drawImageWithTransform(ctx, activeImg, canvasWidth, canvasHeight, activeTransform);
    } else {
      ctx.fillStyle = '#13151B';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Loading manga panel...', canvasWidth / 2, canvasHeight / 2);
    }
  } else if (sortedClips.length === 0) {
    ctx.fillStyle = '#13151B';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);
    ctx.fillStyle = '#9CA3AF';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Upload manga pages and add clips to the timeline to preview.', canvasWidth / 2, canvasHeight / 2);
  }

  // Render active subtitle(s)
  const activeSubs = project.tracks.subtitles.filter(
    (s) => time >= s.startTime && time <= s.startTime + s.duration
  );
  activeSubs.forEach((sub) => drawSubtitle(ctx, sub, canvasWidth, canvasHeight));
}
