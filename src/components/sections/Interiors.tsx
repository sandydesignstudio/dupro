"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import SplitText from "../ui/SplitText";

type Scene = {
  side: "left" | "right";
  title: string;
  body: string;
  img: string;
  alt: string;
  detail: string;
  detailAlt: string;
  client: string;
  bg: string;
  fg: string;
};

const SCENES: Scene[] = [
  {
    side: "left",
    title: "Warmth, by material.",
    body: "Timber fins, honed stone and indirect light. Selecting the right interior items is part of the design — not an afterthought.",
    img: "/images/projects/dw1.jpg",
    alt: "Reception with vertical timber fins and a warm-lit desk",
    detail: "/images/projects/siemens2.jpg",
    detailAlt: "Lounge corridor with layered ceiling coffers",
    client: "DreamWorks · Siemens",
    bg: "#1c1714",
    fg: "#f3eee7",
  },
  {
    side: "right",
    title: "Light as structure.",
    body: "A hexagonal ceiling reflected in a glossy floor — geometry that guides people through the space before signage does.",
    img: "/images/projects/kpmg1.jpg",
    alt: "Reception with a hexagonal light ceiling mirrored in the floor",
    detail: "/images/projects/kpmg2.jpg",
    detailAlt: "Waiting lounge with marble floor and indirect ceiling light",
    client: "KPMG",
    bg: "#2b2320",
    fg: "#f3eee7",
  },
  {
    side: "left",
    title: "Glass, open and quiet.",
    body: "Full-height glazing, acoustic pods and calm boardrooms — workplaces engineered for focus as much as for collaboration.",
    img: "/images/projects/trimble15.jpg",
    alt: "Curved glass meeting pod with frosted manifestation",
    detail: "/images/projects/trimble17.jpg",
    detailAlt: "Boardroom with a sculpted light cove and long white table",
    client: "Trimble",
    bg: "#e6ddd1",
    fg: "#1c1714",
  },
  {
    side: "right",
    title: "Hospitality, in detail.",
    body: "Brass pendants, teal upholstery and garden light. The same turnkey discipline, applied to places people come to unwind.",
    img: "/images/projects/sterling1.jpg",
    alt: "Resort café with brass pendant lights and teal chairs",
    detail: "/images/projects/siemens5.jpg",
    detailAlt: "Dining area with recessed ceiling and timber floor",
    client: "Sterling Resorts · Siemens",
    bg: "#f3eee7",
    fg: "#1c1714",
  },
];

