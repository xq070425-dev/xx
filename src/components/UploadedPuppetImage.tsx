import React, { useEffect, useState } from 'react';
import { PuppetRoleId } from '../types/puppet';

interface UploadedPuppetImageProps {
  roleId: PuppetRoleId;
  alt: string;
  className?: string;
}

const SOURCE_ASSETS: Record<PuppetRoleId, string> = {
  caishen: '/assets/aistudio/image_935f9376.png',
  wenchou: '/assets/aistudio/image_f3a2b28a.png',
  wukong: '/assets/aistudio/00b8d1ce9931f4056df1d3ce197beddd_6231f954.jpg',
  zhongkui: '/assets/aistudio/f57e198dcd64d7d10394d4430ccc1974_58c68478.jpg',
};

const processedCache = new Map<PuppetRoleId, string>();

// Uniform normalized stage frame so all 4 characters share identical standing height & foot baseline
const UNIFORM_W = 560;
const UNIFORM_H = 640;
const TARGET_STANDING_H = 536;
const TARGET_FOOT_Y = 626;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function trimOpaqueBounds(source: HTMLCanvasElement): HTMLCanvasElement {
  const sw = source.width;
  const sh = source.height;
  const ctx = source.getContext('2d');
  if (!ctx) return source;
  const { data } = ctx.getImageData(0, 0, sw, sh);

  let minX = sw;
  let minY = sh;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < sh; y++) {
    for (let x = 0; x < sw; x++) {
      if (data[(y * sw + x) * 4 + 3] > 20) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) return source;

  const tw = maxX - minX + 1;
  const th = maxY - minY + 1;
  const trimmed = document.createElement('canvas');
  trimmed.width = tw;
  trimmed.height = th;
  trimmed.getContext('2d')?.drawImage(source, minX, minY, tw, th, 0, 0, tw, th);
  return trimmed;
}

/**
 * Flood-fills uniform background from the outer perimeter of a cropped region
 * so enclosed white details (eyes, socks, boot soles, collars) remain opaque.
 */
