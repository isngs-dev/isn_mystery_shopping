"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, m } from "motion/react";
import { AlertCircle, ArrowUpRight, Loader2 } from "lucide-react";
import { COUNTRY_CODES, contactSchema, type ContactData, type ContactInput } from "@/lib/validations";
import { HERO } from "@/lib/constants";

type Status = { state: "idle" } | { state: "error"; message: string };

const FIELDS = [
  { name: "fullName", label: "Full Name", type: "text", autoComplete: "name", placeholder: "Jane Smith", span: "xl:col-span-2" },
  { name: "phone", label: "Phone Number", type: "tel", autoComplete: "tel-national", placeholder: "555 000 0000", span: "xl:col-span-2", inputMode: "tel" },
  { name: "email", label: "Business Email Address", type: "email", autoComplete: "email", placeholder: "jane@company.com", span: "sm:col-span-2 lg:col-span-1 xl:col-span-2" },
  { name: "company", label: "Company Name", type: "text", autoComplete: "organization", placeholder: "Your company", span: "sm:col-span-2 lg:col-span-1 xl:col-span-2" },
] as const;

export default function ContactForm() {
  const router = useRouter();
  const [status, setStatus] = useState<Status>({ state: "idle" });
  const startedAt = useRef(0);
  useEffect(() => {
    startedAt.current = Date.now();
  }, []);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput, unknown, ContactData>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: { fullName: "", countryCode: COUNTRY_CODES[0].dial, phone: "", email: "", company: "", website: "", startedAt: 1 },
  });

  const onSubmit = async (data: ContactData) => {
    setStatus({ state: "idle" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, startedAt: startedAt.current || Date.now() }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        message?: string;
        errors?: Partial<Record<keyof ContactInput, string[]>>;
      };
      if (res.ok && json.ok) {
        router.push("/thank-you");
        // Keep the button in its sending state until the thank-you page replaces the form.
        return new Promise<void>(() => {});
      }
      if (json.errors) {
        for (const [field, msgs] of Object.entries(json.errors)) {
          if (msgs?.[0]) setError(field as keyof ContactInput, { message: msgs[0] });
        }
      }
      setStatus({ state: "error", message: json.message || "Something went wrong. Please try again." });
    } catch {
      setStatus({ state: "error", message: "We couldn't reach the server. Check your connection and try again." });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-describedby={status.state === "error" ? "form-error" : undefined}
      className="relative grid gap-x-4 gap-y-5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
    >
      {FIELDS.map((f) => {
        const err = errors[f.name]?.message;
        return (
          <div key={f.name} className={f.span}>
            <label htmlFor={f.name} className="mb-2 block text-[0.8rem] font-semibold text-charcoal">
              {f.label} <span className="text-forest/75" aria-hidden>*</span>
            </label>
            <div className="flex gap-2">
              {f.name === "phone" && (
                <select
                  aria-label="Country code"
                  autoComplete="tel-country-code"
                  {...register("countryCode")}
                  className="h-12 shrink-0 cursor-pointer rounded-xl border border-line bg-ivory/70 px-2.5 text-[0.95rem] text-charcoal transition-[border-color,background-color,box-shadow] duration-200 outline-none hover:border-forest/30 focus:border-forest focus:bg-white focus:shadow-[0_0_0_4px_rgba(198,219,114,.45)]"
                >
                  {COUNTRY_CODES.map((c) => (
                    <option key={c.dial} value={c.dial}>
                      {c.label} {c.dial}
                    </option>
                  ))}
                </select>
              )}
              <input
                id={f.name}
                type={f.type}
                autoComplete={f.autoComplete}
                inputMode={"inputMode" in f ? f.inputMode : undefined}
                placeholder={f.placeholder}
                aria-required="true"
                aria-invalid={err ? true : undefined}
                aria-describedby={err ? `${f.name}-error` : undefined}
                {...register(f.name)}
                className={`h-12 w-full min-w-0 rounded-xl border bg-ivory/70 px-4 text-[0.95rem] text-charcoal placeholder:text-charcoal/35 transition-[border-color,background-color,box-shadow] duration-200 outline-none hover:border-forest/30 focus:border-forest focus:bg-white focus:shadow-[0_0_0_4px_rgba(198,219,114,.45)] ${
                  err ? "border-[#b4432f] bg-[#fdf3f0]" : "border-line"
                }`}
              />
            </div>
            <AnimatePresence initial={false}>
              {err && (
                <m.p
                  id={`${f.name}-error`}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden pt-1.5 text-[0.8rem] font-medium text-[#a33a27]"
                >
                  {err}
                </m.p>
              )}
            </AnimatePresence>
          </div>
        );
      })}

      <div className="sm:col-span-2 lg:col-span-1 xl:col-span-2">
        <label
          htmlFor="consent"
          className={`flex cursor-pointer gap-3 rounded-xl border p-3.5 text-[0.8rem] leading-relaxed text-charcoal/80 transition-colors ${
            errors.consent ? "border-[#b4432f] bg-[#fdf3f0]" : "border-line bg-ivory/50 hover:border-forest/30"
          }`}
        >
          <input
            id="consent"
            type="checkbox"
            aria-required="true"
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "consent-error" : undefined}
            {...register("consent")}
            className="mt-0.5 size-[18px] shrink-0 cursor-pointer accent-forest"
          />
          <span>
            {HERO.consent} <span className="text-forest/75" aria-hidden>*</span>
          </span>
        </label>
        <AnimatePresence initial={false}>
          {errors.consent && (
            <m.p
              id="consent-error"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden pt-1.5 text-[0.8rem] font-medium text-[#a33a27]"
            >
              {errors.consent.message}
            </m.p>
          )}
        </AnimatePresence>
      </div>

      {/* Honeypot: visually hidden and skipped by keyboard / assistive tech. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" type="text" tabIndex={-1} autoComplete="off" {...register("website")} />
      </div>

      <AnimatePresence>
        {status.state === "error" && (
          <m.div
            id="form-error"
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="flex gap-3 rounded-xl border border-[#e7c3b9] bg-[#fdf3f0] p-4 text-sm leading-relaxed text-[#7d2c1d] sm:col-span-2 lg:col-span-1 xl:col-span-2"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" />
            <span>{status.message}</span>
          </m.div>
        )}
      </AnimatePresence>

      <button
        type="submit"
        disabled={isSubmitting}
        className="group/btn mt-1 inline-flex h-14 items-center justify-between rounded-full bg-forest pl-7 pr-2 text-base font-semibold text-ivory transition-[background-color,box-shadow,transform] duration-300 hover:bg-forest-deep hover:shadow-[0_14px_34px_-14px_rgba(18,59,50,.7)] active:scale-[0.99] disabled:cursor-wait disabled:opacity-80 sm:col-span-2 lg:col-span-1 xl:col-span-2"
      >
        <span aria-live="polite">{isSubmitting ? "Sending inquiry…" : HERO.formButton}</span>
        <span className="grid size-10 place-items-center rounded-full bg-lime text-forest transition-transform duration-300 group-hover/btn:rotate-45">
          {isSubmitting ? <Loader2 className="size-4 animate-spin" /> : <ArrowUpRight className="size-[18px]" strokeWidth={2.25} />}
        </span>
      </button>
    </form>
  );
}
