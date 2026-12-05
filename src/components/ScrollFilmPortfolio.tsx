"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import manifestData from "@/data/frames-manifest.json";
import { getCoverRect } from "@/lib/perspective";
import { progressToFrameFloat } from "@/lib/scroll-curve";
import { AmbientParticles } from "./AmbientParticles";
import { ContactSection } from "./ContactSection";
import { HudOverlay } from "./HudOverlay";
import { LoadingScreen } from "./LoadingScreen";
import { ReducedMotionFallback } from "./ReducedMotionFallback";
import { SceneOverlays } from "./SceneOverlays";

interface ManifestClip {
  id: string;
  title: string;
  fps: number;
  duration: number;
  fileStartOffset?: number;
  frameCount: number;
  startFrame: number;
  endFrame: number;
  desktop: { width: number; height: number; basePath: string };
  mobile: { width: number; height: number; basePath: string };
}

interface FramesManifest {
  totalFrames: number;
  clips: ManifestClip[];
}

const MANIFEST = manifestData as FramesManifest;

/** Seam frame indices between adjacent clips for smooth optical cross-dissolve */
const CLIP_SEAMS = MANIFEST.clips.slice(0, -1).map((clip) => clip.endFrame);
const SEAM_HALF_WINDOW = 4.5; // ~9-frame smooth optical dissolve across clip boundaries

function getFrameUrl(globalIndex: number, isMobile: boolean): string {
  const clamped = Math.max(0, Math.min(MANIFEST.totalFrames - 1, globalIndex));
  for (const clip of MANIFEST.clips) {
    if (clamped >= clip.startFrame && clamped <= clip.endFrame) {
      const localIdx = clamped - clip.startFrame;
      const fileNum = localIdx + 1 + (clip.fileStartOffset ?? 0);
      const base = isMobile ? clip.mobile.basePath : clip.desktop.basePath;
      return `${base}/frame_${String(fileNum).padStart(4, "0")}.webp`;
    }
  }
  const first = MANIFEST.clips[0];
  const base = isMobile ? first.mobile.basePath : first.desktop.basePath;
  return `${base}/frame_0001.webp`;
}

function resolveClipAtFrame(globalIndex: number): {
  clip: ManifestClip;
  localFrame: number;
} {
  const clamped = Math.max(0, Math.min(MANIFEST.totalFrames - 1, globalIndex));
  for (const clip of MANIFEST.clips) {
    if (clamped >= clip.startFrame && clamped <= clip.endFrame) {
      return { clip, localFrame: clamped - clip.startFrame };
    }
  }
  const last = MANIFEST.clips[MANIFEST.clips.length - 1];
  return { clip: last, localFrame: last.frameCount - 1 };
}

function subscribeReducedMotion(callback: () => void) {
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", callback);
  return () => mq.removeEventListener("change", callback);
}

function getReducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot() {
  return false;
}

