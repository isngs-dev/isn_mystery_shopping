// Run: node scripts/validations.check.mts
import assert from "node:assert/strict";
import { contactSchema, isSpam } from "../lib/validations.ts";

const ok = { fullName: "Jane Doe", phone: "+1 (555) 010-2030", email: "jane@company.com", company: "Acme", consent: true, website: "", startedAt: Date.now() };
assert.ok(contactSchema.safeParse(ok).success, "valid input passes");
assert.ok(!contactSchema.safeParse({ ...ok, email: "jane@" }).success, "bad email fails");
assert.ok(!contactSchema.safeParse({ ...ok, phone: "12345" }).success, "short phone fails");
assert.ok(!contactSchema.safeParse({ ...ok, phone: "555-CALL-NOW" }).success, "letters in phone fail");
assert.ok(!contactSchema.safeParse({ ...ok, fullName: " " }).success, "blank name fails");
assert.ok(!contactSchema.safeParse({ ...ok, consent: false }).success, "unticked consent fails");
assert.ok(contactSchema.safeParse({ ...ok, website: "spam.com" }).success, "honeypot gives bots no validation hint");
assert.ok(isSpam({ website: "spam.com", startedAt: 0 }, 60_000), "filled honeypot is spam");
assert.ok(isSpam({ website: "", startedAt: 59_000 }, 60_000), "sub-human fill time is spam");
assert.ok(!isSpam({ website: "", startedAt: 0 }, 60_000), "normal submission is not spam");
assert.equal(contactSchema.parse({ ...ok, company: "  Acme  " }).company, "Acme", "trims");
console.log("validations: all checks passed");
