"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useRef, useState } from "react";
import { company, projectTypes } from "@/lib/content";
import { gsap, MOTION_OK, useGSAP } from "@/lib/gsap";
import Magnetic from "../ui/Magnetic";
import SplitText from "../ui/SplitText";
import { Arrow } from "./Hero";

type Status =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent" }
  | { kind: "invalid"; fields: Record<string, string> }
  | { kind: "unconfigured" }
  | { kind: "error" };

export default function Enquiry() {
  const root = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          ".eq-shell",
          { clipPath: "inset(8% 6% 0% 6% round 32px)" },
          { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 10%", scrub: true } },
        );
        gsap.fromTo(".eq-bg", { scale: 1.25 }, { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom bottom", scrub: true } });
        gsap.from(".eq-title .split-word", { yPercent: 115, duration: 1.4, stagger: 0.06, scrollTrigger: { trigger: ".eq-title", start: "top 80%" } });
        gsap.from(".eq-fade", { y: 40, opacity: 0, duration: 1.2, stagger: 0.07, scrollTrigger: { trigger: ".eq-form", start: "top 85%" } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const raw = Object.fromEntries(new FormData(form).entries());

    if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "true") {
      const webhook = process.env.NEXT_PUBLIC_ENQUIRY_WEBHOOK_URL;
      if (!webhook) {
        setStatus({ kind: "unconfigured" });
        return;
      }
      if (typeof raw.website === "string" && raw.website.trim()) {
        setStatus({ kind: "sent" });
        form.reset();
        return;
      }
      const name = typeof raw.name === "string" ? raw.name.trim() : "";
      const email = typeof raw.email === "string" ? raw.email.trim() : "";
      const message = typeof raw.message === "string" ? raw.message.trim() : "";
      const fields: Record<string, string> = {};
      if (name.length < 2) fields.name = "Please tell us your name.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fields.email = "Please enter a valid email address.";
      if (message.length < 10) fields.message = "Please describe your project in a sentence or two.";
      if (Object.keys(fields).length) {
        setStatus({ kind: "invalid", fields });
        return;
      }
      setStatus({ kind: "sending" });
      try {
        const res = await fetch(webhook, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ ...raw, source: "dupro-website", submittedAt: new Date().toISOString() }),
        });
        if (res.ok) {
          setStatus({ kind: "sent" });
          form.reset();
        } else {
          setStatus({ kind: "error" });
        }
      } catch {
        setStatus({ kind: "error" });
      }
      return;
    }

    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(raw),
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.ok) {
        setStatus({ kind: "sent" });
        form.reset();
      } else if (res.status === 422) setStatus({ kind: "invalid", fields: json.fields ?? {} });
      else if (res.status === 503 || res.status === 404 || res.status === 405) setStatus({ kind: "unconfigured" });
      else setStatus({ kind: "error" });
    } catch {
      setStatus({ kind: "error" });
    }
  }

  const fieldError = (name: string) => (status.kind === "invalid" ? status.fields[name] : undefined);

  return (
    <section ref={root} id="enquiry" aria-labelledby="enquiry-title" className="relative bg-bone">
      <div className="eq-shell relative min-h-[100svh] overflow-hidden bg-ink text-bone">
        <div className="eq-bg absolute inset-0">
          <Image src="/images/projects/trimble59.jpg" alt="" fill sizes="100vw" className="object-cover opacity-40" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/80 via-ink/70 to-ink" />
        <div className="arch-grid pointer-events-none absolute inset-0 opacity-60" />

        <div className="relative mx-auto grid max-w-[1600px] gap-16 px-5 pb-24 pt-32 md:grid-cols-12 md:px-10 md:pb-32 md:pt-40">
          <div className="md:col-span-6">
            <p className="eyebrow text-gold">Section 09 — Start a project</p>
            <SplitText
              as="h2"
              text="Let's build something extraordinary."
              className="eq-title font-display mt-6 text-[clamp(3rem,7vw,7.6rem)] font-light leading-[0.95] tracking-[-0.045em]"
            />
            <p className="mt-8 max-w-md text-lg leading-relaxed text-bone/70">
              Have a vision for your next project? Let&apos;s discuss how we can bring it to life.
            </p>

            <div className="mt-14 grid gap-8 text-sm sm:grid-cols-2">
              <div>
                <p className="eyebrow text-bone/45">Call</p>
                <a href={company.phoneHref} className="mt-2 block text-lg text-bone hover:text-gold">
                  {company.phone}
                </a>
              </div>
              <div>
                <p className="eyebrow text-bone/45">Email</p>
                <a href={`mailto:${company.email}`} className="mt-2 block text-lg text-bone hover:text-gold">
                  {company.email}
                </a>
              </div>
              <div className="sm:col-span-2">
                <p className="eyebrow text-bone/45">Studio</p>
                <address className="mt-2 not-italic leading-relaxed text-bone/80">
                  {company.legalName}
                  <br />
                  {company.address.lines.join(" ")}
                </address>
              </div>
            </div>
          </div>

          <form onSubmit={onSubmit} noValidate className="eq-form md:col-span-5 md:col-start-8 md:pt-16" aria-describedby="eq-status">
            <div className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
              <Field name="name" label="Name *" autoComplete="name" required error={fieldError("name")} />
              <Field name="company" label="Company" autoComplete="organization" />
              <Field name="email" label="Email *" type="email" autoComplete="email" required error={fieldError("email")} />
              <Field name="phone" label="Phone number" type="tel" autoComplete="tel" />
              <div className="eq-fade field sm:col-span-2">
                <select id="projectType" name="projectType" defaultValue="">
                  <option value="" disabled>
                    Select a project type
                  </option>
                  {projectTypes.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <label htmlFor="projectType">Project type</label>
                <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-1 text-bone/50">
                  ▾
                </span>
              </div>
              <div className="eq-fade field sm:col-span-2">
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  placeholder=" "
                  required
                  aria-invalid={!!fieldError("message")}
                  aria-describedby={fieldError("message") ? "message-err" : undefined}
                  className="resize-none"
                />
                <label htmlFor="message">Project description *</label>
                {fieldError("message") && (
                  <p id="message-err" className="mt-2 text-sm text-[#f0a58a]">
                    {fieldError("message")}
                  </p>
                )}
              </div>
              {/* honeypot */}
              <div className="hidden" aria-hidden="true">
                <label>
                  Website
                  <input name="website" tabIndex={-1} autoComplete="off" />
                </label>
              </div>
            </div>

            <div className="eq-fade mt-10 flex flex-wrap items-center gap-6">
              <Magnetic>
                <button
                  type="submit"
                  disabled={status.kind === "sending"}
                  data-cursor="Send"
                  className="group relative inline-flex items-center gap-4 overflow-hidden rounded-full bg-gold py-4 pl-8 pr-4 text-[0.8rem] font-semibold uppercase tracking-[0.16em] text-ink disabled:opacity-60"
                >
                  <span className="relative z-10">{status.kind === "sending" ? "Sending…" : "Start your project"}</span>
                  <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-ink text-gold transition-transform duration-500 group-hover:rotate-[-45deg]">
                    <Arrow />
                  </span>
                  <span className="absolute inset-0 origin-bottom scale-y-0 bg-bone transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-y-100" />
                </button>
              </Magnetic>
              <p className="text-xs text-bone/45">* Required. We use your details only to respond to this enquiry.</p>
            </div>

            <div id="eq-status" role="status" aria-live="polite" className="mt-8 min-h-[3rem]">
              <AnimatePresence mode="wait">
                {status.kind === "sent" && (
                  <Note key="sent" tone="ok">
                    Thank you — your enquiry has been delivered. The Dupro team will be in touch shortly.
                  </Note>
                )}
                {status.kind === "invalid" && (
                  <Note key="invalid" tone="warn">
                    Please check the highlighted fields.
                  </Note>
                )}
                {status.kind === "unconfigured" && (
                  <Note key="unconfigured" tone="warn">
                    Online enquiries aren&apos;t switched on yet, so nothing was sent. Please email{" "}
                    <a className="underline" href={`mailto:${company.email}`}>
                      {company.email}
                    </a>{" "}
                    or call{" "}
                    <a className="underline" href={company.phoneHref}>
                      {company.phone}
                    </a>
                    .
                  </Note>
                )}
                {status.kind === "error" && (
                  <Note key="error" tone="warn">
                    Something went wrong and your enquiry was not sent. Please try again, or email{" "}
                    <a className="underline" href={`mailto:${company.email}`}>
                      {company.email}
                    </a>
                    .
                  </Note>
                )}
              </AnimatePresence>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}

function Field({
  name,
  label,
  type = "text",
  autoComplete,
  required,
  error,
}: {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  error?: string;
}) {
  return (
    <div className="eq-fade field">
      <input
        id={name}
        name={name}
        type={type}
        placeholder=" "
        autoComplete={autoComplete}
        required={required}
        aria-invalid={!!error}
        aria-describedby={error ? `${name}-err` : undefined}
      />
      <label htmlFor={name}>{label}</label>
      {error && (
        <p id={`${name}-err`} className="mt-2 text-sm text-[#f0a58a]">
          {error}
        </p>
      )}
    </div>
  );
}

function Note({ children, tone }: { children: React.ReactNode; tone: "ok" | "warn" }) {
  return (
    <motion.p
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`border-l-2 pl-4 text-sm leading-relaxed ${tone === "ok" ? "border-teal text-bone" : "border-gold text-bone/85"}`}
    >
      {children}
    </motion.p>
  );
}
