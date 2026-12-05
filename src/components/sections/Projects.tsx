"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { projects, type Project } from "@/lib/content";
import { gsap, useGSAP } from "@/lib/gsap";
import { useLenis, useScrollTo } from "../SmoothScroll";
import { Arrow } from "./Hero";

// Alternating compositions so the strip reads like an editorial spread.
const LAYOUTS = [
  "md:w-[46vw] md:h-[62vh] md:self-start md:mt-[4vh]",
  "md:w-[30vw] md:h-[70vh] md:self-end md:mb-[2vh]",
  "md:w-[40vw] md:h-[52vh] md:self-center",
  "md:w-[32vw] md:h-[66vh] md:self-start md:mt-[8vh]",
  "md:w-[44vw] md:h-[58vh] md:self-end md:mb-[6vh]",
  "md:w-[30vw] md:h-[62vh] md:self-center",
  "md:w-[38vw] md:h-[54vh] md:self-start md:mt-[2vh]",
];

export default function Projects() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState<Project | null>(null);
  const scrollTo = useScrollTo();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: ".pj-pin",
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            anticipatePin: 1,
          },
        });

        // Each image eases in scale/parallax as it crosses the viewport.
        gsap.utils.toArray<HTMLElement>(".pj-card").forEach((card) => {
          const img = card.querySelector(".pj-img");
          gsap.fromTo(
            img,
            { scale: 1.3, xPercent: -8 },
            {
              scale: 1,
              xPercent: 8,
              ease: "none",
              scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "right left", scrub: true },
            },
          );
        });

        gsap.to(".pj-progress", {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: ".pj-pin", start: "top top", end: () => `+=${distance()}`, scrub: true, invalidateOnRefresh: true },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="projects" aria-labelledby="projects-title" className="relative bg-ink text-bone">
      <div className="pj-pin relative flex flex-col overflow-hidden py-20 md:h-[100svh] md:py-0">
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 hidden items-center justify-between px-10 pt-28 md:flex">
          <p className="eyebrow text-bone/50">Section 06 — Selected work</p>
          <div className="h-px w-48 overflow-hidden bg-bone/15">
            <div className="pj-progress h-full origin-left scale-x-0 bg-gold" />
          </div>
        </div>

        <div
          ref={track}
          className="flex h-full scroll-px-5 snap-x snap-mandatory items-stretch gap-6 overflow-x-auto px-5 pb-6 [scrollbar-width:none] md:snap-none md:gap-[6vw] md:overflow-visible md:px-[8vw] md:pb-0 md:pt-[8vh] [&::-webkit-scrollbar]:hidden"
        >
          {/* Intro panel */}
          <div className="flex w-[82vw] shrink-0 snap-start flex-col justify-center md:w-[34vw]">
            <p className="eyebrow text-gold md:hidden">Section 06 — Selected work</p>
            <h2 id="projects-title" className="font-display mt-4 text-[clamp(2.8rem,6vw,6.6rem)] font-light leading-[0.95] tracking-[-0.04em]">
              Spaces we have delivered.
            </h2>
            <p className="mt-6 max-w-sm text-base leading-relaxed text-bone/60">
              Corporate headquarters, banking halls, studios and resorts — for clients who return to us, project after project.
            </p>
            <p className="eyebrow mt-10 hidden items-center gap-3 text-bone/40 md:flex">
              Scroll to explore <Arrow />
            </p>
          </div>

          {projects.map((p, i) => (
            <article key={p.id} className={`pj-card group relative flex w-[82vw] shrink-0 snap-start flex-col ${LAYOUTS[i % LAYOUTS.length]}`}>
              <button
                type="button"
                onClick={() => setSelected(p)}
                data-cursor="View"
                className="relative block aspect-[4/5] w-full flex-1 overflow-hidden rounded-[4px] text-left md:aspect-auto"
                aria-label={`Open ${p.client} project gallery`}
              >
                <Image
                  src={p.cover}
                  alt={p.alt}
                  fill
                  sizes="(min-width:768px) 46vw, 82vw"
                  className="pj-img object-cover transition-[filter] duration-700 group-hover:brightness-110"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/60 via-transparent to-transparent opacity-80 transition-opacity duration-700 group-hover:opacity-40" />
                <span className="absolute left-4 top-4 rounded-full bg-ink/60 px-3 py-1.5 text-[0.7rem] text-bone/80">
                  {p.gallery.length} {p.gallery.length === 1 ? "image" : "images"}
                </span>
              </button>
              <div className="mt-5 flex items-start justify-between gap-4">
                <div>
                  <p className="eyebrow text-bone/45">
                    {String(i + 1).padStart(2, "0")} — {p.sector}
                  </p>
                  <h3 className="font-display mt-2 text-3xl font-light tracking-[-0.02em] md:text-4xl">{p.client}</h3>
                  {p.location && <p className="mt-1 text-sm text-bone/55">{p.location}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(p)}
                  className="mt-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-bone/20 text-bone transition-colors duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-ink"
                  aria-label={`View ${p.client} project details`}
                >
                  <Arrow />
                </button>
              </div>
            </article>
          ))}

          {/* Closing panel */}
          <div className="flex w-[82vw] shrink-0 snap-start flex-col justify-center md:w-[30vw]">
            <p className="eyebrow text-gold">Next</p>
            <p className="font-display mt-4 text-[clamp(2.2rem,4vw,4.2rem)] font-light leading-[1] tracking-[-0.03em]">Your project could be here.</p>
            <a
              href="#enquiry"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("#enquiry");
              }}
              className="mt-8 inline-flex w-fit items-center gap-3 rounded-full bg-gold px-6 py-3.5 text-[0.78rem] font-semibold uppercase tracking-[0.16em] text-ink transition-colors hover:bg-bone"
            >
              Start a conversation <Arrow />
            </a>
          </div>
        </div>
      </div>

      <ProjectModal project={selected} onClose={() => setSelected(null)} />
    </section>
  );
}

