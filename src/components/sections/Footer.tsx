"use client";

import { useRef } from "react";
import { company, nav, services } from "@/lib/content";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import { useScrollTo } from "../SmoothScroll";
import Logo from "../ui/Logo";

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const scrollTo = useScrollTo();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(".ft-word .split-char", {
          yPercent: 100,
          duration: 1.4,
          stagger: 0.06,
          ease: "expo.out",
          scrollTrigger: { trigger: ".ft-word", start: "top 95%" },
        });
        gsap.from(".ft-col", { y: 30, opacity: 0, duration: 1.1, stagger: 0.08, scrollTrigger: { trigger: root.current, start: "top 85%" } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    scrollTo(href);
  };

  return (
    <footer ref={root} className="relative overflow-hidden bg-ink pt-24 text-bone">
      <div className="mx-auto grid max-w-[1600px] gap-12 px-5 md:grid-cols-12 md:px-10">
        <div className="ft-col md:col-span-4">
          <div className="w-[150px]">
            <Logo />
          </div>
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-bone/55">{company.tagline}</p>
        </div>

        <nav aria-label="Footer" className="ft-col md:col-span-2 md:col-start-6">
          <p className="eyebrow text-bone/40">Navigate</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} onClick={go(n.href)} className="text-bone/75 transition-colors hover:text-gold">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ft-col md:col-span-2">
          <p className="eyebrow text-bone/40">Services</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {services.map((s) => (
              <li key={s.id}>
                <a href="#services" onClick={go("#services")} className="text-bone/75 transition-colors hover:text-gold">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="ft-col md:col-span-3">
          <p className="eyebrow text-bone/40">Contact</p>
          <address className="mt-5 space-y-2.5 text-sm not-italic text-bone/75">
            <p>
              {company.address.lines.map((l) => (
                <span key={l} className="block">
                  {l}
                </span>
              ))}
            </p>
            <p>
              Tel <a href={company.phoneHref} className="hover:text-gold">{company.phone}</a>
              <span className="block">Fax {company.fax}</span>
            </p>
            <p>
              <a href={`mailto:${company.email}`} className="hover:text-gold">
                {company.email}
              </a>
            </p>
          </address>
          <ul className="mt-6 flex gap-3">
            {company.social.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex rounded-full border border-bone/20 px-4 py-2 text-xs text-bone/75 transition-colors hover:border-gold hover:text-gold"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mx-auto mt-20 flex max-w-[1600px] flex-col gap-3 border-t border-bone/10 px-5 py-6 text-xs text-bone/40 md:flex-row md:items-center md:justify-between md:px-10">
        <p>© {new Date().getFullYear()} {company.legalName}. All rights reserved.</p>
        <a href="#top" onClick={go("#top")} className="w-fit hover:text-gold">
          Back to top ↑
        </a>
      </div>

      <p aria-hidden="true" className="ft-word font-display -mb-[0.2em] select-none overflow-hidden text-center text-[27vw] font-extralight leading-[0.85] tracking-[-0.06em] text-bone/[0.06]">
        {"DUPRO".split("").map((c, i) => (
          <span key={i} className="split-char inline-block">
            {c}
          </span>
        ))}
      </p>
    </footer>
  );
}
