# Dupro Consultants — immersive landing page

Next.js 15 · React 19 · TypeScript · Tailwind v4 · GSAP + ScrollTrigger · Lenis · React Three Fiber · Framer Motion

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Enquiry form

The form posts to `/api/enquiry` (`src/app/api/enquiry/route.ts`). Copy `.env.example` to `.env.local` and set **one** of:

- `RESEND_API_KEY` + `ENQUIRY_TO_EMAIL` (+ `ENQUIRY_FROM_EMAIL` on a verified domain) — emails each enquiry, reply-to set to the visitor.
- `ENQUIRY_WEBHOOK_URL` — POSTs the enquiry as JSON (Formspree, Zapier, Make, CRM…).

With neither set, the API returns 503 and the form tells the visitor nothing was sent and shows the phone/email instead. It never shows a fake success.

## Content & assets

- All copy, contacts, clients, statistics and the testimonial live in `src/lib/content.ts`, taken from duproconsultants.com.
- Photographs, client logos and the logo are the originals from the site (`public/images`). The logo was only available as a 163 px PNG; it has been upscaled with its white background removed. **Replace `public/images/logo.png` with a vector/hi-res logo when available.**
- Project locations are shown only where the source site states them (Sterling Resorts).

## Structure

| Section | File | Technique |
| --- | --- | --- |
| 01 Hero | `sections/Hero.tsx` | word reveal, mouse parallax, camera push, scroll hand-off |
| 02 Transformation | `sections/Transformation.tsx`, `three/BuildingScene.tsx` | sticky 620vh scroll → procedural instanced building (blueprint → frame → glass → lights → interior) |
| 03 Interiors | `sections/Interiors.tsx` | full-bleed zoom-out, L/R clip-path entrances, background colour transitions, layered parallax |
| 04 About | `sections/About.tsx` | opposing horizontal parallax type, masked image reveals, client marquee |
| 05 Services | `sections/Services.tsx` | cursor-following image reveal, accordion details |
| 06 Projects | `sections/Projects.tsx` | pinned horizontal scroll (native swipe on mobile), gallery modal |
| 07 Process | `sections/Process.tsx` | sticky drafting sheet, SVG stroke drawing, progress rail |
| 08 Achievements | `sections/Achievements.tsx` | count-up numbers |
| 09 Enquiry | `sections/Enquiry.tsx` | real form submission with honest states |

Motion respects `prefers-reduced-motion` (Lenis, cursor and WebGL are disabled; content is visible without animation). WebGL only renders while its section is near the viewport.
