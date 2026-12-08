import { NextResponse } from "next/server";
import { contactSchema, isSpam } from "@/lib/validations";
import { HERO } from "@/lib/constants";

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

  const { SENDGRID_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL, CONTACT_WEBHOOK_URL } = process.env;
  if (!SENDGRID_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    console.error("[contact] SendGrid not configured. Set SENDGRID_API_KEY, CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL.");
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
  const consentRecord = {
    text: HERO.consent,
    agreedAt: submittedAt,
    ip,
    userAgent: req.headers.get("user-agent") || "unknown",
  };
  const rows = [
    ["Full name", lead.fullName],
    ["Phone", lead.phone],
    ["Business email", lead.email],
    ["Company", lead.company],
    ["Submitted", submittedAt],
    ["AI call consent", `Yes, agreed at ${submittedAt} from IP ${ip}`],
    ["Consent wording", HERO.consent],
  ];

  const email = fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${SENDGRID_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      personalizations: [{ to: CONTACT_TO_EMAIL.split(",").map((e) => ({ email: e.trim() })) }],
      from: { email: CONTACT_FROM_EMAIL, name: "IntelliShop Website" },
      reply_to: { email: lead.email, name: lead.fullName },
      subject: `New mystery shopping inquiry – ${lead.company}`,
      content: [
        { type: "text/plain", value: rows.map(([k, v]) => `${k}: ${v}`).join("\n") },
        {
          type: "text/html",
          value: `<h2>New mystery shopping inquiry</h2><table cellpadding="6">${rows
            .map(([k, v]) => `<tr><td valign="top"><strong>${k}</strong></td><td>${escapeHtml(v)}</td></tr>`)
            .join("")}</table>`,
        },
      ],
    }),
  }).then(async (res) => {
    // SendGrid answers 202 Accepted on success.
    if (!res.ok) throw new Error(`SendGrid responded ${res.status}: ${await res.text()}`);
  });

  // Optional: hand the lead to the AI voice-call platform, which places the call.
  const voiceCall = CONTACT_WEBHOOK_URL
    ? fetch(CONTACT_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...lead,
          phoneDigits: `${lead.phone.trim().startsWith("+") ? "+" : ""}${lead.phone.replace(/\D/g, "")}`,
          consent: consentRecord,
          source: "mystery-shopping-landing-page",
          submittedAt,
        }),
        signal: AbortSignal.timeout(8000),
      }).then((res) => {
        if (!res.ok) throw new Error(`Webhook responded ${res.status}`);
      })
    : Promise.resolve();

  const [emailResult, callResult] = await Promise.allSettled([email, voiceCall]);
  // The email is the lead of record, so only its failure fails the request (a retry would duplicate the email otherwise).
  if (callResult.status === "rejected") console.error(`[contact] Voice-call webhook failed: ${callResult.reason}`);
  if (emailResult.status === "rejected") {
    console.error(`[contact] SendGrid delivery failed: ${emailResult.reason}`);
    return NextResponse.json(
      { ok: false, message: "We couldn't send your inquiry right now. Please try again shortly." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
