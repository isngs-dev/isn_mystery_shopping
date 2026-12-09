import { NextResponse } from "next/server";
import { contactSchema, isSpam, toE164 } from "@/lib/validations";
import { FAQ, HERO } from "@/lib/constants";

// ponytail: in-memory per-instance rate limit; move to Redis/Upstash if deployed on many instances.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, message: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: "Please check the highlighted fields.", errors: parsed.error.flatten().fieldErrors },
      { status: 422 },
    );
  }

  const { website, startedAt, ...lead } = parsed.data;
  // Answer spam like a success so bots get no signal, but deliver nothing.
  if (isSpam({ website, startedAt })) {
    return NextResponse.json({ ok: true });
  }

  const { SENDGRID_API_KEY, CONTACT_FROM_EMAIL, CONTACT_WEBHOOK_URL } = process.env;
  // The webhook is required: it is where the lead lands and what triggers the AI call the thank-you page promises.
  if (!SENDGRID_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_WEBHOOK_URL) {
    console.error("[contact] Not configured. Set SENDGRID_API_KEY, CONTACT_FROM_EMAIL and CONTACT_WEBHOOK_URL.");
    return NextResponse.json(
      {
        ok: false,
        code: "NOT_CONFIGURED",
        message: "Online inquiries aren't connected yet. The site owner needs to configure inquiry delivery.",
      },
      { status: 503 },
    );
  }

  const submittedAt = new Date().toISOString();
  const phoneDigits = toE164(lead.countryCode, lead.phone);
  const consentRecord = {
    text: HERO.consent,
    agreedAt: submittedAt,
    ip,
    userAgent: req.headers.get("user-agent") || "unknown",
  };
  // Confirmation to the person who submitted. Free-text fields (name, company) are deliberately not echoed:
  // the form can send mail to any address, so it must not carry text an abuser typed in. The phone is validated.
  const paragraphs = [
    "Thank you for contacting iSN Mystery Shopping. We've received your mystery shopping inquiry.",
    ...(lead.consent
      ? [`Our AI assistant will call you at ${lead.countryCode} ${lead.phone} within 10–20 seconds of your submission to learn more about your inquiry.`]
      : []),
    FAQ.items[4].a.replace(/^Simply submit your details through our inquiry form\.\s*/, ""),
    ...(lead.consent ? [`When you submitted the form, you agreed to the following: "${HERO.consent}"`] : []),
    "If you didn't submit this form, you can ignore this email.",
  ];

  const email = fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${SENDGRID_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: lead.email }] }],
      from: { email: CONTACT_FROM_EMAIL, name: "iSN Mystery Shopping" },
      subject: "We've received your inquiry – iSN Mystery Shopping",
      content: [
        { type: "text/plain", value: paragraphs.join("\n\n") },
        {
          type: "text/html",
          value: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#202722;max-width:560px">${paragraphs
            .map((p) => `<p>${escapeHtml(p)}</p>`)
            .join("")}</div>`,
        },
      ],
    }),
  }).then(async (res) => {
    // SendGrid answers 202 Accepted on success.
    if (!res.ok) {
      console.error(`[contact] SendGrid error body: ${await res.text()}`);
      throw new Error(`SendGrid responded ${res.status}`);
    }
  });

  // Hand the lead to the AI voice-call platform, which places the call.
  // Optional auth for the call platform, e.g. "Authorization" + "Bearer abc123", or "x-api-key" + "abc123".
  const { CONTACT_WEBHOOK_AUTH_HEADER: authHeader, CONTACT_WEBHOOK_AUTH_VALUE: authValue } = process.env;
  const voiceCall = fetch(CONTACT_WEBHOOK_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(authValue && { [authHeader || "Authorization"]: authValue }) },
    body: JSON.stringify({
      ...lead,
      phone: phoneDigits, // E.164, what dialers expect; the number as typed is in phoneNational.
      phoneNational: lead.phone,
      phoneDigits,
      // The platform calls only when this is "yes". The audit record goes along only when the visitor ticked the box.
      call_consent: lead.consent ? "yes" : "no",
      consent: lead.consent ? consentRecord : undefined,
      source: "mystery-shopping-landing-page",
      submittedAt,
    }),
    signal: AbortSignal.timeout(8000),
  }).then(async (res) => {
    if (!res.ok) {
      // The platform's own reason (e.g. which field it rejected), trimmed so a large error page can't flood the response.
      const reason = (await res.text().catch(() => "")).slice(0, 300);
      throw new Error(`Webhook responded ${res.status}${reason ? ` – ${reason}` : ""}`);
    }
  });

  const [emailResult, callResult] = await Promise.allSettled([email, voiceCall]);
  // Short, secret-free reasons, also returned to the browser so a failure can be diagnosed from the Network tab.
  const failed: string[] = [];
  if (emailResult.status === "rejected") failed.push(`email: ${(emailResult.reason as Error).message}`);
  if (callResult.status === "rejected") failed.push(`voice-call: ${(callResult.reason as Error).message}`);
  failed.forEach((f) => console.error(`[contact] Delivery failed – ${f}`));
  // Either failure fails the request: the webhook is where the lead lands (and what places the call), and the thank-you page promises the email.
  // ponytail: a retry may repeat whichever half succeeded; add idempotency keys if that becomes a problem.
  if (failed.length) {
    return NextResponse.json(
      { ok: false, message: "We couldn't send your inquiry right now. Please try again shortly.", failed },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
