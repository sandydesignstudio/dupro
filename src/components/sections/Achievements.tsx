"use client";

import Image from "next/image";
import { useRef } from "react";
import { stats } from "@/lib/content";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";

export default function Achievements() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.utils.toArray<HTMLElement>(".ac-num").forEach((el) => {
          const target = Number(el.dataset.value);
          const obj = { v: 0 };
          gsap.to(obj, {
            v: target,
            duration: 2.4,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 85%" },
            onUpdate: () => {
              el.textContent = Math.round(obj.v).toLocaleString("en-IN");
            },
          });
        });
        gsap.from(".ac-item", { y: 60, opacity: 0, duration: 1.3, stagger: 0.12, scrollTrigger: { trigger: ".ac-grid", start: "top 80%" } });
        gsap.fromTo(".ac-bg", { yPercent: -12, scale: 1.15 }, { yPercent: 12, scale: 1.05, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="achievements" aria-labelledby="ach-title" className="relative overflow-hidden bg-bone py-28 text-char md:py-40">
      <div className="ac-bg pointer-events-none absolute inset-0 opacity-[0.12] grayscale">
        <Image src="/images/projects/trimble59.jpg" alt="" fill sizes="100vw" className="object-cover" />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-bone via-bone/60 to-bone" />

      <div className="relative mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="grid gap-8 md:grid-cols-12">
          <p className="eyebrow text-earth md:col-span-3">Section 08 — Track record</p>
          <h2 id="ach-title" className="font-display text-[clamp(2.4rem,5vw,5.4rem)] font-light leading-[1] tracking-[-0.035em] md:col-span-8 md:col-start-5">
            Our client base, with repeat orders, speaks for our capability.
          </h2>
        </div>

        <dl className="ac-grid mt-20 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="ac-item border-t border-char/20 py-10">
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <span className="font-display flex items-baseline text-[clamp(4rem,8vw,8.5rem)] font-extralight leading-none tracking-[-0.05em]">
                  <span className="ac-num tabular-nums" data-value={s.value}>
                    {s.value.toLocaleString("en-IN")}
                  </span>
                  <span className="text-[0.4em] text-gold-deep">{s.suffix}</span>
                </span>
                <span aria-hidden="true" className="mt-5 block max-w-[16rem] text-base leading-snug text-char/75">{s.label}</span>
                {s.note && <span className="eyebrow mt-3 block text-earth/80">{s.note}</span>}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
