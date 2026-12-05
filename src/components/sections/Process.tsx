"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { process } from "@/lib/content";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/gsap";

/**
 * Sticky storytelling: the left panel is a drafting sheet whose layers draw in
 * step by step (concept sketch → plan grid → structure → slabs → finished
 * elevation) with the matching project photograph revealed behind a mask.
 */
export default function Process() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

  useGSAP(
    () => {
      const steps = gsap.utils.toArray<HTMLElement>(".pr-step");
      steps.forEach((step, i) => {
        ScrollTrigger.create({
          trigger: step,
          start: "top 60%",
          end: "bottom 60%",
          onToggle: (self) => self.isActive && setActive(i),
        });
      });

      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.to(".pr-progress", {
          scaleY: 1,
          ease: "none",
          scrollTrigger: { trigger: ".pr-steps", start: "top 60%", end: "bottom 60%", scrub: true },
        });
        steps.forEach((step) => {
          gsap.from(step.querySelectorAll(".pr-fade"), {
            y: 40,
            opacity: 0,
            duration: 1.1,
            stagger: 0.08,
            scrollTrigger: { trigger: step, start: "top 75%" },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="process" aria-labelledby="process-title" className="blueprint-grid relative text-bone">
      <div className="mx-auto max-w-[1600px] px-5 pt-28 md:px-10 md:pt-36">
        <div className="grid gap-8 md:grid-cols-12">
          <p className="eyebrow text-teal md:col-span-3">Section 07 — Process</p>
          <h2 id="process-title" className="font-display text-[clamp(2.4rem,5vw,5.4rem)] font-light leading-[1] tracking-[-0.035em] md:col-span-8 md:col-start-5">
            From first sketch to handing back the keys.
          </h2>
        </div>
        <ol className="mt-12 flex flex-wrap gap-x-3 gap-y-2 text-sm text-bone/50 md:ml-[33.33%]" aria-label="Process overview">
          {process.map((p, i) => (
            <li key={p.step} className={`flex items-center gap-3 transition-colors duration-500 ${i <= active ? "text-gold" : ""}`}>
              {p.step}
              {i < process.length - 1 && <span aria-hidden="true">→</span>}
            </li>
          ))}
        </ol>
      </div>

      <div className="mx-auto grid max-w-[1600px] gap-10 px-5 pb-28 pt-16 md:grid-cols-12 md:px-10 md:pb-40">
        {/* Sticky drafting sheet */}
        <div className="sticky top-14 z-10 self-start md:top-0 md:col-span-6">
          <div className="flex h-[46vh] items-center bg-blueprint py-4 md:h-[100svh] md:bg-transparent md:py-0">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[4px] border border-teal/25 bg-blueprint/80">
              {process.map((p, i) => (
                <div
                  key={p.image.src}
                  className="absolute inset-0 transition-[clip-path,opacity] duration-[1100ms] ease-[var(--ease-out-expo)]"
                  style={{
                    clipPath: i <= active ? "inset(0% 0% 0% 0%)" : "inset(100% 0% 0% 0%)",
                    opacity: i === active ? 0.42 : i < active ? 0.42 : 0,
                  }}
                >
                  <Image src={p.image.src} alt={p.image.alt} fill sizes="(min-width:768px) 45vw, 100vw" className="object-cover" />
                </div>
              ))}
              <div className="absolute inset-0 bg-gradient-to-t from-blueprint via-blueprint/40 to-blueprint/10" />
              <Drawing step={active} />
              <div className="absolute left-4 top-4 flex items-center gap-3">
                <span className="eyebrow rounded-full border border-teal/40 bg-blueprint/70 px-3 py-1.5 text-teal backdrop-blur">
                  Sheet 0{active + 1} — {process[active].step}
                </span>
              </div>
              <div className="absolute bottom-4 right-4 text-right">
                <p className="eyebrow text-bone/40">Dupro Consultants</p>
                <p className="eyebrow text-bone/40">Scale 1:100</p>
              </div>
            </div>
          </div>
        </div>

        {/* Steps */}
        <div className="pr-steps relative md:col-span-5 md:col-start-8">
          <div className="absolute bottom-0 left-0 top-0 w-px bg-bone/10">
            <div className="pr-progress h-full w-full origin-top scale-y-0 bg-gold" />
          </div>
          {process.map((p, i) => (
            <article key={p.step} className="pr-step relative flex min-h-[60vh] flex-col justify-center pl-10 md:min-h-[85vh] md:pl-14">
              <span
                className={`absolute left-0 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-colors duration-500 ${
                  i <= active ? "border-gold bg-gold" : "border-bone/30 bg-blueprint"
                }`}
                aria-hidden="true"
              />
              <p className="pr-fade eyebrow text-teal">Step 0{i + 1}</p>
              <h3 className="pr-fade font-display mt-4 text-[clamp(2.4rem,4.4vw,4.6rem)] font-light leading-none tracking-[-0.035em]">{p.step}</h3>
              <p className="pr-fade mt-6 max-w-md text-base leading-relaxed text-bone/70 md:text-lg">{p.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Line drawing whose layers draw in with stroke-dashoffset as steps advance. */
function Drawing({ step }: { step: number }) {
  const layer = (n: number) => ({
    strokeDasharray: 1,
    strokeDashoffset: step >= n ? 0 : 1,
    transition: "stroke-dashoffset 1.6s cubic-bezier(0.16,1,0.3,1)",
  });
  const common = { pathLength: 1, fill: "none" };

  const floors = [0, 1, 2, 3, 4, 5];
  return (
    <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" aria-hidden="true">
      {/* 0 · concept: loose massing sketch */}
      <g stroke="#d8ad4f" strokeWidth="1.2" opacity={step === 0 ? 1 : 0.35} style={{ transition: "opacity 1s" }}>
        <path {...common} style={layer(0)} d="M90 250 C 95 160, 105 110, 118 70 L 210 62 C 214 120, 216 180, 220 250" />
        <path {...common} style={layer(0)} d="M220 250 L 222 150 L 312 156 L 316 250" />
        <path {...common} style={layer(0)} d="M60 252 C 160 248, 260 254, 345 250" />
        <circle {...common} style={layer(0)} cx="300" cy="80" r="16" />
      </g>
      {/* 1 · planning: column grid with bubbles */}
      <g stroke="#60a4a1" strokeWidth="0.8">
        {[110, 145, 180, 215, 250, 285, 310].map((x, i) => (
          <g key={x}>
            <path {...common} style={layer(1)} d={`M${x} 40 V 262`} />
            <circle {...common} style={layer(1)} cx={x} cy={30 - (i % 2) * 0} r="7" />
          </g>
        ))}
        <path {...common} style={layer(1)} d="M80 255 H 340 M80 262 H 340" />
      </g>
      {/* 2 · engineering: columns + beams */}
      <g stroke="#f3eee7" strokeWidth="1.1">
        {[110, 145, 180, 215].map((x) => (
          <path key={x} {...common} style={layer(2)} d={`M${x} 250 V 70`} />
        ))}
        {[250, 285, 310].map((x) => (
          <path key={x} {...common} style={layer(2)} d={`M${x} 250 V 160`} />
        ))}
        {floors.map((f) => (
          <path key={f} {...common} style={layer(2)} d={`M104 ${250 - f * 30} H 221`} />
        ))}
        {[0, 1, 2].map((f) => (
          <path key={`w${f}`} {...common} style={layer(2)} d={`M221 ${250 - f * 30} H 316`} />
        ))}
        <path {...common} style={layer(2)} d="M96 262 L 104 250 M 112 262 L 120 250 M 128 262 L 136 250" />
      </g>
      {/* 3 · construction: slabs as solid bands */}
      <g stroke="#d8ad4f" strokeWidth="3">
        {floors.map((f) => (
          <path key={f} {...common} style={layer(3)} d={`M100 ${250 - f * 30} H 225`} />
        ))}
        {[0, 1, 2, 3].map((f) => (
          <path key={`s${f}`} {...common} style={layer(3)} d={`M221 ${250 - f * 30} H 320`} />
        ))}
      </g>
      {/* 4 · completion: glazing + entrance */}
      <g stroke="#f3eee7" strokeWidth="0.6" opacity="0.9">
        {floors.slice(0, 6).map((f) =>
          [118, 132, 152, 166, 188, 202].map((x) => <path key={`${f}-${x}`} {...common} style={layer(4)} d={`M${x} ${246 - f * 30} V ${224 - f * 30}`} />),
        )}
        {[0, 1, 2].map((f) =>
          [234, 254, 274, 294].map((x) => <path key={`b${f}-${x}`} {...common} style={layer(4)} d={`M${x} ${246 - f * 30} V ${224 - f * 30}`} />),
        )}
        <path {...common} style={layer(4)} d="M150 250 V 232 H 176 V 250" stroke="#d8ad4f" strokeWidth="1.4" />
        <path {...common} style={layer(4)} d="M60 270 H 345" />
      </g>
    </svg>
  );
}