function smoothstep(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

export function ScrollFilmPortfolio() {
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot
  );
  const [hasMeasured, setHasMeasured] = useState(false);
  const [isMobileSeq, setIsMobileSeq] = useState(false);
  const [viewport, setViewport] = useState({ w: 1280, h: 720 });
  const [bootProgress, setBootProgress] = useState(0);
  const [bootReady, setBootReady] = useState(false);
  const [loadedPercent, setLoadedPercent] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [currentGlobalFrame, setCurrentGlobalFrame] = useState(0);

  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const viewportRef = useRef({ w: 1280, h: 720 });
  const imagesRef = useRef<(HTMLImageElement | null)[]>(
    new Array(MANIFEST.totalFrames).fill(null)
  );
  const requestedSetRef = useRef<Set<number>>(new Set());
  const priorityQueueRef = useRef<number[]>([]);
  const lastValidImgRef = useRef<HTMLImageElement | null>(null);
  const currentFloatFrameRef = useRef<number>(0);

  // Measure viewport + ResizeObserver for scrollbar/orientation
  useEffect(() => {
    if (reducedMotion) return;

    const measure = () => {
      const w = document.documentElement.clientWidth || window.innerWidth;
      const h = window.innerHeight;
      viewportRef.current = { w, h };
      setViewport({ w, h });
      setIsMobileSeq(w < 960);
      setHasMeasured(true);
    };

    measure();

    const ro = new ResizeObserver(() => {
      measure();
      ScrollTrigger.refresh();
    });
    ro.observe(document.documentElement);
    if (stageRef.current) ro.observe(stageRef.current);

    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("orientationchange", measure, { passive: true });

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
    };
  }, [reducedMotion]);

  const getNearestLoadedImage = useCallback(
    (targetIdx: number): HTMLImageElement | null => {
      const cache = imagesRef.current;
      let img = cache[targetIdx];
      if (img && img.complete && img.naturalWidth > 0) return img;

      for (let offset = 1; offset <= 120; offset++) {
        const prev = cache[targetIdx - offset];
        if (prev && prev.complete && prev.naturalWidth > 0) {
          img = prev;
          break;
        }
        const next = cache[targetIdx + offset];
        if (next && next.complete && next.naturalWidth > 0) {
          img = next;
          break;
        }
      }

      if (img && img.complete && img.naturalWidth > 0) return img;
      return lastValidImgRef.current;
    },
    []
  );

  const drawFrameToCanvas = useCallback(
    (floatFrame: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return;

      const targetIdx = Math.round(floatFrame);
      const primaryImg = getNearestLoadedImage(targetIdx);
      if (!primaryImg || !primaryImg.complete || primaryImg.naturalWidth === 0) {
        return;
      }
      lastValidImgRef.current = primaryImg;

      const { w, h } = viewportRef.current;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(1, Math.round(w * dpr));
      const targetH = Math.max(1, Math.round(h * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      // Check if we are crossing a clip boundary for a seamless optical blend
      let seamOverlay: { img: HTMLImageElement; alpha: number } | null = null;
      for (const seamEnd of CLIP_SEAMS) {
        const seamCenter = seamEnd + 0.5;
        const dist = floatFrame - seamCenter;
        if (Math.abs(dist) < SEAM_HALF_WINDOW) {
          const t = smoothstep(
            (floatFrame - (seamCenter - SEAM_HALF_WINDOW)) /
              (2 * SEAM_HALF_WINDOW)
          );
          const outIdx = Math.max(0, seamEnd);
          const inIdx = Math.min(MANIFEST.totalFrames - 1, seamEnd + 1);
          const outImg = getNearestLoadedImage(outIdx);
          const inImg = getNearestLoadedImage(inIdx);
          if (outImg && inImg && outImg !== inImg) {
            const coverOut = getCoverRect(
              targetW,
              targetH,
              outImg.naturalWidth,
              outImg.naturalHeight
            );
            ctx.globalAlpha = 1;
            ctx.drawImage(
              outImg,
              coverOut.offsetX,
              coverOut.offsetY,
              coverOut.drawW,
              coverOut.drawH
            );
            seamOverlay = { img: inImg, alpha: t };
          }
          break;
        }
      }

      if (seamOverlay) {
        const coverIn = getCoverRect(
          targetW,
          targetH,
          seamOverlay.img.naturalWidth,
          seamOverlay.img.naturalHeight
        );
        ctx.globalAlpha = seamOverlay.alpha;
        ctx.drawImage(
          seamOverlay.img,
          coverIn.offsetX,
          coverIn.offsetY,
          coverIn.drawW,
          coverIn.drawH
        );
        ctx.globalAlpha = 1;
      } else {
        const cover = getCoverRect(
          targetW,
          targetH,
          primaryImg.naturalWidth,
          primaryImg.naturalHeight
        );
        ctx.globalAlpha = 1;
        ctx.drawImage(
          primaryImg,
          cover.offsetX,
          cover.offsetY,
          cover.drawW,
          cover.drawH
        );
      }
    },
    [getNearestLoadedImage]
  );

  const boostPriorityAround = useCallback((centerIdx: number) => {
    const start = Math.max(0, centerIdx - 12);
    const end = Math.min(MANIFEST.totalFrames - 1, centerIdx + 24);
    const urgent: number[] = [];
    for (let i = start; i <= end; i++) {
      if (!imagesRef.current[i]) {
        urgent.push(i);
      }
    }
    if (urgent.length > 0) {
      priorityQueueRef.current.unshift(...urgent);
    }
  }, []);

  // Progressive preloader: Phase 1 (intro + every 4th frame + seam endpoints) -> Phase 2 (remaining)
  useEffect(() => {
    if (reducedMotion || !hasMeasured) return;

    let cancelled = false;
    imagesRef.current = new Array(MANIFEST.totalFrames).fill(null);
    requestedSetRef.current.clear();
    priorityQueueRef.current = [];
    lastValidImgRef.current = null;

    const total = MANIFEST.totalFrames;
    const phase1Indices: number[] = [];
    const seen = new Set<number>();

    const addIdx = (idx: number) => {
      if (idx >= 0 && idx < total && !seen.has(idx)) {
        phase1Indices.push(idx);
        seen.add(idx);
      }
    };

    // 1. Opening Drone Dive clip (0..189)
    for (let i = 0; i < Math.min(190, total); i++) addIdx(i);

    // 2. Seam boundary frames so cross-dissolves are ready immediately
    for (const seamEnd of CLIP_SEAMS) {
      addIdx(seamEnd);
      addIdx(seamEnd + 1);
    }

    // 3. Dense skeleton (every 4th frame) across the entire film
    for (let i = 0; i < total; i += 4) addIdx(i);

    const remainingIndices: number[] = [];
    for (let i = 0; i < total; i++) {
      if (!seen.has(i)) remainingIndices.push(i);
    }

    let phase1Loaded = 0;
    let totalLoaded = 0;
    const phase1Count = phase1Indices.length;

    const loadSingleFrame = (idx: number): Promise<void> => {
      if (
        cancelled ||
        imagesRef.current[idx] ||
        requestedSetRef.current.has(idx)
      ) {
        return Promise.resolve();
      }
      requestedSetRef.current.add(idx);

      return new Promise((resolve) => {
        const img = new Image();
        img.decoding = "async";
        img.src = getFrameUrl(idx, isMobileSeq);
        const finish = (ok: boolean) => {
          if (cancelled) {
            resolve();
            return;
          }
          if (ok && img.naturalWidth > 0) {
            imagesRef.current[idx] = img;
            totalLoaded++;
            setLoadedPercent((totalLoaded / total) * 100);

            if (Math.abs(idx - currentFloatFrameRef.current) <= 5) {
              drawFrameToCanvas(currentFloatFrameRef.current);
            }
          }
          resolve();
        };
        img.onload = () => finish(true);
        img.onerror = () => finish(false);
      });
    };

    const runPhase1 = async () => {
      let cursor = 0;
      const workers = Array.from({ length: 6 }, async () => {
        while (!cancelled && cursor < phase1Indices.length) {
          const idx = phase1Indices[cursor++];
          await loadSingleFrame(idx);
          phase1Loaded++;
          if (!cancelled) {
            setBootProgress((phase1Loaded / phase1Count) * 100);
          }
        }
      });
      await Promise.all(workers);
    };

    const runPhase2 = async () => {
      let cursor = 0;
      const workers = Array.from({ length: 6 }, async () => {
        while (!cancelled) {
          let nextIdx: number | undefined;
          while (priorityQueueRef.current.length > 0 && nextIdx === undefined) {
            const candidate = priorityQueueRef.current.shift()!;
            if (!requestedSetRef.current.has(candidate)) {
              nextIdx = candidate;
            }
          }
          while (cursor < remainingIndices.length && nextIdx === undefined) {
            const candidate = remainingIndices[cursor++];
            if (!requestedSetRef.current.has(candidate)) {
              nextIdx = candidate;
            }
          }
          if (nextIdx === undefined) break;
          await loadSingleFrame(nextIdx);
        }
      });
      await Promise.all(workers);
    };

    (async () => {
      await runPhase1();
      if (cancelled) return;

      drawFrameToCanvas(currentFloatFrameRef.current);
      setBootProgress(100);
      setTimeout(() => {
        if (!cancelled) {
          setBootReady(true);
          ScrollTrigger.refresh();
        }
      }, 200);

      await runPhase2();
    })();

    return () => {
      cancelled = true;
    };
  }, [hasMeasured, isMobileSeq, reducedMotion, drawFrameToCanvas]);

  // Redraw active frame whenever viewport dimensions change
  useEffect(() => {
    if (reducedMotion) return;
    drawFrameToCanvas(currentFloatFrameRef.current);
  }, [viewport.w, viewport.h, reducedMotion, drawFrameToCanvas]);

  // Lenis + GSAP ScrollTrigger direct 1:1 scroll-scrubbing (single smooth layer)
  useEffect(() => {
    if (reducedMotion || !trackRef.current) return;

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      lerp: 0.08,
      smoothWheel: true,
      wheelMultiplier: 0.95,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const trigger = ScrollTrigger.create({
      trigger: trackRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const p = Math.min(1, Math.max(0, self.progress));
        const floatFrame = progressToFrameFloat(p);
        const frameIdx = Math.round(floatFrame);
        currentFloatFrameRef.current = floatFrame;
        if (!imagesRef.current[frameIdx]) {
          boostPriorityAround(frameIdx);
        }
        setScrollProgress(p);
        setCurrentGlobalFrame(frameIdx);
        drawFrameToCanvas(floatFrame);
      },
    });

    return () => {
      trigger.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, drawFrameToCanvas, boostPriorityAround]);

  const handleJumpToChapter = useCallback(
    (targetProgress: number) => {
      if (!trackRef.current) return;
      const targetFrame = Math.round(progressToFrameFloat(targetProgress));
      boostPriorityAround(targetFrame);

      const trackTop = trackRef.current.offsetTop;
      const scrollableHeight =
        trackRef.current.offsetHeight - window.innerHeight;
      const targetY = trackTop + targetProgress * scrollableHeight;

      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, { duration: 1.35 });
      } else {
        window.scrollTo({ top: targetY, behavior: "smooth" });
      }
    },
    [boostPriorityAround]
  );

  const activeScene = useMemo(
    () => resolveClipAtFrame(currentGlobalFrame),
    [currentGlobalFrame]
  );

  if (reducedMotion) {
    return <ReducedMotionFallback />;
  }

  const frameDims = isMobileSeq
    ? activeScene.clip.mobile
    : activeScene.clip.desktop;

  return (
    <div className="relative bg-[#07060b]">
      <LoadingScreen
        visible={!bootReady}
        progress={bootProgress}
        statusLabel={
          bootProgress < 100
            ? "PRELOADING 24FPS SEQUENCE"
            : "ENTERING VICE COAST"
        }
      />

      {/* Scroll-driven film track */}
      <div
        ref={trackRef}
        className="relative w-full"
        style={{ height: "1050vh" }}
      >
        <div
          ref={stageRef}
          className="sticky top-0 h-screen w-full overflow-hidden bg-[#07060b]"
        >
          <canvas
            ref={canvasRef}
            className="block h-full w-full"
            aria-label="Interactive GTA-inspired scroll film showcasing Lokesh R portfolio"
          />

          {/* Subtle cinematic vignette */}
          <div className="hud-vignette absolute inset-0 pointer-events-none z-10" />

          {/* Subtle Three.js sunset/neon ember particles */}
          <AmbientParticles enabled={bootReady} />

          {/* Dynamic 3D screen-pinned & muzzle-flash-synced resume content */}
          <SceneOverlays
            clipId={activeScene.clip.id}
            localFrame={activeScene.localFrame}
            viewportW={viewport.w}
            viewportH={viewport.h}
            frameW={frameDims.width}
            frameH={frameDims.height}
          />
        </div>
      </div>

      {/* HUD Chrome */}
      <HudOverlay
        progress={scrollProgress}
        activeClipId={activeScene.clip.id}
        loadedPercent={loadedPercent}
        onJumpToChapter={handleJumpToChapter}
      />

      {/* Final End-Credits Contact & Resume Download Section */}
      <ContactSection />
    </div>
  );
}
