// Server-only: Google Calendar REST calls with Kaustubh's OAuth refresh token. No SDK needed for three requests.

const API = "https://www.googleapis.com/calendar/v3";

export const calendarConfigured = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REFRESH_TOKEN);

const calendarId = () => process.env.GOOGLE_CALENDAR_ID || "primary";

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

async function google<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Google Calendar responded ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return res.json() as Promise<T>;
}

/** Busy intervals on Kaustubh's calendar, which include meetings booked through his appointment page. */
export async function busyTimes(timeMin: string, timeMax: string) {
  const id = calendarId();
  const json = await google<{ calendars: Record<string, { busy?: { start: string; end: string }[]; errors?: unknown[] }> }>(
    "/freeBusy",
    { timeMin, timeMax, items: [{ id }] },
  );
  const cal = json.calendars[id];
  if (!cal || cal.errors?.length) throw new Error(`Google Calendar free/busy error: ${JSON.stringify(cal?.errors ?? "missing")}`);
  return cal.busy ?? [];
}

/** Creates the call on Kaustubh's calendar with a Meet link (hangoutLink); Google emails the invite to the visitor. */
export function createEvent(event: { start: string; end: string; summary: string; description: string; attendee: { email: string; displayName: string } }) {
  return google<{ id: string; hangoutLink?: string; htmlLink: string }>(`/calendars/${encodeURIComponent(calendarId())}/events?sendUpdates=all&conferenceDataVersion=1`, {
    summary: event.summary,
    description: event.description,
    start: { dateTime: event.start },
    end: { dateTime: event.end },
    attendees: [event.attendee],
    conferenceData: { createRequest: { requestId: crypto.randomUUID(), conferenceSolutionKey: { type: "hangoutsMeet" } } },
  });
}
