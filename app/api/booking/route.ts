import { NextResponse } from "next/server";
import { z } from "zod";
import { contactSchema, toE164 } from "@/lib/validations";
import { isFree, slotEnd, slotGrid } from "@/lib/booking";
import { addMeetingToRow, busyTimes, createEvent, googleConfigured, sheetConfigured } from "@/lib/google";
import { clientIp, rateLimited } from "@/lib/rate-limit";

const notConfigured = () =>
  NextResponse.json({ ok: false, code: "NOT_CONFIGURED", message: "Online booking isn't available right now." }, { status: 503 });

/** Open slots: the schedule grid minus whatever is busy on Kaustubh's calendar. */
export async function GET(req: Request) {
  if (!googleConfigured()) return notConfigured();
  if (rateLimited(`slots:${clientIp(req)}`, 30)) {
    return NextResponse.json({ ok: false, message: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }
  const grid = slotGrid();
  if (!grid.length) return NextResponse.json({ ok: true, slots: [] });
  try {
    const busy = await busyTimes(grid[0], slotEnd(grid[grid.length - 1]));
    return NextResponse.json({ ok: true, slots: grid.filter((s) => isFree(s, busy)) });
  } catch (e) {
    console.error(`[booking] Loading slots failed – ${(e as Error).message}`);
    // Short, secret-free reason (Google's error), returned like /api/contact's `failed` so it shows in the Network tab.
    return NextResponse.json({ ok: false, message: "We couldn't load available times.", reason: (e as Error).message }, { status: 502 });
  }
}

const bookingSchema = contactSchema.pick({ fullName: true, countryCode: true, phone: true, email: true, company: true }).extend({
  start: z.string().max(40),
  /** From /api/contact, so the meeting lands on the same row in the leads sheet. */
  leadId: z.uuid().optional(),
});

export async function POST(req: Request) {
  if (!googleConfigured()) return notConfigured();
  if (rateLimited(`booking:${clientIp(req)}`)) {
    return NextResponse.json({ ok: false, message: "Too many requests. Please try again in a few minutes." }, { status: 429 });
  }

  const parsed = bookingSchema.safeParse(await req.json().catch(() => null));
  // Only times the schedule offers right now; this also rejects past or malformed values.
  if (!parsed.success || !slotGrid().includes(parsed.data.start)) {
    return NextResponse.json({ ok: false, code: "SLOT_INVALID", message: "Please pick one of the available times." }, { status: 422 });
  }
  const { start, leadId, ...lead } = parsed.data;
  const end = slotEnd(start);

  try {
    // Re-check just before booking: someone may have taken the slot since the list was loaded.
    if (!isFree(start, await busyTimes(start, end))) {
      return NextResponse.json({ ok: false, code: "SLOT_TAKEN", message: "That time was just taken. Please pick another." }, { status: 409 });
    }
    const event = await createEvent({
      start,
      end,
      summary: "Mystery shopping call – iSN Mystery Shopping",
      // The visitor receives this invite too. Name and company are free text, but the calendar owner needs them;
      // rate limiting and the free-slot requirement keep this from being a useful channel for abuse.
      description: [
        "Booked from the iSN Mystery Shopping website.",
        `Name: ${lead.fullName}`,
        `Company: ${lead.company}`,
        `Phone: ${toE164(lead.countryCode, lead.phone)}`,
        `Email: ${lead.email}`,
      ].join("\n"),
      attendee: { email: lead.email, displayName: lead.fullName },
    });
    if (leadId && sheetConfigured()) {
      // The meeting is already booked, so a failure here is logged rather than shown to the visitor.
      await addMeetingToRow(leadId, start, event.hangoutLink ?? event.htmlLink).catch((e) =>
        console.error(`[booking] Saving meeting to the sheet failed – ${(e as Error).message}`),
      );
    }
    return NextResponse.json({ ok: true, start });
  } catch (e) {
    console.error(`[booking] Booking failed – ${(e as Error).message}`);
    return NextResponse.json({ ok: false, message: "We couldn't book that time. Please try again.", reason: (e as Error).message }, { status: 502 });
  }
}
