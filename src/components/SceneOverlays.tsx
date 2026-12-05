"use client";

import { useMemo } from "react";
import { RESUME } from "@/data/resume";
import { BOARD_TRACKING, SHOT_FLASH_FRAMES } from "@/data/scene-tracking";
import {
  computeMatrix3d,
  frameToViewportPoint,
  getCoverRect,
  interpolateKeyframes,
  type Quad,
} from "@/lib/perspective";
import { TechIcon } from "./TechIcon";

interface SceneOverlaysProps {
  clipId: string;
  localFrame: number;
  viewportW: number;
  viewportH: number;
  frameW: number;
  frameH: number;
}

function getBoardTransform(
  clipId: keyof typeof BOARD_TRACKING,
  localFrame: number,
  viewportW: number,
  viewportH: number,
  frameW: number,
  frameH: number
): {
  visible: boolean;
  opacity: number;
  matrix3d: string;
  useFallbackMobile: boolean;
  virtualWidth: number;
  virtualHeight: number;
} {
  const cfg = BOARD_TRACKING[clipId];
  const interp = interpolateKeyframes(cfg.keyframes, localFrame);
  if (!interp || interp.opacity <= 0.01) {
    return {
      visible: false,
      opacity: 0,
      matrix3d: "",
      useFallbackMobile: false,
      virtualWidth: cfg.virtualWidth,
      virtualHeight: cfg.virtualHeight,
    };
  }

  const cover = getCoverRect(viewportW, viewportH, frameW, frameH);
  const destQuad = interp.quad.map((pt) =>
    frameToViewportPoint(pt, cover)
  ) as Quad;

  // Check if quad is heavily clipped off-screen on portrait mobile viewports
  const minX = Math.min(...destQuad.map((p) => p.x));
  const maxX = Math.max(...destQuad.map((p) => p.x));
  const visibleWidth = Math.min(maxX, viewportW) - Math.max(minX, 0);
  const totalWidth = Math.max(1, maxX - minX);
  const isPortrait = viewportW / Math.max(1, viewportH) < 0.95;
  const useFallbackMobile = isPortrait && visibleWidth / totalWidth < 0.68;

  return {
    visible: true,
    opacity: interp.opacity,
    matrix3d: computeMatrix3d(cfg.virtualWidth, cfg.virtualHeight, destQuad),
    useFallbackMobile,
    virtualWidth: cfg.virtualWidth,
    virtualHeight: cfg.virtualHeight,
  };
}

