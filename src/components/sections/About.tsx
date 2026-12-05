"use client";

import Image from "next/image";
import { useRef } from "react";
import { clientLogos, company, intro, testimonial } from "@/lib/content";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import SplitText from "../ui/SplitText";

export default function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        // Oversized roles slide in opposite directions (L→R / R→L parallax)
        gsap.utils.toArray<HTMLElement>(".ab-role").forEach((el, i) => {
          gsap.fromTo(
            el,
            { xPercent: i % 2 === 0 ? -14 : 14 },
            { xPercent: i % 2 === 0 ? 6 : -6, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });

        gsap.utils.toArray<HTMLElement>("[data-speed]").forEach((el) => {
          const speed = parseFloat(el.dataset.speed || "0");
          gsap.fromTo(
            el,
            { yPercent: speed * 40 },
            { yPercent: -speed * 40, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true } },
          );
        });

        gsap.utils.toArray<HTMLElement>(".ab-mask").forEach((el) => {
          gsap.fromTo(
            el,
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: el, start: "top 80%" } },
          );
        });

        gsap.utils.toArray<HTMLElement>(".ab-reveal").forEach((el) => {
          gsap.from(el.querySelectorAll(".split-word"), {
            yPercent: 110,
            duration: 1.3,
            stagger: 0.03,
            scrollTrigger: { trigger: el, start: "top 80%" },
          });
        });

        gsap.utils.toArray<HTMLElement>(".ab-fade").forEach((el) => {
          gsap.from(el, { y: 40, opacity: 0, duration: 1.3, scrollTrigger: { trigger: el, start: "top 85%" } });
        });

        gsap.from(".ab-pillar", {
          y: 50,
          opacity: 0,
          duration: 1.2,
          stagger: 0.12,
          scrollTrigger: { trigger: ".ab-pillars", start: "top 75%" },
        });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="arch-grid-dark relative overflow-hidden bg-bone pb-28 pt-24 text-char md:pt-36">
      <div className="mx-auto max-w-[1600px] px-5 md:px-10">
        <div className="flex items-baseline justify-between border-b border-char/15 pb-5">
          <p className="eyebrow text-earth">Section 04 — The studio</p>
          <p className="eyebrow hidden text-earth md:block">{company.legalName}</p>
        </div>
        <h2 id="about-title" className="sr-only">
          About Dupro Consultants
        </h2>
      </div>

      {/* Oversized roles */}
      <div className="mt-10 select-none md:mt-16" aria-label={intro.roles.join(", ")}>
        {intro.roles.map((r, i) => (
          <p
            key={r}
            aria-hidden="true"
            className={`ab-role font-display whitespace-nowrap text-[clamp(3.2rem,11vw,12.5rem)] font-extralight leading-[0.95] tracking-[-0.045em] ${
              i % 2 === 0 ? "pl-[4vw]" : "pl-[22vw]"
            } ${i === 3 ? "text-gold-deep" : ""}`}
          >
            {r}
            {i < 3 ? <span className="text-gold">.</span> : <span>.</span>}
          </p>
        ))}
      </div>

      {/* Editorial intro with layered imagery */}
      <div className="mx-auto mt-24 grid max-w-[1600px] grid-cols-12 gap-x-6 gap-y-16 px-5 md:mt-36 md:px-10">
        <div className="col-span-12 md:col-span-5 md:pt-24">
          <SplitText
            as="p"
            text={intro.lead}
            className="ab-reveal font-display text-[clamp(1.35rem,2.1vw,2rem)] font-light leading-[1.35] tracking-[-0.01em]"
          />
          <p className="ab-fade mt-8 max-w-md text-base leading-relaxed text-char/70">{intro.goals}</p>
          <p className="ab-fade mt-6 max-w-md text-base leading-relaxed text-char/70">
            <strong className="font-semibold text-char">Core competency — </strong>
            {intro.competency}
          </p>
        </div>

        <div className="relative col-span-12 h-[110vw] md:col-span-6 md:col-start-7 md:h-[78vh]">
          <div data-speed="0.25" className="absolute right-0 top-0 h-[68%] w-[82%]">
            <div className="ab-mask relative h-full w-full overflow-hidden rounded-[4px]">
              <Image src="/images/projects/trimble43.jpg" alt="Circular glass meeting pod at the heart of an open office" fill sizes="(min-width:768px) 40vw, 82vw" className="object-cover" />
            </div>
          </div>
          <figure data-speed="-0.35" className="absolute bottom-0 left-0 w-[58%]">
            <div className="ab-mask relative aspect-[600/422] w-full overflow-hidden rounded-[4px] shadow-2xl shadow-char/25">
              <Image src="/images/about.jpg" alt="The Dupro Consultants team" fill sizes="(min-width:768px) 28vw, 58vw" className="object-cover" />
            </div>
            <figcaption className="eyebrow mt-3 text-earth">The Dupro team</figcaption>
          </figure>
          <span data-speed="0.6" className="eyebrow absolute bottom-[6%] right-0 hidden max-w-[34%] text-right text-earth md:block">
            In-house architects · civil · M&E · interiors
          </span>
        </div>
      </div>

      {/* Motto */}
      <div className="mx-auto mt-28 max-w-[1600px] px-5 md:mt-40 md:px-10">
        <p className="eyebrow ab-fade text-earth">Our motto</p>
        <SplitText
          as="blockquote"
          text={`“${company.motto}”`}
          className="ab-reveal font-display mt-6 max-w-[18ch] text-[clamp(2.6rem,6.4vw,7rem)] font-light leading-[1] tracking-[-0.04em]"
        />
        <div className="mt-16 grid gap-10 border-t border-char/15 pt-10 md:grid-cols-12">
          <div className="ab-fade md:col-span-4">
            <p className="eyebrow text-gold-deep">Vision</p>
            <p className="mt-4 text-lg leading-relaxed">{intro.vision}</p>
          </div>
          <div className="ab-fade md:col-span-4 md:col-start-6">
            <p className="eyebrow text-gold-deep">Mission</p>
            <p className="mt-4 text-lg leading-relaxed">{intro.mission}</p>
          </div>
          <div className="ab-fade md:col-span-3 md:col-start-10">
            <p className="eyebrow text-gold-deep">Leadership</p>
            <ul className="mt-4 space-y-3">
              {intro.leadership.map((l) => (
                <li key={l.name}>
                  <span className="block text-lg">{l.name}</span>
                  <span className="text-sm text-char/60">{l.role}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Pillars — editorial list, not cards */}
      <ol className="ab-pillars mx-auto mt-28 grid max-w-[1600px] gap-x-10 px-5 md:grid-cols-2 md:px-10">
        {intro.pillars.map((p, i) => (
          <li key={p.title} className="ab-pillar group grid grid-cols-[3.5rem_1fr] border-t border-char/15 py-8">
            <span className="eyebrow pt-2 text-gold-deep">0{i + 1}</span>
            <div>
              <h3 className="font-display text-2xl font-light tracking-[-0.02em] md:text-3xl">{p.title}</h3>
              <p className="mt-3 max-w-lg text-base leading-relaxed text-char/70">{p.body}</p>
            </div>
          </li>
        ))}
      </ol>

      {/* Clients + testimonial */}
      <div className="mt-28">
        <div className="mx-auto mb-8 flex max-w-[1600px] items-baseline justify-between px-5 md:px-10">
          <p className="eyebrow text-earth">Trusted by</p>
          <p className="eyebrow hidden text-earth md:block">IT & ITES · Corporate · Financial · Hospitality · Industrial · Pharma</p>
        </div>
        <div className="marquee relative overflow-hidden border-y border-char/10 py-8 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
          <ul className="marquee-track flex w-max items-center gap-16">
            {[...clientLogos, ...clientLogos].map((c, i) => (
              <li key={i} className="relative h-12 w-32 shrink-0" aria-hidden={i >= clientLogos.length}>
                <Image
                  src={c.src}
                  alt={i < clientLogos.length ? c.name : ""}
                  fill
                  sizes="128px"
                  className="object-contain opacity-60 grayscale transition duration-500 hover:opacity-100 hover:grayscale-0"
                />
              </li>
            ))}
          </ul>
        </div>

        <figure className="mx-auto mt-24 grid max-w-[1600px] gap-8 px-5 md:grid-cols-12 md:px-10">
          <span aria-hidden="true" className="font-display text-8xl leading-none text-gold md:col-span-1">
            “
          </span>
          <blockquote className="ab-fade md:col-span-8">
            <p className="font-display text-[clamp(1.3rem,2.2vw,2.1rem)] font-light leading-[1.35] tracking-[-0.01em]">{testimonial.quote}</p>
          </blockquote>
          <figcaption className="ab-fade md:col-span-3 md:self-end">
            <span className="block text-lg">{testimonial.name}</span>
            <span className="text-sm text-char/60">{testimonial.org}</span>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
