# iSN Mystery Shopping – Mystery Shopping Services landing page

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Motion · React Hook Form + Zod · Lucide.

```powershell
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run start    # serve the production build
npm run check    # validation/spam-check self-test
```

## Configure before going live

Copy `.env.example` to `.env.local` and set:

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public URL. Used for canonical, sitemap, robots, Open Graph and JSON-LD. |
| `SENDGRID_API_KEY` | SendGrid API key with *Mail Send* permission. |
| `CONTACT_FROM_EMAIL` | A verified sender, or an address on an authenticated domain, in SendGrid. |
| `CONTACT_WEBHOOK_URL` | Your AI voice-call platform's endpoint. Each inquiry is POSTed as JSON (`fullName`, `countryCode`, `phone` and `phoneDigits` (both E.164, e.g. `+919876543210`), `phoneNational` (as typed), `email`, `company`, `call_consent` (`"yes"`/`"no"`), `consent` (audit record, only when ticked), `submittedAt`). This is where leads are stored; the platform calls only when `call_consent` is `"yes"`. |
| `CONTACT_WEBHOOK_AUTH_HEADER` / `CONTACT_WEBHOOK_AUTH_VALUE` | Optional. Credentials the call platform requires, sent as a request header (name defaults to `Authorization`). E.g. value `Bearer abc123`, or header `x-api-key` with value `abc123`. A `voice-call: Webhook responded 401` failure means these are missing or wrong. |

All three are required. Until they're set, `/api/contact` answers `503` and the form says online inquiries
aren't connected yet. It never shows a fake success.

How a submission flows:

1. The visitor may tick the AI-call consent box (wording in `HERO.consent`, `lib/constants.ts`). It is optional:
   without it the lead is still delivered and emailed, but `call_consent` is `"no"`, so no call is placed.
2. `/api/contact` sends a confirmation email through SendGrid **to the address the visitor entered**, a notification
   with all the details to the admin (`CONTACT_ADMIN_EMAIL`, default `kaustubh.b1@isngs.com`; replying answers the
   visitor) and, at the same time, POSTs the lead to `CONTACT_WEBHOOK_URL`. When the box is ticked, the payload carries `call_consent: "yes"`
   and a consent record: the exact wording, a timestamp, the IP address and the user agent.
