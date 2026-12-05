"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useRef, useState } from "react";
import { services } from "@/lib/content";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { useScrollTo } from "../SmoothScroll";

export default function Services() {
  const root = useRef<HTMLElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const scrollTo = useScrollTo();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Cinematic entrance: the dark section opens out of a framed rectangle.
        gsap.fromTo(
          ".sv-shell",
          { clipPath: "inset(6% 5% 0% 5% round 32px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 15%", scrub: true } },
        );
        gsap.from(".sv-row", {
          yPercent: 60,
          opacity: 0,
          duration: 1.2,
          stagger: 0.07,
          scrollTrigger: { trigger: ".sv-list", start: "top 80%" },
        });
      });

      mm.add("(hover: hover) and (pointer: fine)", () => {
        const el = preview.current;
        if (!el) return;
        const xTo = gsap.quickTo(el, "x", { duration: 0.7, ease: "power3.out" });
        const yTo = gsap.quickTo(el, "y", { duration: 0.7, ease: "power3.out" });
        const rTo = gsap.quickTo(el, "rotation", { duration: 0.9, ease: "power3.out" });
        let lastX = 0;
        const move = (e: PointerEvent) => {
          const list = root.current?.querySelector(".sv-list")?.getBoundingClientRect();
          if (!list) return;
          xTo(e.clientX - list.left);
          yTo(e.clientY - list.top);
          rTo(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.5));
          lastX = e.clientX;
        };
        window.addEventListener("pointermove", move);
        return () => window.removeEventListener("pointermove", move);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const active = hovered !== null ? services[hovered] : null;

  return (
    <section ref={root} id="services" aria-labelledby="services-title" className="relative bg-bone">
      <div className="sv-shell relative bg-char pb-28 pt-28 text-bone md:pb-40 md:pt-36">
        <div className="mx-auto max-w-[1600px] px-5 md:px-10">
          <div className="grid gap-8 md:grid-cols-12">
            <p className="eyebrow text-gold md:col-span-3">Section 05 — Services</p>
            <div className="md:col-span-8 md:col-start-5">
              <h2 id="services-title" className="font-display text-[clamp(2.4rem,5vw,5.4rem)] font-light leading-[1] tracking-[-0.035em]">
                One contractor. <span className="text-bone/45">Every discipline under one roof.</span>
              </h2>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-bone/65 md:text-lg">
                Dupro ensures clients benefit from a single point of contact — integrated turnkey solutions with a qualified technical team, all under one roof.
              </p>
            </div>
          </div>

          <div className="sv-list relative mt-20" onPointerLeave={() => setHovered(null)}>
            {/* Cursor-following image preview (desktop) */}
            <div ref={preview} className="pointer-events-none absolute left-0 top-0 z-20 hidden md:block" aria-hidden="true">
              <AnimatePresence mode="popLayout">
                {active?.image && (
                  <motion.div
                    key={active.id}
                    initial={{ clipPath: "inset(50% 50% 50% 50%)", opacity: 0 }}
                    animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
                    exit={{ clipPath: "inset(50% 50% 50% 50%)", opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                    className="relative -ml-[170px] -mt-[115px] h-[230px] w-[340px] overflow-hidden rounded-[4px]"
                  >
                    <Image src={active.image.src} alt="" fill sizes="340px" className="object-cover" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <ul>
              {services.map((s, i) => {
                const isOpen = open === i;
                return (
                  <li key={s.id} className="sv-row border-t border-bone/12 last:border-b">
                    <div
                      className={`group grid grid-cols-12 items-start gap-x-4 py-8 transition-opacity duration-500 md:py-10 ${
                        hovered !== null && hovered !== i ? "md:opacity-35" : "opacity-100"
                      }`}
                      onPointerEnter={() => setHovered(i)}
                    >
                      <span className="eyebrow col-span-2 pt-3 text-gold md:col-span-1">0{i + 1}</span>
                      <div className="col-span-10 md:col-span-6">
                        <h3 className="font-display text-[clamp(1.9rem,4.2vw,4.4rem)] font-light leading-[1.02] tracking-[-0.03em] transition-transform duration-700 ease-[var(--ease-out-expo)] md:group-hover:translate-x-4">
                          {s.title}
                        </h3>
                      </div>
                      <div className="col-span-10 col-start-3 mt-4 md:col-span-4 md:col-start-8 md:mt-2">
                        <p className="text-base leading-relaxed text-bone/65">{s.summary}</p>
                        <button
                          type="button"
                          onClick={() => setOpen(isOpen ? null : i)}
                          aria-expanded={isOpen}
                          aria-controls={`svc-${s.id}`}
                          className="mt-5 inline-flex items-center gap-3 text-[0.75rem] font-semibold uppercase tracking-[0.18em] text-gold"
                        >
                          {isOpen ? "Less information" : "More information"}
                          <span className={`relative h-3 w-3 transition-transform duration-500 ${isOpen ? "rotate-45" : ""}`}>
                            <span className="absolute left-0 top-1/2 h-px w-full bg-current" />
                            <span className="absolute left-1/2 top-0 h-full w-px bg-current" />
                          </span>
                        </button>
                      </div>
                    </div>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`svc-${s.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="grid grid-cols-12 gap-x-4 gap-y-8 pb-12">
                            {s.image ? (
                              <div className="relative col-span-12 aspect-[16/10] overflow-hidden rounded-[4px] md:col-span-5 md:col-start-2">
                                <Image src={s.image.src} alt={s.image.alt} fill sizes="(min-width:768px) 40vw, 100vw" className="object-cover" />
                                <span className="eyebrow absolute bottom-3 left-3 rounded-full bg-ink/75 px-3 py-1.5 text-bone/80">
                                  Project — {s.image.credit}
                                </span>
                              </div>
                            ) : (
                              <div className="blueprint-grid relative col-span-12 flex aspect-[16/10] items-end overflow-hidden rounded-[4px] p-6 md:col-span-5 md:col-start-2">
                                <p className="eyebrow text-teal">Builder segment · Club houses · Residential buildings</p>
                              </div>
                            )}
                            <div className="col-span-12 md:col-span-4 md:col-start-8">
                              <p className="text-base leading-relaxed text-bone/80">{s.detail}</p>
                              <ul className="mt-6 flex flex-wrap gap-2">
                                {s.scope.map((x) => (
                                  <li key={x} className="rounded-full border border-bone/20 px-3 py-1.5 text-xs text-bone/70">
                                    {x}
                                  </li>
                                ))}
                              </ul>
                              <a
                                href="#enquiry"
                                onClick={(e) => {
                                  e.preventDefault();
                                  scrollTo("#enquiry");
                                }}
                                className="mt-8 inline-flex items-center gap-2 border-b border-gold pb-1 text-sm text-gold"
                              >
                                Enquire about this service
                              </a>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
