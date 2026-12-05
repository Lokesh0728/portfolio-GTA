"use client";

import { AnimatePresence, motion } from "framer-motion";

interface LoadingScreenProps {
  visible: boolean;
  progress: number;
  statusLabel: string;
}

export function LoadingScreen({
  visible,
  progress,
  statusLabel,
}: LoadingScreenProps) {
  const clamped = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="gta-loader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: "easeOut" } }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#07060b] px-6 py-8 md:px-14 md:py-12 select-none"
          role="status"
          aria-live="polite"
          aria-label={`Loading interactive portfolio: ${clamped}%`}
        >
          {/* Ambient radial glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 20% 20%, rgba(255,122,26,0.16), transparent 45%), radial-gradient(circle at 80% 80%, rgba(255,46,136,0.18), transparent 48%)",
            }}
          />

          {/* Top mission header */}
          <div className="relative flex items-center justify-between text-xs uppercase tracking-[0.28em] text-[#b9b1c4]">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#ff7a1a] animate-pulse" />
              VICE EDITION // INTERACTIVE FILM
            </span>
            <span className="hidden sm:inline text-[#ff2e88]">
              24FPS · WEBP SEQUENCE
            </span>
          </div>

          {/* Center Title */}
          <div className="relative my-auto max-w-4xl">
            <p className="font-condensed text-base md:text-xl tracking-[0.3em] text-[#ff7a1a] mb-2">
              LOADING MISSION ASSETS
            </p>
            <h1 className="font-display text-5xl sm:text-7xl md:text-8xl uppercase leading-[0.92] tracking-tight text-white">
              LOKESH <span className="vice-gradient-text">R</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base md:text-lg text-[#b9b1c4] tracking-wide uppercase">
              Full-Stack Developer &amp; MERN Stack Engineer
            </p>
          </div>

          {/* Bottom Progress Bar */}
          <div className="relative w-full">
            <div className="flex items-end justify-between mb-3">
              <span className="text-xs sm:text-sm uppercase tracking-[0.22em] text-[#b9b1c4]">
                {statusLabel}
              </span>
              <span className="font-display text-3xl sm:text-5xl tabular-nums text-white neon-orange-glow">
                {clamped}%
              </span>
            </div>

            <div className="h-1.5 w-full overflow-hidden bg-white/10">
              <motion.div
                className="h-full bg-gradient-to-r from-[#ff7a1a] via-[#ff2e88] to-[#ff8fc7]"
                initial={{ width: "0%" }}
                animate={{ width: `${clamped}%` }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