3. When all succeed, the visitor is sent to `/thank-you`, which tells them to expect the call in 10–20 seconds
   (or `/thank-you?call=no`, which leaves the call out, when they didn't tick the box).
   If any of them fails, the form shows an error and the visitor can retry.

The confirmation email does not repeat the name or company typed into the form, so the form can't be used to
send attacker-written text to someone else's inbox. It only repeats the validated phone number.

> Automated calls are regulated (for example the TCPA in the US). Have counsel review the consent wording before launch.

### Call booking pop-up (Google Calendar)

After the inquiry is sent, a pop-up offers 30-minute calls from Kaustubh's free slots, shown in US Eastern Time,
plus "No, just send me an email". Booking creates the event on his calendar with a Google Meet link, and
Google emails the invite to the visitor. The slots are the hours in `SCHEDULE` (`lib/booking.ts`, mirroring his
"Meeting with KB" appointment schedule: weekdays, calls starting 5:00–11:00 pm India time) minus anything busy on his calendar,
including bookings made through his Google appointment page. Google has no API for appointment-schedule settings,
so if his hours change there, change `SCHEDULE` too.

Until the three `GOOGLE_*` variables are set, the pop-up only offers the email option, so it is safe to deploy first.

One-time setup:

1. In [Google Cloud Console](https://console.cloud.google.com/), create a project and enable the **Google Calendar API**
   (APIs & Services → Library).
2. Configure the **OAuth consent screen**. Choose **Internal** if Kaustubh's account is in your Google Workspace.
   Otherwise choose External and **publish** the app, because refresh tokens from an app in *Testing* expire after 7 days.
3. Under **Credentials**, create an **OAuth client ID** of type *Web application* with the authorized redirect URI
   `https://developers.google.com/oauthplayground`. Note the client ID and secret.
4. Open the [OAuth 2.0 Playground](https://developers.google.com/oauthplayground). In the gear menu, tick
   *Use your own OAuth credentials* and paste the client ID and secret. In step 1, enter the scopes
   `https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.freebusy`, click
   **Authorize APIs** and sign in **as Kaustubh**. In step 2, click **Exchange authorization code for tokens** and
   copy the **refresh token**.
5. In Vercel, add `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and `GOOGLE_REFRESH_TOKEN` (Production), then redeploy.
   `GOOGLE_CALENDAR_ID` is optional and defaults to his primary calendar.

### Leads Google Sheet (Apps Script)

Every submission is added as a row in the leads sheet: time submitted, name, company, email, phone with country code,
and AI-call consent. When the visitor books a call, the same row gets the meeting time and Google Meet link. The
website posts these straight to an Apps Script web app attached to the sheet (`scripts/google-sheet-sync.gs`), so the
row appears as soon as the form is sent. Until `SHEET_WEBHOOK_URL` and `SHEET_WEBHOOK_TOKEN` are set, nothing is
sent and the form works as before. Once they are set, a failed save fails the submission like the emails do, so the
sheet never misses a lead.

One-time setup:

1. Open the sheet → **Extensions → Apps Script**. Replace the contents of `Code.gs` with `scripts/google-sheet-sync.gs`
   and save.
2. **Project Settings** (gear) → **Script properties** → add `SHEET_WEBHOOK_TOKEN` with a long random string.
3. **Deploy → New deployment** → type **Web app**, *Execute as*: **Me**, *Who has access*: **Anyone** → **Deploy**.
   Approve the permissions; for your own script, "Google hasn't verified this app" is expected (**Advanced → Go to …**).
   Copy the web app URL (ends in `/exec`).
4. In Vercel, add `SHEET_WEBHOOK_URL` (the `/exec` URL) and `SHEET_WEBHOOK_TOKEN` (the same random string), Production,
   and redeploy.

The script writes a header row into the first tab if row 1 is empty, then adds each lead below the last row. It fills
columns A–I; keep your own notes in column J onwards. "Anyone" access is needed for the website to reach the script;
the token is what stops anyone else from adding rows, so keep it out of chat and the code. After changing the script
later, publish it again: **Deploy → Manage deployments → Edit → Version: New version** (the URL stays the same).

## Where things live

- **All copy**: `lib/constants.ts` (approved text from *MS Services – Landing page.docx*).
- **Contact details and social links**: `SITE.contact` and `SITE.social` in `lib/constants.ts`. Empty values aren't rendered, in the footer or in the structured data.
- **Logo**: `components/layout/Logo.tsx` is a typographic placeholder. Swap in the official asset there. The favicon is `app/icon.svg`.
- **Photography**: Unsplash URLs in `lib/constants.ts`. To use your own photos, put them in `public/images/`, point the `src` values at them, and remove the `remotePatterns` entry in `next.config.ts`.
- **SEO**: metadata in `app/layout.tsx`; JSON-LD (Organization, WebSite, Service, FAQPage) in `lib/seo.ts`; `app/robots.ts`, `app/sitemap.ts`, `app/opengraph-image.tsx`.
- **Thank-you page**: `app/thank-you/page.tsx` (noindex, not in the sitemap).
- **Booking API**: `app/api/booking/route.ts` (GET open slots, POST book one); Google calls in `lib/google-calendar.ts`; pop-up in `components/ui/BookingDialog.tsx`.
- **Leads sheet**: `lib/sheet.ts` (sending), `scripts/google-sheet-sync.gs` (the sheet's Apps Script).
- **Inquiry API**: `app/api/contact/route.ts`. It validates with the shared schema in `lib/validations.ts`, uses a honeypot plus a minimum fill time to catch spam, and rate-limits each IP in memory (move this to Redis if you run several instances).

## Note for this Windows machine

A Windows Application Control policy here blocks Next's native SWC compiler (`next-swc.win32-x64-msvc.node`).
So the project uses the WASM compiler (`@next/swc-wasm-nodejs`, copied into place by `postinstall`),
and the `dev`/`build` scripts use `--webpack`, because Turbopack needs the native binary.
On a normal machine or on Vercel you can drop `--webpack` to use Turbopack.
