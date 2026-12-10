"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import type { ContactData } from "@/lib/validations";

type Lead = Pick<ContactData, "fullName" | "countryCode" | "phone" | "email" | "company"> & { leadId?: string };

// Always shown in US Eastern Time, whatever the visitor's own time zone.
const timeZone = "America/New_York";
const dayKey = (iso: string) => new Date(iso).toLocaleDateString("en-CA", { timeZone }); // YYYY-MM-DD in Eastern Time
const dayLabel = (iso: string) => new Date(iso).toLocaleDateString("en-US", { timeZone, weekday: "short", month: "short", day: "numeric" });
const timeLabel = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { timeZone, hour: "numeric", minute: "2-digit" });

const pill = (selected: boolean) =>
  `h-12 rounded-full border text-[0.95rem] font-semibold transition-colors duration-200 ${
    selected ? "border-forest bg-forest text-ivory" : "border-line bg-white text-charcoal hover:border-forest/40"
  }`;

/** Shown after the inquiry is sent: book a call from Kaustubh's free slots, or skip to email only. */
export default function BookingDialog({ lead, onFinish }: { lead: Lead; onFinish: (bookedStart?: string) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [slots, setSlots] = useState<string[] | null>(null);
  const [unavailable, setUnavailable] = useState(false);
  const [day, setDay] = useState<string>();
  const [slot, setSlot] = useState<string>();
  const [booking, setBooking] = useState(false);
  const [error, setError] = useState<string>();

  const loadSlots = async () => {
    try {
      const res = await fetch("/api/booking");
      const json = (await res.json()) as { ok?: boolean; slots?: string[] };
      if (!res.ok || !json.ok || !json.slots?.length) return setUnavailable(true);
      setSlots(json.slots);
      setDay((d) => (d && json.slots!.some((s) => dayKey(s) === d) ? d : dayKey(json.slots![0])));
    } catch {
      setUnavailable(true);
    }
  };

  useEffect(() => {
    ref.current?.showModal();
    loadSlots();
  }, []);

  const days = useMemo(() => [...new Map((slots ?? []).map((s) => [dayKey(s), s])).values()], [slots]);
  const times = (slots ?? []).filter((s) => dayKey(s) === day);

  const book = async () => {
    if (!slot) return;
    setBooking(true);
    setError(undefined);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...lead, start: slot }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; code?: string };
      if (res.ok && json.ok) return onFinish(slot); // stay in the booking state while the thank-you page loads
      setError(json.message || "We couldn't book that time. Please try again.");
      if (json.code === "SLOT_TAKEN" || json.code === "SLOT_INVALID") {
        setSlot(undefined);
        loadSlots();
      }
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
    }
    setBooking(false);
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby="booking-title"
      onCancel={(e) => {
        // Escape counts as "just send me an email": the inquiry itself is already sent.
        e.preventDefault();
        if (!booking) onFinish();
      }}
      className="m-auto max-h-[calc(100svh-2rem)] w-[min(36rem,calc(100vw-2rem))] overflow-y-auto rounded-3xl bg-white p-6 text-charcoal shadow-2xl backdrop:bg-charcoal/60 backdrop:backdrop-blur-sm sm:p-8"
    >
      <p className="eyebrow text-forest/75">Inquiry received</p>
      <h2 id="booking-title" className="mt-3 font-display text-2xl font-semibold tracking-[-0.03em] text-forest sm:text-3xl">
        Book a call with our team
      </h2>
      {!unavailable && (
        <p className="mt-2 leading-relaxed text-muted">Pick a time that suits you, or skip this and we&apos;ll follow up by email.</p>
      )}

      {unavailable ? (
        <>
          <p role="status" className="mt-6 rounded-2xl border border-line bg-ivory/60 p-4 text-sm leading-relaxed text-charcoal/80">
            Online booking isn&apos;t available right now. We&apos;ll follow up by email.
          </p>
          <button type="button" onClick={() => onFinish()} className={`${bookButton} mt-6`}>
            Continue <ArrowRight className="size-5" />
          </button>
        </>
      ) : !slots ? (
        <p role="status" className="flex items-center gap-2 py-16 text-muted justify-center">
          <Loader2 className="size-5 animate-spin" /> Loading available times…
        </p>
      ) : (
        <>
          <h3 className="mt-7 text-sm font-semibold text-muted">Date</h3>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {days.map((s) => (
              <button
                key={dayKey(s)}
                type="button"
                aria-pressed={dayKey(s) === day}
                onClick={() => {
                  setDay(dayKey(s));
                  setSlot(undefined);
                }}
                className={pill(dayKey(s) === day)}
              >
                {dayLabel(s)}
              </button>
            ))}
          </div>

          <h3 className="mt-7 text-sm font-semibold text-muted">Time (Eastern Time)</h3>
          <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {times.map((s) => (
              <button key={s} type="button" aria-pressed={s === slot} onClick={() => setSlot(s)} className={pill(s === slot)}>
                {timeLabel(s)}
              </button>
            ))}
          </div>

          {error && (
            <p role="alert" className="mt-5 flex gap-2 rounded-xl border border-[#e7c3b9] bg-[#fdf3f0] p-3.5 text-sm text-[#7d2c1d]">
              <AlertCircle className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          )}

          <button type="button" onClick={book} disabled={!slot || booking} className={`${bookButton} mt-7`}>
            {booking ? (
              <>
                <Loader2 className="size-5 animate-spin" /> Booking…
              </>
            ) : (
              <>
                Book the Call <ArrowRight className="size-5 text-lime" />
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => onFinish()}
            disabled={booking}
            className="mt-2 w-full rounded-full py-3 text-sm font-semibold text-forest underline-offset-4 hover:underline disabled:opacity-50"
          >
            No, just send me an email
          </button>
        </>
      )}
    </dialog>
  );
}

const bookButton =
  "flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-forest text-base font-semibold text-ivory transition-colors duration-200 hover:bg-forest-deep disabled:cursor-not-allowed disabled:opacity-50";
