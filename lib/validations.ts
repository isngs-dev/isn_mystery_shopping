import { z } from "zod";

/** Country codes offered next to the phone field. Add a row to offer another country. */
export const COUNTRY_CODES = [
  { dial: "+1", label: "US/CA" },
  { dial: "+91", label: "IN" },
] as const;

/** E.164 number for the call platform: country code plus national digits, minus a leading trunk 0 (e.g. 098… in India). */
export const toE164 = (countryCode: string, phone: string) => `${countryCode}${phone.replace(/\D/g, "").replace(/^0+/, "")}`;

/** Shared by the inquiry form (client) and /api/contact (server). */
export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(100, "Please keep your name under 100 characters."),
  countryCode: z.string().refine((v) => COUNTRY_CODES.some((c) => c.dial === v), "Please choose a country code."),
  /** National number; the country code comes from countryCode. */
  phone: z
    .string()
    .trim()
    .min(1, "Please enter your phone number.")
    .regex(/^[\d\s().-]+$/, "Enter the number without the country code, using digits, spaces, ( ) - only.")
    .refine((v) => {
      const digits = v.replace(/\D/g, "").replace(/^0+/, "").length;
      return digits >= 6 && digits <= 13;
    }, "Please enter a valid phone number."),
  email: z
    .string()
    .trim()
    .min(1, "Please enter your business email address.")
    .max(254)
    .pipe(z.email("Please enter a valid email address.")),
  company: z
    .string()
    .trim()
    .min(2, "Please enter your company name.")
    .max(120, "Please keep the company name under 120 characters."),
  /** Required opt-in to the automated AI voice call that follows a submission. */
  consent: z.literal(true, { error: "Please agree to receive the call so we can follow up on your inquiry." }),
  /** Honeypot: hidden from people, bots tend to fill it. Checked by isSpam(), not here, so bots get no error hint. */
  website: z.string().max(500).optional(),
  /** Epoch ms when the form was rendered; submissions faster than a human are rejected. */
  startedAt: z.number().int().positive(),
});

export type ContactInput = z.input<typeof contactSchema>;
export type ContactData = z.output<typeof contactSchema>;

/** Minimum time (ms) between the form rendering and a legitimate submission. */
export const MIN_FILL_TIME_MS = 2500;

/** Spam signals: honeypot filled, or submitted faster than a person could fill the form. */
export function isSpam(data: Pick<ContactData, "website" | "startedAt">, now = Date.now()) {
  return Boolean(data.website) || now - data.startedAt < MIN_FILL_TIME_MS;
}
