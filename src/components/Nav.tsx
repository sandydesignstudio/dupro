"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { company, nav } from "@/lib/content";
import { useLenis, useScrollTo } from "./SmoothScroll";
import Logo from "./ui/Logo";
import Magnetic from "./ui/Magnetic";

const LINKS = nav.filter((n) => n.href !== "#enquiry");

/**
 * Frosted-glass navigation. Pure CSS transitions (transform/opacity only) and a
 * single rAF-throttled scroll listener, so it costs almost nothing per frame.
 */
export default function Nav() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const listRef = useRef<HTMLUListElement>(null);
  const lenis = useLenis();
  const scrollTo = useScrollTo();

  // Hide on scroll down, reveal on scroll up.
  useEffect(() => {
    let last = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (y > 480 && y > last + 4) setHidden(true);
      else if (y < last - 4 || y < 480) setHidden(false);
      last = y;
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section currently in view.
  useEffect(() => {
    const els = LINKS.map((l) => document.querySelector(l.href)).filter(Boolean) as Element[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(`#${e.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    const top = document.querySelector("#top");
    const topIo = new IntersectionObserver(([e]) => e.isIntersecting && setActive(null), { rootMargin: "-45% 0px -50% 0px" });
    if (top) topIo.observe(top);
    return () => {
      io.disconnect();
      topIo.disconnect();
    };
  }, []);

  // Slide the glass pill under the active link.
  useLayoutEffect(() => {
    const measure = () => {
      const a = active ? linkRefs.current[active] : null;
      const list = listRef.current;
      if (!a || !list) return setPill(null);
      setPill({ x: a.offsetLeft, w: a.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  useEffect(() => {
    if (open) lenis?.stop();
    else lenis?.start();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, lenis]);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const wasOpen = open;
    setOpen(false);
    setTimeout(() => scrollTo(href), wasOpen ? 300 : 0);
  };

  return (
    <header
      className={`nav-enter fixed inset-x-0 top-0 z-50 px-3 pt-3 transition-transform duration-[650ms] ease-[var(--ease-out-expo)] md:px-8 md:pt-5 ${
        hidden && !open ? "-translate-y-[130%]" : "translate-y-0"
      }`}
    >
      <div className={`glass-nav mx-auto max-w-[1120px] rounded-[18px] ${scrolled || open ? "is-scrolled" : ""}`}>
        <nav aria-label="Primary" className="relative flex items-center justify-between gap-4 px-3 py-2 md:px-5 md:py-2.5">
          <a href="#top" onClick={go("#top")} className="relative z-10 block w-[100px] shrink-0 md:w-[118px]" aria-label="Dupro Consultants — back to top">
            <Logo priority />
          </a>

          <ul ref={listRef} className="relative hidden items-center gap-1 lg:flex">
            {/* active indicator */}
            <span
              aria-hidden="true"
              className="glass-pill absolute top-1/2 h-9 rounded-full transition-[transform,width,opacity] duration-500 ease-[var(--ease-out-expo)]"
              style={{ width: pill?.w ?? 0, transform: `translate(${pill?.x ?? 0}px, -50%)`, opacity: pill ? 1 : 0, left: 0 }}
            />
            {LINKS.map((item) => (
              <li key={item.href}>
                <a
                  ref={(el) => {
                    linkRefs.current[item.href] = el;
                  }}
                  href={item.href}
                  onClick={go(item.href)}
                  aria-current={active === item.href ? "true" : undefined}
                  className={`relative z-10 block rounded-full px-4 py-2 text-[0.92rem] tracking-wide transition-colors duration-300 ${
                    active === item.href ? "text-white" : "text-white/70 hover:text-white"
                  }`}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <Magnetic className="hidden md:block" strength={0.25}>
              <a
                href="#enquiry"
                onClick={go("#enquiry")}
                className="glass-button inline-flex items-center gap-2 rounded-[12px] px-5 py-2 font-[family-name:var(--font-serif)] text-[1.05rem] uppercase tracking-[0.05em] text-white"
              >
                Contact
              </a>
            </Magnetic>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="glass-button relative flex h-10 w-10 items-center justify-center rounded-[12px] lg:hidden"
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span className={`absolute h-px w-4 bg-white transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-[3px]"}`} />
              <span className={`absolute h-px w-4 bg-white transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-[3px]"}`} />
            </button>
          </div>
        </nav>

        {/* Mobile / tablet menu: expands inside the same glass panel */}
        <div
          id="mobile-menu"
          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[var(--ease-out-expo)] lg:hidden ${
            open ? "grid-rows-[1fr] opacity-100" : "pointer-events-none grid-rows-[0fr] opacity-0"
          }`}
          aria-hidden={!open}
        >
          <div className="overflow-hidden">
            <ul className="space-y-1 border-t border-white/10 px-3 pb-4 pt-3">
              {nav.map((item, i) => (
                <li
                  key={item.href}
                  className={`transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)] ${open ? "translate-y-0 opacity-100" : "-translate-y-2 opacity-0"}`}
                  style={{ transitionDelay: open ? `${80 + i * 45}ms` : "0ms" }}
                >
                  <a
                    href={item.href}
                    onClick={go(item.href)}
                    tabIndex={open ? 0 : -1}
                    className={`flex items-center justify-between rounded-[12px] px-3 py-3 font-[family-name:var(--font-serif)] text-2xl transition-colors ${
                      active === item.href ? "bg-white/10 text-white" : "text-white/85 hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                    <span className="eyebrow text-white/40">0{i + 1}</span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-x-6 gap-y-1 px-6 pb-5 text-sm text-white/60">
              <a href={company.phoneHref} tabIndex={open ? 0 : -1}>
                {company.phone}
              </a>
              <a href={`mailto:${company.email}`} tabIndex={open ? 0 : -1}>
                {company.email}
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