function extractCutoutCanvas(
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  tolerance = 46,
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);

  const imageData = ctx.getImageData(0, 0, sw, sh);
  const data = imageData.data;

  const cornerAlpha = data[3];
  if (cornerAlpha < 20) {
    return trimOpaqueBounds(canvas);
  }

  const bgR = data[0];
  const bgG = data[1];
  const bgB = data[2];

  const visited = new Uint8Array(sw * sh);
  const stack = new Int32Array(sw * sh);
  let stackPtr = 0;

  const colorDist = (idx: number) => {
    const p = idx * 4;
    const dr = data[p] - bgR;
    const dg = data[p + 1] - bgG;
    const db = data[p + 2] - bgB;
    return Math.sqrt(dr * dr + dg * dg + db * db);
  };

  const pushIfBg = (x: number, y: number) => {
    if (x < 0 || x >= sw || y < 0 || y >= sh) return;
    const idx = y * sw + x;
    if (visited[idx]) return;
    if (colorDist(idx) <= tolerance) {
      visited[idx] = 1;
      stack[stackPtr++] = idx;
    }
  };

  for (let x = 0; x < sw; x++) {
    pushIfBg(x, 0);
    pushIfBg(x, sh - 1);
  }
  for (let y = 0; y < sh; y++) {
    pushIfBg(0, y);
    pushIfBg(sw - 1, y);
  }

  while (stackPtr > 0) {
    const idx = stack[--stackPtr];
    data[idx * 4 + 3] = 0;

    const x = idx % sw;
    const y = (idx - x) / sw;

    if (x > 0) pushIfBg(x - 1, y);
    if (x < sw - 1) pushIfBg(x + 1, y);
    if (y > 0) pushIfBg(x, y - 1);
    if (y < sh - 1) pushIfBg(x, y + 1);
  }

  const featherTolerance = tolerance + 22;
  for (let y = 1; y < sh - 1; y++) {
    for (let x = 1; x < sw - 1; x++) {
      const idx = y * sw + x;
      if (visited[idx]) continue;
      const hasTransparentNeighbor =
        visited[idx - 1] || visited[idx + 1] || visited[idx - sw] || visited[idx + sw];
      if (hasTransparentNeighbor) {
        const d = colorDist(idx);
        if (d < featherTolerance) {
          data[idx * 4 + 3] = Math.round(
            ((d - tolerance * 0.6) / (featherTolerance - tolerance * 0.6)) * 180,
          );
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
  return trimOpaqueBounds(canvas);
}

function drawRotatedPart(
  ctx: CanvasRenderingContext2D,
  part: HTMLCanvasElement,
  cx: number,
  cy: number,
  w: number,
  h: number,
  angleDeg = 0,
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.drawImage(part, -w / 2, -h / 2, w, h);
  ctx.restore();
}

/**
 * Places any trimmed puppet cutout onto an identical 560x640 canvas
 * with identical standing height (536px) and identical foot baseline (y=626).
 */
function normalizeToUniformStage(trimmed: HTMLCanvasElement): string {
  const stage = document.createElement('canvas');
  stage.width = UNIFORM_W;
  stage.height = UNIFORM_H;
  const ctx = stage.getContext('2d');
  if (ctx) {
    const scaleByH = TARGET_STANDING_H / trimmed.height;
    const maxAllowedW = UNIFORM_W - 12;
    const scale = Math.min(scaleByH, maxAllowedW / trimmed.width);
    const drawW = trimmed.width * scale;
    const drawH = trimmed.height * scale;
    const drawX = (UNIFORM_W - drawW) / 2;
    const drawY = TARGET_FOOT_Y - drawH;
    ctx.drawImage(trimmed, drawX, drawY, drawW, drawH);
  }
  return stage.toDataURL('image/png');
}

async function buildRoleCutoutDataUrl(roleId: PuppetRoleId): Promise<string> {
  const cached = processedCache.get(roleId);
  if (cached) return cached;

  const img = await loadImage(SOURCE_ASSETS[roleId]);

  if (roleId === 'caishen' || roleId === 'wenchou') {
    const trimmed = extractCutoutCanvas(img, 0, 0, img.naturalWidth, img.naturalHeight, 42);
    const url = normalizeToUniformStage(trimmed);
    processedCache.set(roleId, url);
    return url;
  }

  if (roleId === 'wukong') {
    const head = extractCutoutCanvas(img, 505, 16, 465, 445, 48);
    const torso = extractCutoutCanvas(img, 560, 465, 340, 495, 48);
    const shorts = extractCutoutCanvas(img, 1010, 75, 340, 200, 48);
    const armUpperL = extractCutoutCanvas(img, 110, 45, 190, 320, 48);
    const armUpperR = extractCutoutCanvas(img, 290, 45, 200, 320, 48);
    const armLowerL = extractCutoutCanvas(img, 90, 360, 190, 250, 48);
    const armLowerR = extractCutoutCanvas(img, 275, 360, 205, 250, 48);
    const handL = extractCutoutCanvas(img, 95, 615, 185, 205, 48);
    const handR = extractCutoutCanvas(img, 270, 615, 185, 205, 48);
    const legUpperL = extractCutoutCanvas(img, 985, 280, 185, 305, 48);
    const legUpperR = extractCutoutCanvas(img, 1180, 280, 185, 305, 48);
    const legLowerL = extractCutoutCanvas(img, 920, 575, 225, 445, 48);
    const legLowerR = extractCutoutCanvas(img, 1165, 575, 235, 445, 48);
    const tail = extractCutoutCanvas(img, 45, 965, 550, 130, 48);

    const out = document.createElement('canvas');
    out.width = 520;
    out.height = 660;
    const ctx = out.getContext('2d');
    if (ctx) {
      drawRotatedPart(ctx, tail, 365, 405, 175, 44, -26);
      drawRotatedPart(ctx, legLowerL, 218, 555, 58, 128, 2);
      drawRotatedPart(ctx, legLowerR, 302, 555, 58, 128, -2);
      drawRotatedPart(ctx, legUpperL, 220, 462, 50, 92, 3);
      drawRotatedPart(ctx, legUpperR, 300, 462, 50, 92, -3);

      drawRotatedPart(ctx, armUpperL, 152, 315, 48, 92, 42);
      drawRotatedPart(ctx, armLowerL, 96, 362, 46, 78, 54);
      drawRotatedPart(ctx, handL, 54, 386, 44, 48, 35);

      drawRotatedPart(ctx, armUpperR, 368, 315, 48, 92, -42);
      drawRotatedPart(ctx, armLowerR, 424, 362, 46, 78, -54);
      drawRotatedPart(ctx, handR, 466, 386, 44, 48, -35);

      drawRotatedPart(ctx, torso, 260, 345, 152, 200, 0);
      drawRotatedPart(ctx, shorts, 260, 422, 136, 78, 0);
      drawRotatedPart(ctx, head, 260, 165, 186, 178, 0);
    }

    const url = normalizeToUniformStage(trimOpaqueBounds(out));
    processedCache.set(roleId, url);
    return url;
  }

  // Zhong Kui assembly
  const head = extractCutoutCanvas(img, 510, 12, 420, 560, 52);
  const robe = extractCutoutCanvas(img, 960, 135, 395, 425, 52);
  const sleeveL = extractCutoutCanvas(img, 80, 460, 205, 365, 52);
  const sleeveR = extractCutoutCanvas(img, 300, 460, 205, 365, 52);
  const handL = extractCutoutCanvas(img, 555, 580, 155, 140, 52);
  const handR = extractCutoutCanvas(img, 710, 580, 160, 140, 52);
  const bootL = extractCutoutCanvas(img, 920, 695, 215, 210, 52);
  const bootR = extractCutoutCanvas(img, 1160, 695, 225, 210, 52);

  const out = document.createElement('canvas');
  out.width = 520;
  out.height = 660;
  const ctx = out.getContext('2d');
  if (ctx) {
    drawRotatedPart(ctx, bootL, 210, 585, 86, 86, 0);
    drawRotatedPart(ctx, bootR, 310, 585, 86, 86, 0);

    drawRotatedPart(ctx, handL, 58, 372, 54, 48, 25);
    drawRotatedPart(ctx, sleeveL, 135, 355, 96, 155, 58);

    drawRotatedPart(ctx, handR, 462, 372, 54, 48, -25);
    drawRotatedPart(ctx, sleeveR, 385, 355, 96, 155, -58);

    drawRotatedPart(ctx, robe, 260, 425, 232, 265, 0);
    drawRotatedPart(ctx, head, 260, 205, 224, 295, 0);
  }

  const url = normalizeToUniformStage(trimOpaqueBounds(out));
  processedCache.set(roleId, url);
  return url;
}

export const UploadedPuppetImage: React.FC<UploadedPuppetImageProps> = ({
  roleId,
  alt,
  className = 'w-full h-full object-contain',
}) => {
  const [cutoutUrl, setCutoutUrl] = useState<string | null>(() => processedCache.get(roleId) ?? null);

  useEffect(() => {
    let active = true;
    buildRoleCutoutDataUrl(roleId)
      .then((url) => {
        if (active) setCutoutUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [roleId]);

  if (cutoutUrl) {
    return (
      <img
        src={cutoutUrl}
        alt={alt}
        referrerPolicy="no-referrer"
        className={`${className} drop-shadow-[0_10px_14px_rgba(28,22,18,0.28)]`}
      />
    );
  }

  return (
    <img
      src={SOURCE_ASSETS[roleId]}
      alt={alt}
      referrerPolicy="no-referrer"
      className={`${className} object-cover object-top rounded-lg opacity-90`}
    />
  );
};
