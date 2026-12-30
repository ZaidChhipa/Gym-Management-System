import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gymToday, personalMessage, reminderId, reminderState, whatsappNumber, whatsappUrl } from "../src/lib/workflows.ts";

const source = readFileSync(new URL("../src/lib/data.ts", import.meta.url), "utf8");

test("initial demo members have unique IDs and known statuses", () => {
  const ids = [...source.matchAll(/id: "(M-\d+)"/g)].map(match => match[1]);
  const statuses = [...source.matchAll(/status: "(Active|Expiring|Expired|Dues pending)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual([...new Set(statuses)].sort(), ["Active", "Dues pending", "Expired", "Expiring"]);
});

test("UI exposes each planned management screen", () => {
  const app = readFileSync(new URL("../src/components/app/form-app.tsx", import.meta.url), "utf8");
  for (const screen of ["Dashboard", "Members", "Registrations", "Check in", "Attendance", "Payments", "Invoices", "Dues", "Expenses", "Slip upload", "Approvals", "Reminders", "Reports", "Settings"]) {
    assert.ok(app.includes(`title: "${screen}"`), `${screen} is not in navigation`);
  }
  assert.ok(app.includes("Welcome back"), "login preview is not present");
  assert.ok(app.includes("Gym logo"), "settings logo upload is not present");
});

test("registration and invoices are connected to their UI actions", () => {
  const app = readFileSync(new URL("../src/components/app/form-app.tsx", import.meta.url), "utf8");
  const join = readFileSync(new URL("../src/app/join/page.tsx", import.meta.url), "utf8");
  assert.ok(app.includes("decideRegistration(item, \"Approved\")"));
  assert.ok(app.includes("registrationUrl"));
  assert.ok(app.includes("title: \"Invoices\""));
  assert.ok(app.includes("window.print()"));
  assert.ok(join.includes("status: \"Pending\""));
  assert.ok(join.includes("consent: data.get(\"consent\") === \"on\""));
});

test("reminder date boundaries and stable deduplication keys are correct", () => {
  assert.deepEqual(reminderState("2026-12-30", "2026-12-30"), { days: 0, label: "Expires today", category: "Expiring" });
  assert.deepEqual(reminderState("2026-12-29", "2026-12-30"), { days: -1, label: "1 day overdue", category: "Expired" });
  assert.deepEqual(reminderState("2027-01-01", "2026-12-30"), { days: 2, label: "2 days left", category: "Expiring" });
  assert.equal(reminderState("invalid").category, "Unknown");
  assert.equal(reminderId("M-001", "2027-01-01"), "M-001:2027-01-01");
  assert.notEqual(reminderId("M-001", "2027-01-01"), reminderId("M-001", "2027-02-01"));
  assert.match(gymToday("Asia/Karachi"), /^\d{4}-\d{2}-\d{2}$/);
});

test("WhatsApp links normalize Pakistani phones and encode personalized messages", () => {
  assert.equal(whatsappNumber("+92 300 1234567"), "923001234567");
  assert.equal(whatsappNumber("0300 1234567"), "923001234567");
  assert.equal(whatsappNumber("123"), "");
  assert.equal(whatsappUrl("123", "hello"), "");
  assert.equal(whatsappUrl("0300 1234567", personalMessage("Hi {name}, expiry {expiry}, dues {dues}", "Sara Ali", "Jan 2", 500)), "https://wa.me/923001234567?text=Hi%20Sara%20Ali%2C%20expiry%20Jan%202%2C%20dues%20500");
});
