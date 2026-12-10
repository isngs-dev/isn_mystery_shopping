// Run: node scripts/validations.check.mts
import assert from "node:assert/strict";
import { contactSchema, isSpam, toE164 } from "../lib/validations.ts";
import { isFree, slotGrid } from "../lib/booking.ts";

const ok = { fullName: "Jane Doe", countryCode: "+1", phone: "(555) 010-2030", email: "jane@company.com", company: "Acme", consent: true, website: "", startedAt: Date.now() };
assert.ok(contactSchema.safeParse(ok).success, "valid input passes");
assert.ok(!contactSchema.safeParse({ ...ok, email: "jane@" }).success, "bad email fails");
assert.ok(!contactSchema.safeParse({ ...ok, phone: "12345" }).success, "short phone fails");
assert.ok(!contactSchema.safeParse({ ...ok, phone: "555-CALL-NOW" }).success, "letters in phone fail");
assert.ok(!contactSchema.safeParse({ ...ok, fullName: " " }).success, "blank name fails");
assert.ok(contactSchema.safeParse({ ...ok, countryCode: "+91", phone: "098765 43210" }).success, "Indian number passes");
assert.ok(!contactSchema.safeParse({ ...ok, countryCode: "+999" }).success, "unknown country code fails");
assert.ok(!contactSchema.safeParse({ ...ok, phone: "+1 555 010 2030" }).success, "country code typed in the number fails");
assert.equal(toE164("+91", "098765 43210"), "+919876543210", "E.164 drops trunk 0");
assert.equal(toE164("+1", "(555) 010-2030"), "+15550102030", "E.164 for US");
assert.equal(contactSchema.parse({ ...ok, consent: false }).consent, false, "unticked consent is allowed");
assert.equal(contactSchema.parse({ ...ok, consent: undefined }).consent, false, "missing consent means no call");
assert.ok(contactSchema.safeParse({ ...ok, website: "spam.com" }).success, "honeypot gives bots no validation hint");
assert.ok(isSpam({ website: "spam.com", startedAt: 0 }, 60_000), "filled honeypot is spam");
assert.ok(isSpam({ website: "", startedAt: 59_000 }, 60_000), "sub-human fill time is spam");
assert.ok(!isSpam({ website: "", startedAt: 0 }, 60_000), "normal submission is not spam");
assert.equal(contactSchema.parse({ ...ok, company: "  Acme  " }).company, "Acme", "trims");
// Booking slots: weekdays, starts 5:00–11:00 pm India time (UTC+5:30), 30 minutes, at least 60 minutes' notice.
const thu = new Date("2026-12-10T05:00:00Z"); // Thu 10:30 am in India
const grid = slotGrid(thu);
assert.equal(grid[0], "2026-12-10T11:30:00.000Z", "first slot is 5:00 pm India time");
assert.equal(grid.filter((s) => s.startsWith("2026-12-10")).length, 13, "13 half-hour slots per weekday, like his booking page");
assert.ok(grid.includes("2026-12-10T17:30:00.000Z"), "last slot starts 11:00 pm India time");
assert.ok(!grid.some((s) => s.startsWith("2026-12-12") || s.startsWith("2026-12-13")), "no weekend slots");
assert.ok(!slotGrid(new Date("2026-12-10T11:00:00Z")).includes("2026-12-10T11:30:00.000Z"), "slots within 60 minutes are hidden");
assert.ok(isFree("2026-12-10T11:30:00.000Z", [{ start: "2026-12-10T12:00:00Z", end: "2026-12-10T13:00:00Z" }]), "back-to-back is free");
assert.ok(!isFree("2026-12-10T12:30:00.000Z", [{ start: "2026-12-10T12:00:00Z", end: "2026-12-10T13:00:00Z" }]), "overlap is busy");
console.log("validations: all checks passed");