function ProjectModal({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const [index, setIndex] = useState(0);
  const lenis = useLenis();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setIndex(0), [project]);

  const next = useCallback(() => project && setIndex((i) => (i + 1) % project.gallery.length), [project]);
  const prev = useCallback(() => project && setIndex((i) => (i - 1 + project.gallery.length) % project.gallery.length), [project]);

  useEffect(() => {
    if (!project) return;
    lenis?.stop();
    document.body.style.overflow = "hidden";
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lenis?.start();
      document.body.style.overflow = "";
      previouslyFocused?.focus();
    };
  }, [project, lenis, onClose, next, prev]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          key={project.id}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.client} project gallery`}
          className="fixed inset-0 z-[80] flex flex-col bg-ink/95 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex items-start justify-between gap-6 px-5 pb-4 pt-6 md:px-10 md:pt-8">
            <div>
              <p className="eyebrow text-gold">{project.sector}</p>
              <h3 className="font-display mt-2 text-3xl font-light tracking-[-0.02em] md:text-5xl">{project.client}</h3>
              {project.location && <p className="mt-1 text-sm text-bone/55">{project.location}</p>}
            </div>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-bone/25 text-bone transition-colors hover:border-gold hover:text-gold"
            >
              <span className="sr-only">Close gallery</span>
              <span className="absolute h-px w-5 rotate-45 bg-current" />
              <span className="absolute h-px w-5 -rotate-45 bg-current" />
            </button>
          </div>

          <div className="relative flex-1 px-5 md:px-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={project.gallery[index]}
                className="absolute inset-0 mx-5 md:mx-10"
                initial={{ opacity: 0, clipPath: "inset(0% 0% 0% 100%)" }}
                animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              >
                <Image
                  src={project.gallery[index]}
                  alt={`${project.client} — image ${index + 1} of ${project.gallery.length}`}
                  fill
                  sizes="100vw"
                  className="object-contain"
                  priority
                />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex items-center justify-between gap-6 px-5 py-6 md:px-10">
            <p className="eyebrow text-bone/60" aria-live="polite">
              {String(index + 1).padStart(2, "0")} / {String(project.gallery.length).padStart(2, "0")}
            </p>
            <div className="hidden flex-1 gap-2 overflow-x-auto md:flex md:justify-center">
              {project.gallery.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setIndex(i)}
                  className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-[2px] transition-opacity ${i === index ? "opacity-100 ring-1 ring-gold" : "opacity-40 hover:opacity-80"}`}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === index}
                >
                  <Image src={src} alt="" fill sizes="64px" className="object-cover" />
                </button>
              ))}
            </div>
            {project.gallery.length > 1 && (
              <div className="flex gap-2">
                <button type="button" onClick={prev} className="flex h-12 w-12 items-center justify-center rounded-full border border-bone/25 hover:border-gold hover:text-gold" aria-label="Previous image">
                  <Arrow className="rotate-180" />
                </button>
                <button type="button" onClick={next} className="flex h-12 w-12 items-center justify-center rounded-full border border-bone/25 hover:border-gold hover:text-gold" aria-label="Next image">
                  <Arrow />
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
