import { z } from "zod";

/** Shared by the inquiry form (client) and /api/contact (server). */
export const contactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(100, "Please keep your name under 100 characters."),
  phone: z
    .string()
    .trim()
    .min(1, "Please enter your phone number.")
    .regex(/^\+?[\d\s().-]+$/, "Use digits, spaces, and + ( ) - only.")
    .refine((v) => {
      const digits = v.replace(/\D/g, "").length;
      return digits >= 7 && digits <= 15;
    }, "Please enter a valid phone number (7–15 digits)."),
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