export function SceneOverlays({
  clipId,
  localFrame,
  viewportW,
  viewportH,
  frameW,
  frameH,
}: SceneOverlaysProps) {
  const introState = useMemo(() => {
    if (clipId !== "shotC") return null;
    // Drone dive 0..78, character reveal 78..189 (stands on center-right x: 0.48..0.60)
    const settleProgress = Math.min(1, Math.max(0, (localFrame - 58) / 36));
    const fadeOut =
      localFrame > 172 ? Math.max(0, 1 - (localFrame - 172) / 17) : 1;
    return { settleProgress, opacity: fadeOut };
  }, [clipId, localFrame]);

  const shotAState = useMemo(() => {
    if (clipId !== "shotA") return null;
    const triggers = SHOT_FLASH_FRAMES.shotA;
    return RESUME.shotACallouts.map((callout, idx) => {
      const trigger = triggers[idx];
      const delta = localFrame - trigger;
      const active = delta >= 0 && localFrame <= 178;
      const flashPeak = delta >= 0 && delta <= 4;
      const popScale =
        delta < 0 ? 0.6 : delta < 4 ? 1.14 - delta * 0.035 : 1.0;
      const fadeOut =
        localFrame > 164 ? Math.max(0, 1 - (localFrame - 164) / 14) : 1;
      return {
        callout,
        active,
        flashPeak,
        popScale,
        opacity: active ? fadeOut : 0,
      };
    });
  }, [clipId, localFrame]);

  const shotBState = useMemo(() => {
    if (clipId !== "shotB") return null;
    const triggers = SHOT_FLASH_FRAMES.shotB;
    return RESUME.shotBCallouts.map((callout, idx) => {
      const trigger = triggers[idx];
      const delta = localFrame - trigger;
      const active = delta >= 0 && localFrame <= 178;
      const flashPeak = delta >= 0 && delta <= 4;
      const popScale =
        delta < 0 ? 0.6 : delta < 4 ? 1.14 - delta * 0.035 : 1.0;
      const fadeOut =
        localFrame > 164 ? Math.max(0, 1 - (localFrame - 164) / 14) : 1;
      return {
        callout,
        active,
        flashPeak,
        popScale,
        opacity: active ? fadeOut : 0,
      };
    });
  }, [clipId, localFrame]);

  const isBoardClip =
    clipId === "clip1" ||
    clipId === "clip2" ||
    clipId === "clip3" ||
    clipId === "clip4" ||
    clipId === "clip5";

  const board = useMemo(() => {
    if (!isBoardClip) return null;
    return getBoardTransform(
      clipId,
      localFrame,
      viewportW,
      viewportH,
      frameW,
      frameH
    );
  }, [isBoardClip, clipId, localFrame, viewportW, viewportH, frameW, frameH]);

  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
      {/* 1. SHOT C — DRONE DIVE INTRO */}
      {introState && (
        <div
          className="absolute transition-none"
          style={{
            opacity: introState.opacity,
            left: `${4 + (1 - introState.settleProgress) * 4}%`,
            top: `${16 + introState.settleProgress * 6}%`,
            maxWidth: introState.settleProgress > 0.5 ? "42vw" : "86vw",
          }}
        >
          <p className="font-condensed text-sm sm:text-lg md:text-xl tracking-[0.34em] text-[#ff7a1a] uppercase neon-orange-glow">
            PROLOGUE // VICE COAST
          </p>
          <h1 className="font-display text-5xl sm:text-7xl md:text-8xl lg:text-9xl uppercase leading-[0.88] text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.92)]">
            LOKESH <span className="vice-gradient-text">R</span>
          </h1>
          <p className="mt-2 font-condensed text-xl sm:text-2xl md:text-3xl tracking-[0.16em] text-white uppercase drop-shadow-[0_4px_16px_rgba(0,0,0,0.95)]">
            {RESUME.role}{" "}
            <span className="text-[#ff2e88]">{"//"}</span>{" "}
            <span className="text-[#f8f6f2]/90">MERN STACK</span>
          </p>
          <p className="mt-2 hidden sm:block max-w-md text-xs sm:text-sm text-white/85 leading-relaxed drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
            {RESUME.tagline}
          </p>
        </div>
      )}

      {/* 2. SHOT A & SHOT B — MUZZLE FLASH SYNCED CALLOUTS (Left Side = Target Side) */}
      {(shotAState || shotBState) && (
        <div className="absolute left-[4%] top-[12%] sm:top-[14%] w-[56%] sm:w-[37%] flex flex-col gap-3 sm:gap-4">
          <div className="font-condensed text-xs sm:text-sm tracking-[0.28em] text-[#ff7a1a] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
            {shotAState
              ? "MISSION 03 // CORE ARSENAL"
              : "MISSION 03 // TRACK RECORD"}
          </div>
          {(shotAState ?? shotBState)!.map((item) => {
            if (!item.active) return null;
            return (
              <div
                key={item.callout.kicker}
                style={{
                  opacity: item.opacity,
                  transform: `scale(${item.popScale})`,
                  transformOrigin: "left center",
                }}
                className="transition-transform duration-75"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center justify-center p-1.5 rounded-sm ${
                      item.flashPeak
                        ? "bg-[#ff7a1a] text-black shadow-[0_0_24px_#ff7a1a]"
                        : "bg-black/65 text-[#ff7a1a] border border-[#ff7a1a]/50"
                    }`}
                  >
                    <TechIcon
                      iconKey={item.callout.iconKey}
                      className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                    />
                  </span>
                  <span className="font-condensed text-[11px] sm:text-xs tracking-[0.24em] text-[#ff2e88] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                    {item.callout.kicker}
                  </span>
                </div>
                <h2
                  className={`font-display text-2xl sm:text-4xl md:text-5xl uppercase leading-none mt-0.5 drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)] ${
                    item.flashPeak ? "text-[#ffae42]" : "text-white"
                  }`}
                >
                  {item.callout.title}
                </h2>
                <p className="mt-0.5 text-[11px] sm:text-sm text-white/90 font-medium leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                  {item.callout.detail}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* 3. CLIPS 1–5 — PLAIN BOLD TYPOGRAPHY PINNED VIA MATRIX3D ONTO IN-SCENE SCREENS */}
      {isBoardClip && board && board.visible && (
        <div
          style={
            board.useFallbackMobile
              ? {
                  opacity: board.opacity,
                  position: "absolute",
                  left: "6%",
                  right: "6%",
                  top: "12%",
                }
              : {
                  opacity: board.opacity,
                  position: "absolute",
                  left: 0,
                  top: 0,
                  width: `${board.virtualWidth}px`,
                  height: `${board.virtualHeight}px`,
                  transformOrigin: "0 0",
                  transform: board.matrix3d,
                }
          }
          className={
            board.useFallbackMobile
              ? "text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.95)]"
              : "text-[#0a090f] px-5 py-4 flex flex-col justify-between select-none overflow-hidden"
          }
        >
          {clipId === "clip1" && <AboutBoardContent mobileFallback={board.useFallbackMobile} />}
          {clipId === "clip2" && <SkillsBoardContent mobileFallback={board.useFallbackMobile} />}
          {clipId === "clip3" && <ProjectsBoardContent mobileFallback={board.useFallbackMobile} />}
          {clipId === "clip4" && <ExperienceBoardContent mobileFallback={board.useFallbackMobile} />}
          {clipId === "clip5" && <ContactBoardContent mobileFallback={board.useFallbackMobile} />}
        </div>
      )}
    </div>
  );
}

function AboutBoardContent({ mobileFallback }: { mobileFallback: boolean }) {
  const accent = mobileFallback ? "text-[#ff7a1a]" : "text-[#d94800]";
  const muted = mobileFallback ? "text-white/90" : "text-[#1e1b29]";
  return (
    <div className="h-full flex flex-col justify-between">
      <div>
        <p className={`font-condensed text-base tracking-[0.24em] uppercase ${accent}`}>
          01 {"//"} ABOUT
        </p>
        <h2 className="font-display text-4xl uppercase leading-[0.9] tracking-tight">
          FULL-STACK BUILDER
        </h2>
      </div>
      <p className={`text-[13px] font-semibold leading-snug ${muted}`}>
        {RESUME.summary}
      </p>
      <div className={`flex items-center justify-between text-[11px] font-bold uppercase tracking-wider ${accent}`}>
        <span>{RESUME.education.degree}</span>
        <span>{RESUME.certification.title}</span>
      </div>
    </div>
  );
}

function SkillsBoardContent({ mobileFallback }: { mobileFallback: boolean }) {
  const accent = mobileFallback ? "text-[#ff2e88]" : "text-[#c4005a]";
  const itemText = mobileFallback ? "text-white" : "text-[#0b0a10]";
  const coreSkills = [
    ...RESUME.skills[0].items.slice(0, 5),
    ...RESUME.skills[1].items.slice(0, 4),
    ...RESUME.skills[2].items.slice(0, 3),
  ];

  return (
    <div className="h-full flex flex-col justify-between">
      <div>
        <p className={`font-condensed text-base tracking-[0.26em] uppercase ${accent}`}>
          02 {"//"} TECH STACK
        </p>
        <h2 className="font-display text-4xl uppercase leading-none">
          MERN &amp; NEXT.JS ARSENAL
        </h2>
      </div>
      <div className="grid grid-cols-3 gap-x-3 gap-y-2.5">
        {coreSkills.map((skill) => (
          <div
            key={skill.name}
            className={`flex items-center gap-2 font-bold text-sm leading-tight ${itemText}`}
          >
            <TechIcon
              iconKey={skill.iconKey}
              className={`w-4 h-4 shrink-0 ${accent}`}
            />
            <span className="truncate">{skill.name}</span>
          </div>
        ))}
      </div>
      <p className={`text-xs font-bold uppercase tracking-[0.16em] ${accent}`}>
        {RESUME.concepts.slice(0, 4).join(" · ")}
      </p>
    </div>
  );
}

function ProjectsBoardContent({ mobileFallback }: { mobileFallback: boolean }) {
  const accent = mobileFallback ? "text-[#ff7a1a]" : "text-[#d94800]";
  const sub = mobileFallback ? "text-[#ff2e88]" : "text-[#b80054]";
  const body = mobileFallback ? "text-white/90" : "text-[#1d1a26]";

  return (
    <div className="h-full flex flex-col justify-between">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-5xl uppercase leading-none">
          SELECTED PROJECTS
        </h2>
        <span className={`font-condensed text-xl tracking-[0.22em] uppercase ${accent}`}>
          04 {"//"} DEPLOYED
        </span>
      </div>

      <div className="grid grid-cols-3 gap-5">
        {RESUME.projects.map((proj) => (
          <div key={proj.title} className="flex flex-col gap-1.5">
            <h3 className="font-display text-2xl uppercase leading-none">
              {proj.title}
            </h3>
            <p className={`text-xs font-extrabold uppercase tracking-wider ${sub}`}>
              {proj.subtitle}
            </p>
            <p className={`text-xs font-semibold leading-snug ${body}`}>
              {proj.highlights[0]}
            </p>
            <p className={`text-[11px] font-bold uppercase tracking-wide mt-auto ${accent}`}>
              {proj.tech.join(" · ")}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function ExperienceBoardContent({ mobileFallback }: { mobileFallback: boolean }) {
  const accent = mobileFallback ? "text-[#ff7a1a]" : "text-[#d94800]";
  const sub = mobileFallback ? "text-[#ff2e88]" : "text-[#b80054]";
  const body = mobileFallback ? "text-white/90" : "text-[#1a1724]";

  return (
    <div className="h-full flex flex-col justify-between">
      <div className="flex items-baseline justify-between">
        <h2 className="font-display text-6xl uppercase leading-none">
          EXPERIENCE
        </h2>
        <span className={`font-condensed text-2xl tracking-[0.22em] uppercase ${accent}`}>
          05 {"//"} CAREER LOG
        </span>
      </div>

      <div className="grid grid-cols-2 gap-8">
        {RESUME.experience.map((exp) => (
          <div key={`${exp.company}-${exp.role}`} className="flex flex-col gap-2">
            <div>
              <p className={`font-condensed text-lg tracking-[0.18em] uppercase ${sub}`}>
                {exp.period}
              </p>
              <h3 className="font-display text-3xl uppercase leading-none">
                {exp.role}
              </h3>
              <p className={`text-sm font-extrabold uppercase tracking-wider ${accent}`}>
                {exp.company}
              </p>
            </div>
            <ul className={`space-y-1.5 text-sm font-semibold leading-snug ${body}`}>
              {exp.highlights.slice(0, 3).map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function ContactBoardContent({ mobileFallback }: { mobileFallback: boolean }) {
  const accent = mobileFallback ? "text-[#ff7a1a]" : "text-[#d94800]";
  const sub = mobileFallback ? "text-[#ff2e88]" : "text-[#b80054]";

  return (
    <div className="h-full flex flex-col justify-between text-center">
      <div>
        <p className={`font-condensed text-xl tracking-[0.28em] uppercase ${sub}`}>
          06 {"//"} FINAL MISSION
        </p>
        <h2 className="font-display text-6xl uppercase leading-none">
          HIRE LOKESH R
        </h2>
      </div>
      <div className="space-y-1 font-bold text-lg">
        <p>{RESUME.contact.email}</p>
        <p className={`text-base ${accent}`}>{RESUME.contact.phone}</p>
      </div>
      <p className={`font-condensed text-xl tracking-[0.2em] uppercase ${sub}`}>
        SCROLL FOR LINKS &amp; RESUME ↓
      </p>
    </div>
  );
}
