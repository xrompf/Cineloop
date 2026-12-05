const displacementMapCache = new Map<string, string>();

export function supportsSvgBackdropFilter(): boolean {
  if (typeof navigator === "undefined" || typeof window === "undefined") return false;
  const ua = navigator.userAgent;
  const isIosWrapper = /CriOS|FxiOS|EdgiOS/i.test(ua);
  const isBlink = (/Chrome|Chromium|Edg\/|OPR\//i.test(ua) || "chrome" in window) && !isIosWrapper;
  return isBlink;
}

/**
 * Generates an objectBoundingBox SDF normal displacement map for a rounded pill
 * matching the SVG feImage + feDisplacementMap optical refraction technique
 * from Mikhail Bespalov's Liquid Glass effect (CodePen MYwrMNy).
 */
export function buildLiquidGlassDisplacementMap(width: number, height: number): string {
  const safeW = Math.max(44, Math.round(width));
  const safeH = Math.max(36, Math.round(height));
  const cacheKey = `${safeW}x${safeH}`;
  const cached = displacementMapCache.get(cacheKey);
  if (cached) return cached;

  if (typeof document === "undefined") return "";
  const canvas = document.createElement("canvas");
  const w = safeW * 2;
  const h = safeH * 2;
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";

  const img = ctx.createImageData(w, h);
  const data = img.data;
  const r = h / 2;
  const spineMinX = r;
  const spineMaxX = w - r;
  const spineY = h / 2;
  const decay = 4.2;
  const expFloor = Math.exp(-decay);

  for (let y = 0; y < h; y++) {
    const dy = spineY - (y + 0.5);
    for (let x = 0; x < w; x++) {
      const px = x + 0.5;
      const cx = px < spineMinX ? spineMinX : px > spineMaxX ? spineMaxX : px;
      const dx = cx - px;
      const len = Math.hypot(dx, dy);
      const sdf = r - len;
      const idx = (y * w + x) * 4;

      if (sdf < 0) {
        data[idx] = 128;
        data[idx + 1] = 127;
        data[idx + 2] = 255;
        data[idx + 3] = 255;
        continue;
      }

      const normSdf = sdf / r;
      const mag = Math.max(0, Math.min(1, (Math.exp(-decay * normSdf) - expFloor) / (1 - expFloor)));
      const nx = len > 0.001 ? dx / len : 0;
      const ny = len > 0.001 ? dy / len : 0;

      data[idx] = Math.round(127.5 + nx * mag * 124);
      data[idx + 1] = Math.round(127.5 + ny * mag * 124);
      data[idx + 2] = Math.round(mag * 92);
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const url = canvas.toDataURL("image/png");
  displacementMapCache.set(cacheKey, url);
  return url;
}
