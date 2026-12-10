// Server-only: posts leads to the Google Sheet's Apps Script web app (scripts/google-sheet-sync.gs).

export const sheetConfigured = () => Boolean(process.env.SHEET_WEBHOOK_URL && process.env.SHEET_WEBHOOK_TOKEN);

export type SheetEvent =
  | {
      action: "add";
      id: string;
      submittedAt: string;
      fullName: string;
      company: string;
      email: string;
      phone: string;
      callConsent: boolean;
    }
  | { action: "meeting"; id: string; meetingStart: string; meetingLink: string };

export async function sendToSheet(event: SheetEvent) {
  // Apps Script answers a POST with a redirect to its output; fetch follows it, so the text below is doPost's reply.
  const res = await fetch(process.env.SHEET_WEBHOOK_URL!, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...event, token: process.env.SHEET_WEBHOOK_TOKEN }),
    signal: AbortSignal.timeout(15000), // Apps Script can take a few seconds to start
  });
  const reply = (await res.text()).trim();
  // Apps Script can't set status codes, so the script replies "ok" or an error message.
  if (!res.ok || reply !== "ok") throw new Error(`Sheet responded ${res.status}: ${reply.slice(0, 200)}`);
}
