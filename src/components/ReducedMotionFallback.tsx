"use client";

import { RESUME } from "@/data/resume";
import { TechIcon } from "./TechIcon";
import { ContactSection } from "./ContactSection";

export function ReducedMotionFallback() {
  return (
    <main className="min-h-screen bg-[#07060b] text-[#f8f6f2] px-6 py-12 md:px-16 max-w-6xl mx-auto space-y-20">
      <header className="border-b border-white/10 pb-10">
        <p className="font-condensed text-lg tracking-[0.28em] text-[#ff7a1a] uppercase">
          REDUCED MOTION MODE // LOKESH R
        </p>
        <h1 className="font-display text-6xl sm:text-8xl uppercase mt-2 vice-gradient-text">
          {RESUME.shortName}
        </h1>
        <p className="mt-3 text-xl sm:text-2xl text-white font-medium">
          {RESUME.role} · {RESUME.secondaryRole}
        </p>
        <p className="mt-4 max-w-3xl text-[#b9b1c4] leading-relaxed">
          {RESUME.summary}
        </p>
      </header>

      <section aria-labelledby="rm-skills">
        <h2
          id="rm-skills"
          className="font-display text-4xl uppercase text-[#ff7a1a] mb-6"
        >
          Technical Arsenal
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {RESUME.skills.map((group) => (
            <div
              key={group.category}
              className="border border-white/10 bg-white/[0.03] p-5"
            >
              <h3 className="font-condensed text-xl tracking-[0.2em] text-[#ff2e88] uppercase mb-4">
                {group.category}
              </h3>
              <ul className="space-y-2.5">
                {group.items.map((item) => (
                  <li
                    key={item.name}
                    className="flex items-center gap-2.5 text-sm text-white/90"
                  >
                    <TechIcon
                      iconKey={item.iconKey}
                      className="w-4 h-4 text-[#ff7a1a]"
                    />
                    <span>{item.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="rm-exp">
        <h2
          id="rm-exp"
          className="font-display text-4xl uppercase text-[#ff2e88] mb-6"
        >
          Experience
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {RESUME.experience.map((exp) => (
            <article
              key={`${exp.company}-${exp.role}`}
              className="border border-white/10 bg-white/[0.03] p-6"
            >
              <p className="font-condensed text-sm tracking-[0.2em] text-[#ff7a1a] uppercase">
                {exp.period}
              </p>
              <h3 className="font-display text-2xl uppercase mt-1">
                {exp.role}
              </h3>
              <p className="text-sm text-[#b9b1c4] mb-4">{exp.company}</p>
              <ul className="space-y-2 text-sm text-white/85 list-disc list-inside">
                {exp.highlights.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="rm-projects">
        <h2
          id="rm-projects"
          className="font-display text-4xl uppercase text-[#ff7a1a] mb-6"
        >
          Selected Projects
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {RESUME.projects.map((proj) => (
            <article
              key={proj.title}
              className="border border-white/10 bg-white/[0.03] p-6 flex flex-col justify-between"
            >
              <div>
                <h3 className="font-display text-2xl uppercase">
                  {proj.title}
                </h3>
                <p className="text-xs uppercase tracking-[0.18em] text-[#ff2e88] mt-1 mb-3">
                  {proj.subtitle}
                </p>
                <ul className="space-y-2 text-sm text-white/80 mb-4">
                  {proj.highlights.map((h) => (
                    <li key={h}>• {h}</li>
                  ))}
                </ul>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-3 border-t border-white/10">
                {proj.tech.map((t) => (
                  <span
                    key={t}
                    className="text-[11px] uppercase tracking-wider px-2 py-0.5 bg-white/10 text-white/85"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <ContactSection />
    </main>
  );
}
