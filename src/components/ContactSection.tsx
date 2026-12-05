"use client";

import { Download, ExternalLink, Mail, Phone } from "lucide-react";
import { RESUME } from "@/data/resume";
import { LinkedInIcon, TechIcon } from "./TechIcon";

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="relative z-40 bg-[#07060b] border-t border-white/10 px-6 py-20 md:px-14 md:py-28"
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-60"
        style={{
          background:
            "radial-gradient(circle at 15% 20%, rgba(255,122,26,0.14), transparent 45%), radial-gradient(circle at 85% 80%, rgba(255,46,136,0.16), transparent 45%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        <p className="font-condensed text-base sm:text-lg tracking-[0.3em] text-[#ff7a1a] uppercase">
          MISSION COMPLETE // END CREDITS
        </p>
        <h2
          id="contact-heading"
          className="font-display text-5xl sm:text-7xl md:text-8xl uppercase leading-[0.92] mt-2"
        >
          LET&apos;S BUILD <span className="vice-gradient-text">NEXT</span>
        </h2>
        <p className="mt-4 max-w-2xl text-base sm:text-lg text-[#b9b1c4]">
          Available for Full-Stack &amp; MERN Stack Engineering roles. Reach out
          directly or grab a copy of my resume below.
        </p>

        {/* Primary Contact Links */}
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <a
            href={`mailto:${RESUME.contact.email}`}
            className="group border border-white/15 bg-white/[0.03] hover:border-[#ff7a1a] p-5 transition-all"
          >
            <div className="flex items-center justify-between text-[#ff7a1a] mb-3">
              <Mail className="w-5 h-5" />
              <ExternalLink className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="font-condensed text-xs tracking-[0.25em] text-[#b9b1c4] uppercase">
              Email
            </p>
            <p className="mt-1 text-sm font-medium text-white break-all">
              {RESUME.contact.email}
            </p>
          </a>

          <a
            href={RESUME.contact.linkedin}
            target="_blank"
            rel="noreferrer"
            className="group border border-white/15 bg-white/[0.03] hover:border-[#ff2e88] p-5 transition-all"
          >
            <div className="flex items-center justify-between text-[#ff2e88] mb-3">
              <LinkedInIcon className="w-5 h-5" />
              <ExternalLink className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="font-condensed text-xs tracking-[0.25em] text-[#b9b1c4] uppercase">
              LinkedIn
            </p>
            <p className="mt-1 text-sm font-medium text-white">
              in/lokesh015dev
            </p>
          </a>

          <a
            href={RESUME.contact.github}
            target="_blank"
            rel="noreferrer"
            className="group border border-white/15 bg-white/[0.03] hover:border-[#ff7a1a] p-5 transition-all"
          >
            <div className="flex items-center justify-between text-[#ff7a1a] mb-3">
              <TechIcon iconKey="github" className="w-5 h-5" />
              <ExternalLink className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
            </div>
            <p className="font-condensed text-xs tracking-[0.25em] text-[#b9b1c4] uppercase">
              GitHub
            </p>
            <p className="mt-1 text-sm font-medium text-white">
              github.com/Lokesh0728
            </p>
          </a>

          <a
            href={RESUME.contact.resumeUrl}
            download="Lokesh_R_Full_Stack_Developer_Resume.pdf"
            className="group border border-[#ff2e88]/60 bg-gradient-to-br from-[#ff7a1a]/20 to-[#ff2e88]/20 hover:from-[#ff7a1a]/30 hover:to-[#ff2e88]/30 p-5 transition-all"
          >
            <div className="flex items-center justify-between text-white mb-3">
              <Download className="w-5 h-5 text-[#ff7a1a]" />
              <span className="font-condensed text-xs tracking-[0.2em] uppercase text-[#ff2e88]">
                PDF
              </span>
            </div>
            <p className="font-condensed text-xs tracking-[0.25em] text-white/80 uppercase">
              Resume
            </p>
            <p className="mt-1 text-sm font-semibold text-white">
              Download CV
            </p>
          </a>
        </div>

        {/* Credentials + Footer Strip */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#b9b1c4]">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="inline-flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-[#ff7a1a]" />
              {RESUME.contact.phone}
            </span>
            <span>
              {RESUME.education.degree} · {RESUME.education.institution} (
              {RESUME.education.period})
            </span>
          </div>
          <span className="uppercase tracking-[0.2em] text-white/60">
            {RESUME.certification.title} · {RESUME.certification.institution}
          </span>
        </div>
      </div>
    </section>
  );
}
