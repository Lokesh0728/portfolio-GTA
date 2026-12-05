"use client";

import { ArrowDown, Download, Mail } from "lucide-react";
import { RESUME } from "@/data/resume";
import { LinkedInIcon, TechIcon } from "./TechIcon";

export interface ChapterMeta {
  id: string;
  mission: string;
  label: string;
  /** Scroll progress where this chapter's hero screen / action is centered */
  focusProgress: number;
}

export const CHAPTERS: ChapterMeta[] = [
  { id: "shotC", mission: "PROLOGUE", label: "Arrival", focusProgress: 0.03 },
  { id: "clip1", mission: "01", label: "About", focusProgress: 0.19 },
  { id: "clip2", mission: "02", label: "Skills", focusProgress: 0.345 },
  { id: "shotA", mission: "03", label: "Arsenal", focusProgress: 0.525 },
  { id: "clip3", mission: "04", label: "Projects", focusProgress: 0.695 },
  { id: "clip4", mission: "05", label: "Experience", focusProgress: 0.83 },
  { id: "clip5", mission: "06", label: "Contact", focusProgress: 0.965 },
];

interface HudOverlayProps {
  progress: number;
  activeClipId: string;
  loadedPercent: number;
  onJumpToChapter: (progress: number) => void;
}

export function HudOverlay({
  progress,
  activeClipId,
  loadedPercent,
  onJumpToChapter,
}: HudOverlayProps) {
  const activeChapter =
    CHAPTERS.find((c) => c.id === activeClipId) ?? CHAPTERS[0];

  const showScrollHint = progress < 0.02;

  return (
    <div className="fixed inset-0 pointer-events-none z-30 flex flex-col justify-between p-4 sm:p-6 md:p-8">
      {/* Top HUD Bar */}
      <header className="flex items-start justify-between gap-4">
        <div className="pointer-events-auto flex flex-col">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#ff7a1a] shadow-[0_0_10px_#ff7a1a]" />
            <span className="font-condensed text-xs sm:text-sm tracking-[0.26em] text-[#ff7a1a] uppercase">
              MISSION {activeChapter.mission} {"//"} {activeChapter.label}
            </span>
          </div>
          <span className="font-display text-lg sm:text-xl tracking-wider text-white/95 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            LOKESH R
          </span>
        </div>

        {/* Quick Links & Resume CTA */}
        <nav
          aria-label="Quick actions"
          className="pointer-events-auto flex items-center gap-2 sm:gap-3"
        >
          <a
            href={RESUME.contact.github}
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub profile"
            className="p-2 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-white/85 hover:text-[#ff7a1a] hover:border-[#ff7a1a]/60 transition-colors"
          >
            <TechIcon iconKey="github" className="w-4 h-4" />
          </a>
          <a
            href={RESUME.contact.linkedin}
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn profile"
            className="p-2 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-white/85 hover:text-[#ff2e88] hover:border-[#ff2e88]/60 transition-colors"
          >
            <LinkedInIcon className="w-4 h-4" />
          </a>
          <a
            href={`mailto:${RESUME.contact.email}`}
            aria-label="Send email"
            className="hidden sm:inline-flex p-2 rounded-full bg-black/45 backdrop-blur-md border border-white/15 text-white/85 hover:text-[#ff7a1a] hover:border-[#ff7a1a]/60 transition-colors"
          >
            <Mail className="w-4 h-4" />
          </a>
          <a
            href={RESUME.contact.resumeUrl}
            download="Lokesh_R_Full_Stack_Developer_Resume.pdf"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#ff7a1a] to-[#ff2e88] text-white font-condensed text-xs sm:text-sm tracking-[0.14em] uppercase shadow-[0_0_18px_rgba(255,46,136,0.4)] hover:brightness-110 transition-all"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Resume</span>
          </a>
        </nav>
      </header>

      {/* Bottom HUD Progress & Chapter Selector */}
      <footer className="flex flex-col gap-2.5">
        {showScrollHint && (
          <div className="mx-auto mb-3 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-xs uppercase tracking-[0.26em] text-white/95 animate-bounce">
            <span>Scroll to start the film</span>
            <ArrowDown className="w-3.5 h-3.5 text-[#ff7a1a]" />
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          {/* Chapter Pills (Desktop) */}
          <div className="pointer-events-auto hidden md:flex items-center gap-1.5">
            {CHAPTERS.map((chap) => {
              const isActive = chap.id === activeClipId;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => onJumpToChapter(chap.focusProgress)}
                  className={`px-2.5 py-1 text-[11px] font-condensed tracking-[0.18em] uppercase transition-all cursor-pointer border ${
                    isActive
                      ? "bg-[#ff7a1a]/25 border-[#ff7a1a] text-white shadow-[0_0_12px_rgba(255,122,26,0.35)]"
                      : "bg-black/45 border-white/10 text-white/65 hover:text-white hover:border-white/30"
                  }`}
                >
                  {chap.label}
                </button>
              );
            })}
          </div>

          {/* Mobile active label */}
          <div className="flex md:hidden items-center gap-2 text-[11px] font-condensed tracking-[0.2em] uppercase text-white/80">
            <span>{activeChapter.label}</span>
          </div>

          <div className="ml-auto flex items-center gap-3 text-[11px] font-condensed tracking-[0.22em] uppercase text-white/70">
            {loadedPercent < 99.5 && (
              <span className="text-[#ff7a1a]">
                BUFFER {Math.round(loadedPercent)}%
              </span>
            )}
            <span className="tabular-nums text-white/90">
              {Math.round(progress * 100)}%
            </span>
          </div>
        </div>

        {/* Thin HUD Progress Track */}
        <div
          className="relative h-[3px] w-full bg-white/15 overflow-hidden"
          role="progressbar"
          aria-valuenow={Math.round(progress * 100)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Film scroll progress"
        >
          <div
            className="h-full bg-gradient-to-r from-[#ff7a1a] via-[#ff2e88] to-[#24e5ff]"
            style={{ width: `${Math.min(100, Math.max(0, progress * 100))}%` }}
          />
        </div>
      </footer>
    </div>
  );
}
