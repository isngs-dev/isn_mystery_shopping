import { NextResponse } from "next/server";
import { contactSchema, isSpam, toE164 } from "@/lib/validations";
import { FAQ, HERO } from "@/lib/constants";
import { clientIp, rateLimited } from "@/lib/rate-limit";
import { addLeadRow, sheetConfigured } from "@/lib/google";

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Admin who is notified of every inquiry, whether or not a call is booked. */
const ADMIN_EMAIL = process.env.CONTACT_ADMIN_EMAIL || "kaustubh.b1@isngs.com";

/** Plain-text + HTML email through SendGrid, one paragraph per entry. SendGrid answers 202 Accepted on success. */
async function sendEmail(mail: { to: string; subject: string; paragraphs: string[]; replyTo?: string }) {
  const { SENDGRID_API_KEY, CONTACT_FROM_EMAIL } = process.env;
  const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${SENDGRID_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      personalizations: [{ to: [{ email: mail.to }] }],
      from: { email: CONTACT_FROM_EMAIL, name: "iSN Mystery Shopping" },
      ...(mail.replyTo && { reply_to: { email: mail.replyTo } }),
      subject: mail.subject,
      content: [
        { type: "text/plain", value: mail.paragraphs.join("\n\n") },
        {
          type: "text/html",
          value: `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;color:#202722;max-width:560px">${mail.paragraphs
            .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
            .join("")}</div>`,
        },
      ],
    }),
  });
  if (!res.ok) {
    console.error(`[contact] SendGrid error body: ${await res.text()}`);
    throw new Error(`SendGrid responded ${res.status}`);
  }
}

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (rateLimited(`contact:${ip}`)) {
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

  const email = sendEmail({ to: lead.email, subject: "We've received your inquiry – iSN Mystery Shopping", paragraphs });

  // Notification to the admin. Free text is fine here: this always goes to our own fixed address.
  const adminEmail = sendEmail({
    to: ADMIN_EMAIL,
    replyTo: lead.email,
    subject: `New inquiry: ${lead.company} – iSN Mystery Shopping`,
    paragraphs: [
      "A new mystery shopping inquiry was submitted on the website.",
      [
        `Name: ${lead.fullName}`,
        `Company: ${lead.company}`,
        `Email: ${lead.email}`,
        `Phone: ${phoneDigits}`,
        `AI call consent: ${lead.consent ? "Yes, the AI assistant is calling them now" : "No, they won't be called"}`,
        `Submitted: ${new Date(submittedAt).toLocaleString("en-US", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })} IST`,
      ].join("\n"),
      "They can also book a call in the next step. Booked calls appear on your Google Calendar.",
      "Reply to this email to answer them directly.",
    ],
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

  // A row in the leads Google Sheet (GOOGLE_SHEET_ID). The id lets the booking step fill in the meeting.
  const leadId = crypto.randomUUID();
  const sheetRow = sheetConfigured()
    ? addLeadRow({
        id: leadId,
        submittedAt,
        fullName: lead.fullName,
        company: lead.company,
        email: lead.email,
        phone: phoneDigits,
        callConsent: lead.consent,
      })
    : Promise.resolve(process.env.GOOGLE_SHEET_ID ? "skipped: Google sign-in (GOOGLE_*) not set" : "skipped: GOOGLE_SHEET_ID not set");

  const [emailResult, adminResult, callResult, sheetResult] = await Promise.allSettled([email, adminEmail, voiceCall, sheetRow]);
  // Short, secret-free reasons, also returned to the browser so a failure can be diagnosed from the Network tab.
  const failed: string[] = [];
  if (emailResult.status === "rejected") failed.push(`email: ${(emailResult.reason as Error).message}`);
  if (adminResult.status === "rejected") failed.push(`admin-email: ${(adminResult.reason as Error).message}`);
  if (callResult.status === "rejected") failed.push(`voice-call: ${(callResult.reason as Error).message}`);
  if (sheetResult.status === "rejected") failed.push(`sheet: ${(sheetResult.reason as Error).message}`);
  failed.forEach((f) => console.error(`[contact] Delivery failed – ${f}`));
  // What happened to the sheet row, returned either way so it can be checked from the Network tab.
  const sheet = sheetResult.status === "fulfilled" ? sheetResult.value : "failed";
  console.log(`[contact] Sheet: ${sheet}`);
  // Any failure fails the request: the webhook is where the lead lands (and what places the call), the thank-you page
  // promises the confirmation email, and the admin and the leads sheet must get every inquiry.
  // ponytail: a retry may repeat whichever half succeeded; add idempotency keys if that becomes a problem.
  if (failed.length) {
    return NextResponse.json(
      { ok: false, message: "We couldn't send your inquiry right now. Please try again shortly.", failed, sheet },
      { status: 502 },
    );
  }

  // leadId lets the booking step add the meeting to this row.
  return NextResponse.json({ ok: true, leadId, sheet });
}
