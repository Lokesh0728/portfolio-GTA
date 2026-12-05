export interface Point2D {
  x: number;
  y: number;
}

export type Quad = [Point2D, Point2D, Point2D, Point2D]; // TL, TR, BR, BL

export interface CornerKeyframe {
  frame: number; // 0-based frame index within the clip
  quad: Quad; // normalized [0..1] coordinates in frame space
  opacity?: number;
}

export interface CoverRect {
  drawW: number;
  drawH: number;
  offsetX: number;
  offsetY: number;
}

export function getCoverRect(
  viewportW: number,
  viewportH: number,
  frameW = 1920,
  frameH = 1080
): CoverRect {
  if (viewportW <= 0 || viewportH <= 0) {
    return { drawW: frameW, drawH: frameH, offsetX: 0, offsetY: 0 };
  }
  const frameAspect = frameW / frameH;
  const viewAspect = viewportW / viewportH;

  if (viewAspect > frameAspect) {
    const drawW = viewportW;
    const drawH = viewportW / frameAspect;
    return {
      drawW,
      drawH,
      offsetX: 0,
      offsetY: (viewportH - drawH) / 2,
    };
  }

  const drawH = viewportH;
  const drawW = viewportH * frameAspect;
  return {
    drawW,
    drawH,
    offsetX: (viewportW - drawW) / 2,
    offsetY: 0,
  };
}

export function frameToViewportPoint(
  pt: Point2D,
  cover: CoverRect
): Point2D {
  return {
    x: cover.offsetX + pt.x * cover.drawW,
    y: cover.offsetY + pt.y * cover.drawH,
  };
}

export function interpolateKeyframes(
  keyframes: CornerKeyframe[],
  localFrame: number
): { quad: Quad; opacity: number } | null {
  if (keyframes.length === 0) return null;

  const first = keyframes[0];
  const last = keyframes[keyframes.length - 1];

  if (localFrame < first.frame || localFrame > last.frame) {
    return null;
  }

  if (localFrame === first.frame) {
    return { quad: first.quad, opacity: first.opacity ?? 1 };
  }

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (localFrame >= a.frame && localFrame <= b.frame) {
      const span = b.frame - a.frame;
      const t = span === 0 ? 0 : (localFrame - a.frame) / span;
      const quad: Quad = [
        {
          x: a.quad[0].x + (b.quad[0].x - a.quad[0].x) * t,
          y: a.quad[0].y + (b.quad[0].y - a.quad[0].y) * t,
        },
        {
          x: a.quad[1].x + (b.quad[1].x - a.quad[1].x) * t,
          y: a.quad[1].y + (b.quad[1].y - a.quad[1].y) * t,
        },
        {
          x: a.quad[2].x + (b.quad[2].x - a.quad[2].x) * t,
          y: a.quad[2].y + (b.quad[2].y - a.quad[2].y) * t,
        },
        {
          x: a.quad[3].x + (b.quad[3].x - a.quad[3].x) * t,
          y: a.quad[3].y + (b.quad[3].y - a.quad[3].y) * t,
        },
      ];
      const oa = a.opacity ?? 1;
      const ob = b.opacity ?? 1;
      return {
        quad,
        opacity: oa + (ob - oa) * t,
      };
    }
  }

  return null;
}

/**
 * Computes a CSS `matrix3d(...)` transform mapping a DOM element's
 * rectangle [0..width] x [0..height] (with transform-origin: 0 0)
 * onto the 4 viewport corners [TL, TR, BR, BL].
 */
export function computeMatrix3d(
  width: number,
  height: number,
  dest: Quad
): string {
  if (width <= 0 || height <= 0) {
    return "matrix3d(1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1)";
  }

  const [{ x: x0, y: y0 }, { x: x1, y: y1 }, { x: x2, y: y2 }, { x: x3, y: y3 }] =
    dest;

  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dx3 = x0 - x1 + x2 - x3;

  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dy3 = y0 - y1 + y2 - y3;

  let a: number;
  let b: number;
  let c: number;
  let d: number;
  let e: number;
  let f: number;
  let g: number;
  let h: number;

  if (Math.abs(dx3) < 1e-6 && Math.abs(dy3) < 1e-6) {
    a = x1 - x0;
    b = x2 - x1;
    c = x0;
    d = y1 - y0;
    e = y2 - y1;
    f = y0;
    g = 0;
    h = 0;
  } else {
    const det = dx1 * dy2 - dx2 * dy1;
    if (Math.abs(det) < 1e-6) {
      return "matrix3d(1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1)";
    }
    g = (dx3 * dy2 - dx2 * dy3) / det;
    h = (dx1 * dy3 - dx3 * dy1) / det;
    a = x1 - x0 + g * x1;
    b = x3 - x0 + h * x3;
    c = x0;
    d = y1 - y0 + g * y1;
    e = y3 - y0 + h * y3;
    f = y0;
  }

  const h0 = a / width;
  const h1 = b / height;
  const h2 = c;
  const h3 = d / width;
  const h4 = e / height;
  const h5 = f;
  const h6 = g / width;
  const h7 = h / height;

  const fmt = (n: number) => (Math.abs(n) < 1e-9 ? "0" : n.toFixed(8));

  return `matrix3d(${fmt(h0)},${fmt(h3)},0,${fmt(h6)},${fmt(h1)},${fmt(
    h4
  )},0,${fmt(h7)},0,0,1,0,${fmt(h2)},${fmt(h5)},0,1)`;
}
