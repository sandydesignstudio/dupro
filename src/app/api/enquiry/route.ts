import { NextResponse } from "next/server";

/**
 * Enquiry endpoint. Delivery is configured with environment variables:
 *
 *   RESEND_API_KEY + ENQUIRY_TO_EMAIL (+ optional ENQUIRY_FROM_EMAIL)  → sends an email via Resend
 *   ENQUIRY_WEBHOOK_URL                                               → POSTs JSON (Formspree, Zapier, Make, Slack, CRM…)
 *
 * If neither is configured the endpoint answers 503 and the form tells the
 * visitor to email or call instead — it never pretends the enquiry was sent.
 */

export const runtime = "nodejs";

type Enquiry = {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  projectType?: string;
  message: string;
};

const MAX = { name: 120, company: 160, email: 200, phone: 40, projectType: 80, message: 5000 };

function clean(v: unknown, max: number) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }

  // Honeypot: real visitors never fill this hidden field.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true });

  const data: Enquiry = {
    name: clean(body.name, MAX.name),
    company: clean(body.company, MAX.company),
    email: clean(body.email, MAX.email),
    phone: clean(body.phone, MAX.phone),
    projectType: clean(body.projectType, MAX.projectType),
    message: clean(body.message, MAX.message),
  };

  const errors: Record<string, string> = {};
  if (data.name.length < 2) errors.name = "Please tell us your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = "Please enter a valid email address.";
  if (data.message.length < 10) errors.message = "Please describe your project in a sentence or two.";
  if (Object.keys(errors).length) return NextResponse.json({ ok: false, error: "validation", fields: errors }, { status: 422 });

  const resendKey = process.env.RESEND_API_KEY;
  const to = process.env.ENQUIRY_TO_EMAIL;
  const webhook = process.env.ENQUIRY_WEBHOOK_URL;

  if (!(resendKey && to) && !webhook) {
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  const text = [
    `Name: ${data.name}`,
    `Company: ${data.company || "—"}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone || "—"}`,
    `Project type: ${data.projectType || "—"}`,
    "",
    data.message,
  ].join("\n");

  try {
    let res: Response;
    if (resendKey && to) {
      res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: process.env.ENQUIRY_FROM_EMAIL || "Dupro website <onboarding@resend.dev>",
          to: to.split(",").map((s) => s.trim()),
          reply_to: data.email,
          subject: `New project enquiry — ${data.name}${data.company ? ` (${data.company})` : ""}`,
          text,
        }),
      });
    } else {
      res = await fetch(webhook!, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...data, source: "dupro-website", submittedAt: new Date().toISOString() }),
      });
    }
    if (!res.ok) {
      console.error("Enquiry delivery failed", res.status, await res.text().catch(() => ""));
      return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
    }
  } catch (err) {
    console.error("Enquiry delivery error", err);
    return NextResponse.json({ ok: false, error: "delivery_failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
