import manifestData from "@/data/frames-manifest.json";

export interface ScrollAnchor {
  progress: number;
  frame: number;
}

/**
 * Piecewise-linear monotonic curve mapping normalized scroll progress [0..1]
 * to continuous film frame index [0..1215], giving every in-scene billboard
 * and muzzle-flash sequence balanced, comfortable reading dwell.
 */
export const SCROLL_ANCHORS: ScrollAnchor[] = [
  { progress: 0.0, frame: 0 },
  { progress: 0.115, frame: 189 }, // end of shotC (Arrival)
  { progress: 0.140, frame: 208 }, // clip1 About board opens
  { progress: 0.245, frame: 312 }, // clip1 About board dwell
  { progress: 0.270, frame: 350 }, // end of clip1 (headlights pull out)
  { progress: 0.295, frame: 399 }, // clip2 Skills marquee opens
  { progress: 0.400, frame: 452 }, // clip2 Skills marquee dwell
  { progress: 0.435, frame: 533 }, // end of clip2 (exhaust boost)
  { progress: 0.460, frame: 576 }, // shotA gun extends
  { progress: 0.575, frame: 680 }, // shotA 3 flashes + callouts + glass
  { progress: 0.595, frame: 725 }, // end of shotA (coastal speed)
  { progress: 0.630, frame: 824 }, // clip3 Projects billboard opens
  { progress: 0.745, frame: 897 }, // end of clip3 (Projects dwell)
  { progress: 0.770, frame: 948 }, // clip4 Experience drive-in opens
  { progress: 0.875, frame: 1049 }, // end of clip4 (Experience dwell)
  { progress: 0.915, frame: 1174 }, // clip5 Contact blimp opens
  { progress: 1.0, frame: 1215 }, // end of clip5 (Contact blimp dwell)
];

export function progressToFrameFloat(progress: number): number {
  const p = Math.min(1, Math.max(0, progress));
  for (let i = 0; i < SCROLL_ANCHORS.length - 1; i++) {
    const a = SCROLL_ANCHORS[i];
    const b = SCROLL_ANCHORS[i + 1];
    if (p >= a.progress && p <= b.progress) {
      const span = b.progress - a.progress;
      const t = span <= 0 ? 0 : (p - a.progress) / span;
      return a.frame + (b.frame - a.frame) * t;
    }
  }
  return manifestData.totalFrames - 1;
}

export function frameToProgress(frame: number): number {
  const f = Math.min(manifestData.totalFrames - 1, Math.max(0, frame));
  for (let i = 0; i < SCROLL_ANCHORS.length - 1; i++) {
    const a = SCROLL_ANCHORS[i];
    const b = SCROLL_ANCHORS[i + 1];
    if (f >= a.frame && f <= b.frame) {
      const span = b.frame - a.frame;
      const t = span <= 0 ? 0 : (f - a.frame) / span;
      return a.progress + (b.progress - a.progress) * t;
    }
  }
  return 1;
}