export default function Interiors() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Opening: the full-bleed interior pulls back into a framed composition.
        gsap
          .timeline({
            scrollTrigger: { trigger: ".int-open", start: "top top", end: "bottom bottom", scrub: true },
          })
          .fromTo(".int-open-frame", { clipPath: "inset(0% 0% 0% 0% round 0px)" }, { clipPath: "inset(14% 9% 14% 9% round 28px)", ease: "none" }, 0)
          .fromTo(".int-open-img", { scale: 1 }, { scale: 1.18, ease: "none" }, 0)
          .from(".int-open-copy .split-word", { yPercent: 110, stagger: 0.04, ease: "none" }, 0.15)
          .from(".int-open-meta", { opacity: 0, ease: "none" }, 0.4);

        gsap.utils.toArray<HTMLElement>(".int-scene").forEach((scene) => {
          const fromLeft = scene.dataset.side === "left";
          const frame = scene.querySelector(".int-frame");
          const img = scene.querySelector(".int-img");
          const detail = scene.querySelector(".int-detail");

          // Background colour shifts with each scene
          gsap.to(root.current, {
            backgroundColor: scene.dataset.bg,
            color: scene.dataset.fg,
            ease: "none",
            scrollTrigger: { trigger: scene, start: "top 75%", end: "top 25%", scrub: true },
          });

          gsap
            .timeline({ scrollTrigger: { trigger: scene, start: "top 90%", end: "center 55%", scrub: 1 } })
            .fromTo(
              frame,
              { xPercent: fromLeft ? -22 : 22, clipPath: fromLeft ? "inset(0% 100% 0% 0%)" : "inset(0% 0% 0% 100%)" },
              { xPercent: 0, clipPath: "inset(0% 0% 0% 0%)", ease: "power2.out" },
              0,
            )
            .fromTo(img, { scale: 1.4 }, { scale: 1, ease: "power2.out" }, 0);

          // Layered detail image drifts against the main image
          gsap.fromTo(
            detail,
            { yPercent: 40, xPercent: fromLeft ? 18 : -18 },
            { yPercent: -30, xPercent: 0, ease: "none", scrollTrigger: { trigger: scene, start: "top bottom", end: "bottom top", scrub: true } },
          );

          gsap.from(scene.querySelectorAll(".int-copy .split-word"), {
            yPercent: 110,
            duration: 1.3,
            stagger: 0.05,
            scrollTrigger: { trigger: scene, start: "top 55%" },
          });
          gsap.from(scene.querySelectorAll(".int-fade"), {
            y: 30,
            opacity: 0,
            duration: 1.2,
            stagger: 0.1,
            scrollTrigger: { trigger: scene, start: "top 50%" },
          });
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="interiors" aria-label="Interior experience" className="relative bg-char text-bone">
      {/* Opening — continues the image the 3D sequence handed off */}
      <div className="int-open relative h-[220vh]">
        <div className="sticky top-0 h-[100svh] overflow-hidden">
          <div className="int-open-frame absolute inset-0 overflow-hidden">
            <Image
              src="/images/slide-1.jpg"
              alt="Circular glass meeting pod set in timber decking beside a living green wall"
              fill
              sizes="100vw"
              className="int-open-img object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-ink/20" />
          </div>
          <div className="int-open-copy absolute inset-x-0 bottom-[8vh] px-5 md:bottom-[17vh] md:px-[11%]">
            <p className="int-open-meta eyebrow mb-5 text-gold">Section 03 — Interiors</p>
            <SplitText
              as="h2"
              text="Spaces, crafted from the inside out."
              className="font-display max-w-[16ch] text-[clamp(2.4rem,6vw,6.6rem)] font-light leading-[0.98] tracking-[-0.035em] text-bone"
            />
          </div>
        </div>
      </div>

      {SCENES.map((s, i) => (
        <article
          key={s.title}
          className="int-scene relative mx-auto grid min-h-[92vh] max-w-[1600px] grid-cols-12 items-center gap-y-10 px-5 py-20 md:px-10"
          data-side={s.side}
          data-bg={s.bg}
          data-fg={s.fg}
        >
          <div className={`relative col-span-12 md:col-span-7 ${s.side === "left" ? "md:col-start-1" : "md:col-start-6 md:row-start-1"}`}>
            <div className="int-frame relative aspect-[4/3] overflow-hidden rounded-[4px] md:aspect-[16/11]">
              <Image src={s.img} alt={s.alt} fill sizes="(min-width: 768px) 58vw, 100vw" className="int-img object-cover" />
            </div>
            <div
              className={`int-detail absolute -bottom-12 hidden aspect-[3/4] w-[34%] overflow-hidden rounded-[4px] shadow-2xl shadow-ink/40 md:block ${
                s.side === "left" ? "-right-[14%]" : "-left-[14%]"
              }`}
            >
              <Image src={s.detail} alt={s.detailAlt} fill sizes="22vw" className="object-cover" />
            </div>
          </div>

          <div
            className={`int-copy col-span-12 md:col-span-4 ${
              s.side === "left" ? "md:col-start-9" : "md:col-start-1 md:row-start-1"
            }`}
          >
            <p className="int-fade eyebrow opacity-60">
              0{i + 1} / 0{SCENES.length} — {s.client}
            </p>
            <SplitText as="h3" text={s.title} className="font-display mt-5 text-[clamp(2rem,3.6vw,3.6rem)] font-light leading-[1.02] tracking-[-0.03em]" />
            <p className="int-fade mt-6 max-w-sm text-base leading-relaxed opacity-75">{s.body}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
