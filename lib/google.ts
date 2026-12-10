// Server-only: Google Calendar and Google Sheets REST calls with one OAuth refresh token. No SDK needed.

export const googleConfigured = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REFRESH_TOKEN);

let cached: { token: string; expires: number } | undefined;

async function accessToken() {
  if (cached && cached.expires > Date.now() + 60_000) return cached.token;
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN!,
      grant_type: "refresh_token",
    }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Google token responded ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const json = (await res.json()) as { access_token: string; expires_in: number };
  cached = { token: json.access_token, expires: Date.now() + json.expires_in * 1000 };
  return cached.token;
}

async function google<T>(url: string, method: "GET" | "POST" | "PUT", body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Google responded ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json() as Promise<T>;
}

/* ---------- Calendar: Kaustubh's free slots and bookings ---------- */

const CALENDAR = "https://www.googleapis.com/calendar/v3";
const calendarId = () => process.env.GOOGLE_CALENDAR_ID || "primary";

/** Busy intervals on Kaustubh's calendar, which include meetings booked through his appointment page. */
export async function busyTimes(timeMin: string, timeMax: string) {
  const id = calendarId();
  const json = await google<{ calendars: Record<string, { busy?: { start: string; end: string }[]; errors?: unknown[] }> }>(
    `${CALENDAR}/freeBusy`,
    "POST",
    { timeMin, timeMax, items: [{ id }] },
  );
  const cal = json.calendars[id];
  if (!cal || cal.errors?.length) throw new Error(`Google Calendar free/busy error: ${JSON.stringify(cal?.errors ?? "missing")}`);
  return cal.busy ?? [];
}

/** Creates the call on Kaustubh's calendar with a Meet link (hangoutLink); Google emails the invite to the visitor. */
export function createEvent(event: { start: string; end: string; summary: string; description: string; attendee: { email: string; displayName: string } }) {
  return google<{ id: string; hangoutLink?: string; htmlLink: string }>(
    `${CALENDAR}/calendars/${encodeURIComponent(calendarId())}/events?sendUpdates=all&conferenceDataVersion=1`,
    "POST",
    {
      summary: event.summary,
      description: event.description,
      start: { dateTime: event.start },
      end: { dateTime: event.end },
      attendees: [event.attendee],
      conferenceData: { createRequest: { requestId: crypto.randomUUID(), conferenceSolutionKey: { type: "hangoutsMeet" } } },
    },
  );
}

/* ---------- Sheets: the leads sheet ---------- */

export const sheetConfigured = () => googleConfigured() && Boolean(process.env.GOOGLE_SHEET_ID);

const HEADERS = ["Submitted (IST)", "Name", "Company", "Email", "Phone", "AI call consent", "Meeting (Eastern Time)", "Meeting link", "Lead ID"];

// Ranges without a tab name use the sheet's first tab. RAW stores values exactly as given: Sheets never runs a
// formula a visitor typed as their name, and +1555… phone numbers stay text.
const values = (range: string, query = "") =>
  `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(process.env.GOOGLE_SHEET_ID!)}/values/${encodeURIComponent(range)}${query}`;

const formatTime = (iso: string, timeZone: string) => new Date(iso).toLocaleString("en-US", { timeZone, dateStyle: "medium", timeStyle: "short" });

/** Adds one row per submission, writing the header row first if row 1 is empty. */
export async function addLeadRow(lead: {
  id: string;
  submittedAt: string;
  fullName: string;
  company: string;
  email: string;
  phone: string;
  callConsent: boolean;
}) {
  const header = await google<{ values?: string[][] }>(values("A1:I1"), "GET");
  if (!header.values?.[0]?.[0]) await google(values("A1:I1", "?valueInputOption=RAW"), "PUT", { values: [HEADERS] });
  const res = await google<{ spreadsheetId: string; updates: { updatedRange: string } }>(
    values("A:I", ":append?valueInputOption=RAW&insertDataOption=INSERT_ROWS"),
    "POST",
    {
    values: [
      [
        formatTime(lead.submittedAt, "Asia/Kolkata"),
        lead.fullName,
        lead.company,
        lead.email,
        lead.phone,
        lead.callConsent ? "Yes" : "No",
        "",
        "",
        lead.id,
      ],
    ],
    },
  );
  // Where the row landed, e.g. "Sheet1!A5:I5 in sheet …ZnQ_GD0", so a "missing" row can be traced.
  return `${res.updates.updatedRange} in sheet …${res.spreadsheetId.slice(-7)}`;
}

/** Fills the meeting columns (G, H) on the row whose Lead ID (column I) matches. */
export async function addMeetingToRow(id: string, meetingStart: string, meetingLink: string) {
  // ponytail: reads the whole ID column per booking, fine for thousands of leads.
  const ids = await google<{ values?: string[][] }>(values("I:I"), "GET");
  const index = (ids.values ?? []).findIndex((r) => r[0] === id);
  if (index < 0) throw new Error(`Lead ${id} not found in the sheet`);
  const row = index + 1;
  await google(values(`G${row}:H${row}`, "?valueInputOption=RAW"), "PUT", {
    values: [[formatTime(meetingStart, "America/New_York"), meetingLink]],
  });
}
