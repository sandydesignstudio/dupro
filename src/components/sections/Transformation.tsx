"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

const BuildingScene = dynamic(() => import("../three/BuildingScene"), { ssr: false });

const STAGES = [
  { at: 0.0, title: "Blueprint", body: "Site inspection, structural grid and plan — the project exists first as lines." },
  { at: 0.15, title: "Structure", body: "Columns, beams and slabs. Civil, mechanical and electrical engineers resolve the frame." },
  { at: 0.38, title: "Materiality", body: "Glass, stone and steel close the envelope — quality checked at every stage." },
  { at: 0.58, title: "Completion", body: "Interiors light up. One contractor, one point of ownership, delivered on time." },
  { at: 0.82, title: "Interior", body: "Step inside — where Dupro does its most important work." },
];

export default function Transformation() {
  const root = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [stage, setStage] = useState(0);
  const [active, setActive] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Only render WebGL while the section is near the viewport, and only load
  // the three.js bundle once it's needed (or when the browser is idle).
  const [load3d, setLoad3d] = useState(false);
  useEffect(() => {
    if (!root.current || reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setActive(e.isIntersecting);
        if (e.isIntersecting) setLoad3d(true);
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(root.current);
    // Warm the chunk after the page has settled so the first scroll is instant.
    const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
    const warm = () => import("../three/BuildingScene");
    let t: number | undefined;
    const onLoad = () => (ric ? ric(warm, { timeout: 4000 }) : (t = window.setTimeout(warm, 2500)));
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      io.disconnect();
      window.removeEventListener("load", onLoad);
      if (t) clearTimeout(t);
    };
  }, [reduced]);

  useGSAP(
    () => {
      if (reduced) return;
      const st = ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          progress.current = self.progress;
          let idx = 0;
          STAGES.forEach((s, i) => self.progress >= s.at && (idx = i));
          setStage((prev) => (prev === idx ? prev : idx));
          gsap.set(".tf-bar", { scaleY: self.progress });
        },
      });

      // Final hand-off: the interior photograph that opens the next section fades in.
      gsap.fromTo(
        ".tf-handoff",
        { opacity: 0, scale: 1.12 },
        {
          opacity: 1,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "88% bottom", end: "bottom bottom", scrub: true },
        },
      );
      gsap.fromTo(
        ".tf-intro",
        { opacity: 1 },
        { opacity: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "8% top", scrub: true } },
      );
      return () => st.kill();
    },
    { scope: root, dependencies: [reduced] },
  );

  if (reduced) {
    return (
      <section id="transformation" aria-label="From blueprint to building" className="blueprint-grid relative px-5 py-24 md:px-10">
        <div className="mx-auto max-w-[1600px]">
          <p className="eyebrow mb-6 text-gold">From blueprint to building</p>
          <ol className="grid gap-8 md:grid-cols-5">
            {STAGES.map((s, i) => (
              <li key={s.title} className="border-t border-teal/30 pt-5">
                <span className="eyebrow text-teal">0{i + 1}</span>
                <h3 className="font-display mt-3 text-2xl font-light text-bone">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-bone/65">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  return (
    <section ref={root} id="transformation" aria-label="From blueprint to building" className="relative h-[620vh] bg-blueprint">
      <div className="blueprint-grid sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="absolute inset-0">
          {load3d && <BuildingScene progress={progress} active={active} />}
        </div>

        {/* readability veil for captions */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-full bg-gradient-to-r from-ink/70 via-ink/10 to-transparent md:w-1/2" />

        {/* Intro line */}
        <div className="tf-intro pointer-events-none absolute inset-x-0 top-[16vh] px-5 text-center md:px-10">
          <p className="eyebrow text-teal">Section 02 — Assembly</p>
          <h2 className="font-display mx-auto mt-4 max-w-[18ch] text-[clamp(2rem,4.6vw,4.6rem)] font-light leading-[1.02] tracking-[-0.03em] text-bone">
            Every space begins as a single line.
          </h2>
        </div>

        {/* Stage captions */}
        <div className="absolute bottom-10 left-5 right-5 md:bottom-auto md:left-10 md:right-auto md:top-1/2 md:w-[min(30rem,38vw)] md:-translate-y-1/2">
          <div className="flex gap-6">
            <div className="relative hidden w-px bg-bone/15 md:block">
              <div className="tf-bar absolute inset-x-0 top-0 h-full origin-top scale-y-0 bg-gold" />
            </div>
            <div className="flex-1">
              <ol className="mb-6 flex gap-2" aria-hidden="true">
                {STAGES.map((s, i) => (
                  <li key={s.title} className={`h-[3px] flex-1 rounded-full transition-colors duration-700 ${i <= stage ? "bg-gold" : "bg-bone/15"}`} />
                ))}
              </ol>
              <div className="relative min-h-[9.5rem] md:min-h-[11rem]" aria-live="polite">
                {STAGES.map((s, i) => (
                  <div
                    key={s.title}
                    className={`absolute inset-0 transition-all duration-[900ms] ease-[var(--ease-out-expo)] ${
                      i === stage ? "translate-y-0 opacity-100" : i < stage ? "-translate-y-6 opacity-0" : "translate-y-6 opacity-0"
                    }`}
                    aria-hidden={i !== stage}
                  >
                    <p className="eyebrow text-gold">
                      0{i + 1} / 0{STAGES.length}
                    </p>
                    <h3 className="font-display mt-3 text-[clamp(2.2rem,4vw,4rem)] font-light leading-none tracking-[-0.03em] text-bone">{s.title}</h3>
                    <p className="mt-4 max-w-sm text-sm leading-relaxed text-bone/70 md:text-base">{s.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Technical readout */}
        <div className="pointer-events-none absolute right-5 top-24 hidden text-right text-bone/50 md:right-10 md:block">
          <p className="eyebrow">Grid 1.6 m · F-F 3.6 m</p>
          <p className="eyebrow mt-1">Tower 10 levels · Wing 5 levels</p>
          <p className="eyebrow mt-1 text-teal">Illustrative model</p>
        </div>

        <div className="tf-handoff pointer-events-none absolute inset-0 opacity-0">
          <Image src="/images/slide-1.jpg" alt="" fill sizes="100vw" className="object-cover" />
          <div className="absolute inset-0 bg-ink/25" />
        </div>
      </div>
    </section>
  );
}
