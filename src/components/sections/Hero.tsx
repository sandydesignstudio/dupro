"use client";

import Image from "next/image";
import { useRef } from "react";
import { company } from "@/lib/content";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { useScrollTo } from "../SmoothScroll";
import FloorPlan from "../ui/FloorPlan";
import Magnetic from "../ui/Magnetic";

// Headline words fade from bone to warm sand across the line, like light falling off.
const LINE_1 = ["Modern,", "sophisticated"];
const LINE_2 = ["&", "corporate", "spaces"];
const TINTS = ["#f7f9fc", "#e9eff8", "#dbe5f2", "#cfdcee", "#c2d3ea"];

/*
  The drafting layer is rendered three times:
    1. a faint base drawing, always visible
    2. a lit copy, revealed only inside a soft circle around the cursor
    3. a "flow" copy with travelling dashes, also inside that circle
  The circle is a CSS mask driven by --mx / --my / --r on the section.
*/
const LIGHT_MASK =
  "radial-gradient(circle var(--r) at var(--mx) var(--my), #000 0%, rgba(0,0,0,0.85) 30%, rgba(0,0,0,0.35) 60%, transparent 100%)";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const scrollTo = useScrollTo();

  useGSAP(
    () => {
      const el = root.current!;
      const light = { x: window.innerWidth * 0.62, y: window.innerHeight * 0.42, r: 0 };
      const plan = el.querySelector<HTMLElement>(".hero-plan-wrap")!;
      const glow = el.querySelector<HTMLElement>(".hero-glow")!;
      const litLayers = el.querySelectorAll<SVGElement>(".hero-lit");
      let litVisible = true;
      // Cached geometry: the plan layer is inset -3% and parallaxed, so convert
      // pointer coordinates into its own space without reading layout every frame.
      let base = { x: 0, y: 0 };
      const measure = () => {
        base = { x: -0.03 * el.clientWidth, y: -0.03 * el.clientHeight };
      };
      measure();
      window.addEventListener("resize", measure);
      const apply = () => {
        const ox = base.x + (Number(gsap.getProperty(plan, "x")) || 0);
        const oy = base.y + (Number(gsap.getProperty(plan, "y")) || 0);
        // Only the two layers that use the values are restyled, not the whole hero.
        plan.style.setProperty("--mx", `${light.x - ox}px`);
        plan.style.setProperty("--my", `${light.y - oy}px`);
        plan.style.setProperty("--r", `${light.r}px`);
        glow.style.setProperty("--gx", `${light.x}px`);
        glow.style.setProperty("--gy", `${light.y}px`);
        glow.style.setProperty("--r", `${light.r}px`);
        // Skip painting the lit + flowing copies entirely while the light is off.
        const show = light.r > 0.5;
        if (show !== litVisible) {
          litVisible = show;
          litLayers.forEach((l) => (l.style.display = show ? "" : "none"));
          glow.style.display = show ? "" : "none";
        }
      };
      apply();

      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
        tl.from(".hero-curtain", { scaleY: 1, duration: 1.3, ease: "expo.inOut" }, 0)
          .fromTo(".hero-texture", { scale: 1.25 }, { scale: 1.08, duration: 3.4, ease: "power3.out" }, 0)
          .from(".hero-plan-base", { opacity: 0, duration: 2.2 }, 0.5)
          .from(".hero-mark", { y: 20, opacity: 0, duration: 1.4 }, 0.8)
          .from(".hero-script", { clipPath: "inset(0 100% 0 0)", duration: 1.8, ease: "power2.inOut" }, 1.0)
          .from(".hero-word", { yPercent: 110, opacity: 0, duration: 1.5, stagger: 0.08 }, 1.15)
          .from(".hero-sub", { y: 20, opacity: 0, duration: 1.2 }, 1.6)
          .from(".hero-cta", { y: 24, opacity: 0, duration: 1.2, stagger: 0.1 }, 1.75)
          ;

        // Light follows the pointer with a soft, weighted lag.
        const xTo = gsap.quickTo(light, "x", { duration: 0.9, ease: "power3.out", onUpdate: apply });
        const yTo = gsap.quickTo(light, "y", { duration: 0.9, ease: "power3.out", onUpdate: apply });
        const tx = gsap.quickTo(".hero-texture-wrap", "x", { duration: 2, ease: "power3.out" });
        const ty = gsap.quickTo(".hero-texture-wrap", "y", { duration: 2, ease: "power3.out" });
        const px = gsap.quickTo(".hero-plan-wrap", "x", { duration: 2.4, ease: "power3.out", onUpdate: apply });
        const py = gsap.quickTo(".hero-plan-wrap", "y", { duration: 2.4, ease: "power3.out", onUpdate: apply });

        const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
        let drift: gsap.core.Timeline | null = null;

        const onMove = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          xTo(e.clientX - r.left);
          yTo(e.clientY - r.top);
          if (!lit) grow();
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          tx(nx * -24);
          ty(ny * -16);
          px(nx * 12);
          py(ny * 8);
        };
        let lit = false;
        const grow = () => (lit = true) && gsap.to(light, { r: 320, duration: 0.7, ease: "power3.out", overwrite: "auto", onUpdate: apply });
        const shrink = () => !(lit = false) && gsap.to(light, { r: 0, duration: 0.9, ease: "power3.inOut", overwrite: "auto", onUpdate: apply });

        if (fine) {
          el.addEventListener("pointermove", onMove);
          el.addEventListener("pointerenter", grow);
          el.addEventListener("pointerleave", shrink);
        } else {
          // Touch devices: the plan lights up under the finger while it touches the hero.
          const onTouch = (e: PointerEvent) => {
            const r = el.getBoundingClientRect();
            light.x = e.clientX - r.left;
            light.y = e.clientY - r.top;
            apply();
            grow();
          };
          el.addEventListener("pointerdown", onTouch);
          el.addEventListener("pointermove", onTouch);
          el.addEventListener("pointerup", shrink);
          el.addEventListener("pointercancel", shrink);
          drift = { kill: () => {
            el.removeEventListener("pointerdown", onTouch);
            el.removeEventListener("pointermove", onTouch);
            el.removeEventListener("pointerup", shrink);
            el.removeEventListener("pointercancel", shrink);
          } } as unknown as gsap.core.Timeline;
        }

        // Scroll hand-off into the 3D sequence
        gsap
          .timeline({ scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true } })
          .to(".hero-content", { yPercent: -16, opacity: 0, ease: "none" }, 0)
          .to(".hero-texture-wrap", { yPercent: 10, ease: "none" }, 0)
          .to(".hero-darken", { opacity: 1, ease: "none" }, 0);

        return () => {
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerenter", grow);
          el.removeEventListener("pointerleave", shrink);
          drift?.kill();
        };
      });

      // Reduced motion: the plan still lights up under the cursor, without easing.
      mm.add("(prefers-reduced-motion: reduce)", () => {
        const on = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          light.x = e.clientX - r.left;
          light.y = e.clientY - r.top;
          light.r = 300;
          apply();
        };
        const off = () => {
          light.r = 0;
          apply();
        };
        el.addEventListener("pointermove", on);
        el.addEventListener("pointerleave", off);
        return () => {
          el.removeEventListener("pointermove", on);
          el.removeEventListener("pointerleave", off);
        };
      });

      return () => {
        mm.revert();
        window.removeEventListener("resize", measure);
      };
    },
    { scope: root },
  );

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollTo(href);
  };

  return (
    <section
      ref={root}
      id="top"
      aria-label="Introduction"
      className="grain relative h-[100svh] min-h-[640px] overflow-hidden bg-[#13243d]"
     
    >
      {/* Denim ground: indigo gradient with a diagonal twill weave */}
      <div className="hero-texture-wrap absolute -inset-[5%]">
        <div className="hero-texture absolute inset-0 bg-[linear-gradient(135deg,#3b5f8f_0%,#2a4a75_38%,#1a3155_70%,#0f1f38_100%)]">
          <div className="denim-twill absolute inset-0" />
          <div className="denim-slub absolute inset-0" />
        </div>
      </div>
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,rgba(120,160,210,0.18)_0%,rgba(40,70,110,0)_45%,rgba(6,14,28,0.55)_100%)]" />
      {/* soft cast shadows (gradients, not blur filters, to keep painting cheap) */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_15%_35%,rgba(0,0,0,0.28),transparent_70%),radial-gradient(ellipse_55%_45%_at_88%_95%,rgba(0,0,0,0.32),transparent_70%)]" />

      {/* Drafting layers */}
      <div className="hero-plan-wrap pointer-events-none absolute -inset-[3%]" aria-hidden="true" style={{ ["--mx" as string]: "50%", ["--my" as string]: "50%", ["--r" as string]: "0px" }}>
        <svg
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          className="hero-plan-base absolute inset-0 h-full w-full"
          fill="none"
          stroke="#c9dcf5"
          strokeWidth="1"
          opacity="0.035"
        >
          <FloorPlan withText={false} />
        </svg>

        {/* Lit copy, visible only in the pool of light */}
        <svg
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          className="hero-lit absolute inset-0 h-full w-full"
          fill="none"
          stroke="#dbe9ff"
          strokeWidth="1.15"
          style={{ maskImage: LIGHT_MASK, WebkitMaskImage: LIGHT_MASK }}
        >
          <FloorPlan />
        </svg>

        {/* Light flowing along the lines */}
        <svg
          viewBox="0 0 1600 1000"
          preserveAspectRatio="xMidYMid slice"
          className="hero-lit hero-flow absolute inset-0 h-full w-full"
          fill="none"
          stroke="#ffffff"
          strokeWidth="1.8"
          strokeLinecap="round"
          style={{ maskImage: LIGHT_MASK, WebkitMaskImage: LIGHT_MASK }}
        >
          <FloorPlan withText={false} />
        </svg>
      </div>

      {/* Ambient glow riding with the cursor */}
      <div
        className="hero-glow pointer-events-none absolute inset-0 mix-blend-soft-light"
        style={{ background: "radial-gradient(circle calc(var(--r) * 1.6) at var(--gx) var(--gy), rgba(170,205,255,0.5), transparent 70%)" }}
      />

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_50%,transparent_35%,rgba(5,12,26,0.6)_100%)]" />
      <div className="hero-darken pointer-events-none absolute inset-0 bg-ink opacity-0" />
      <div className="hero-curtain pointer-events-none absolute inset-0 z-20 origin-top scale-y-0 bg-ink" />

      {/* Content */}
      <div className="hero-content relative z-10 mx-auto flex [text-shadow:0_2px_28px_rgba(6,14,30,0.75)] h-full max-w-[1500px] flex-col items-center justify-center px-5 pt-20 text-center md:px-10">
        <div className="hero-mark relative h-16 w-11 md:h-[76px] md:w-[46px]">
          <span className="absolute -inset-x-4 -inset-y-3 rounded-[999px] border border-[#d6e4f7]/35" />
          <Image src="/images/logo-mark.png" alt="" fill sizes="48px" className="object-contain brightness-[1.6] contrast-75 saturate-0" />
        </div>

        <p className="hero-script mt-8 font-[family-name:var(--font-script)] text-[clamp(1.7rem,3.2vw,2.9rem)] leading-none text-[#dbe6f5]/85">
          We craft spaces that are
        </p>

        <h1
          className="mt-6 font-[family-name:var(--font-serif)] text-[clamp(2.3rem,min(6.1vw,11.5vh),8rem)] font-medium uppercase leading-[0.98] tracking-[-0.01em]"
          aria-label="We craft spaces that are modern, sophisticated & corporate"
        >
          {[LINE_1, LINE_2].map((line, li) => (
            <span key={li} className="block" aria-hidden="true">
              {line.map((w, wi) => {
                const tint = TINTS[Math.min(TINTS.length - 1, li * 2 + wi)];
                return (
                  <span key={w} className="line-mask">
                    <span className="hero-word" style={{ color: tint }}>
                      {w}
                    </span>
                    {wi < line.length - 1 ? " " : null}
                  </span>
                );
              })}
            </span>
          ))}
        </h1>

        <p className="hero-sub mt-8 max-w-[34rem] text-base leading-relaxed text-[#eef3fa]/85 md:text-xl">{company.positioning}</p>

        <div className="mt-10 flex flex-col items-center gap-5 sm:flex-row">
          <Magnetic className="hero-cta">
            <a
              href="#enquiry"
              onClick={go("#enquiry")}
              data-cursor="Let's talk"
              className="group relative inline-flex rounded-[12px] border border-[#eef3fa]/40 p-1.5"
            >
              <span className="relative overflow-hidden rounded-[8px] bg-[#fbf6ef] px-7 py-3.5 font-[family-name:var(--font-serif)] text-lg font-medium uppercase tracking-[0.04em] text-[#13243d]">
                <span className="relative z-10">Discuss your project</span>
                <span className="absolute inset-0 origin-bottom scale-y-0 bg-gold transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-y-100" />
              </span>
            </a>
          </Magnetic>
          <a
            href="#projects"
            onClick={go("#projects")}
            className="hero-cta group inline-flex items-center gap-2 font-[family-name:var(--font-serif)] text-lg uppercase tracking-[0.06em] text-[#eef3fa]/85 transition-colors hover:text-gold"
          >
            Explore our work
            <Arrow className="transition-transform duration-500 group-hover:translate-x-1" />
          </a>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 hidden items-center justify-between px-10 text-[#dbe6f5]/45 md:flex">
        <span className="eyebrow">R.A. Puram, Chennai — 13.03° N · 80.25° E</span>
        <span className="eyebrow">Move to light the plan</span>
      </div>

      <style>{`
        .denim-twill { opacity: .55; mix-blend-mode: overlay; background-image:
          repeating-linear-gradient(45deg, rgba(255,255,255,.10) 0 1px, transparent 1px 4px),
          repeating-linear-gradient(-45deg, rgba(0,0,0,.18) 0 1px, transparent 1px 6px); }
        .denim-slub { opacity: .35; mix-blend-mode: soft-light; background-image:
          repeating-linear-gradient(90deg, rgba(255,255,255,.08) 0 2px, transparent 2px 9px, rgba(0,0,0,.12) 9px 10px, transparent 10px 23px),
          radial-gradient(ellipse at 30% 20%, rgba(160,195,240,.35), transparent 55%); }
        .plan-text { fill: #dbe9ff; opacity: 0.7; stroke: none; font: 500 11px var(--font-mono); letter-spacing: 0.18em; }
        .hero-flow * { stroke-dasharray: 2 26; animation: plan-flow 3.2s linear infinite; }
        .hero-flow [stroke-dasharray] { stroke-dasharray: 2 26; }
        @keyframes plan-flow { to { stroke-dashoffset: -56; } }
        @media (prefers-reduced-motion: reduce) { .hero-flow * { animation: none; } }
      `}</style>
    </section>
  );
}

export function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={`h-3.5 w-3.5 ${className}`} fill="none" aria-hidden="true">
      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
    </svg>
  );
}
