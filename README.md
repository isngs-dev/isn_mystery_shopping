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
2. `/api/contact` sends a confirmation email through SendGrid **to the address the visitor entered** and, at the same
   time, POSTs the lead to `CONTACT_WEBHOOK_URL`. When the box is ticked, the payload carries `call_consent: "yes"`
   and a consent record: the exact wording, a timestamp, the IP address and the user agent.
3. When both succeed, the visitor is sent to `/thank-you`, which tells them to expect the call in 10–20 seconds
   (or `/thank-you?call=no`, which leaves the call out, when they didn't tick the box).
   If either fails, the form shows an error and the visitor can retry.

The confirmation email does not repeat the name or company typed into the form, so the form can't be used to
send attacker-written text to someone else's inbox. It only repeats the validated phone number.

> Automated calls are regulated (for example the TCPA in the US). Have counsel review the consent wording before launch.

## Where things live

- **All copy**: `lib/constants.ts` (approved text from *MS Services – Landing page.docx*).
- **Contact details and social links**: `SITE.contact` and `SITE.social` in `lib/constants.ts`. Empty values aren't rendered, in the footer or in the structured data.
- **Logo**: `components/layout/Logo.tsx` is a typographic placeholder. Swap in the official asset there. The favicon is `app/icon.svg`.
- **Photography**: Unsplash URLs in `lib/constants.ts`. To use your own photos, put them in `public/images/`, point the `src` values at them, and remove the `remotePatterns` entry in `next.config.ts`.
- **SEO**: metadata in `app/layout.tsx`; JSON-LD (Organization, WebSite, Service, FAQPage) in `lib/seo.ts`; `app/robots.ts`, `app/sitemap.ts`, `app/opengraph-image.tsx`.
- **Thank-you page**: `app/thank-you/page.tsx` (noindex, not in the sitemap).
- **Inquiry API**: `app/api/contact/route.ts`. It validates with the shared schema in `lib/validations.ts`, uses a honeypot plus a minimum fill time to catch spam, and rate-limits each IP in memory (move this to Redis if you run several instances).

## Note for this Windows machine

A Windows Application Control policy here blocks Next's native SWC compiler (`next-swc.win32-x64-msvc.node`).
So the project uses the WASM compiler (`@next/swc-wasm-nodejs`, copied into place by `postinstall`),
and the `dev`/`build` scripts use `--webpack`, because Turbopack needs the native binary.
On a normal machine or on Vercel you can drop `--webpack` to use Turbopack.
