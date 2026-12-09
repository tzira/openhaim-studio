import assert from "node:assert/strict";
import { test } from "node:test";
import {
  buildNewsletterText,
  decideWebhook,
  NEWSLETTER_ALERT_TO,
  NEWSLETTER_SUBJECT,
  resendPayload,
} from "../functions/notify-newsletter/mail.ts";

const signup = {
  type: "INSERT",
  table: "leads",
  schema: "public",
  record: {
    id: 42,
    name: "בדיקה",
    email: "person@example.com",
    phone: "052-0000000",
    message: "רשימת תפוצה",
    source: "רשימת תפוצה",
    created_at: "2026-12-04T10:35:00.000Z",
  },
  old_record: null,
};

test("newsletter insert is sent only to the studio", () => {
  const decision = decideWebhook(signup);
  assert.equal(decision.action, "send");
  if (decision.action !== "send") return;
  const mail = resendPayload(decision.row, "Tzira Openhaim Studio <onboarding@resend.dev>");
  assert.deepEqual(mail.to, ["openhaim.studio@gmail.com"]);
  assert.deepEqual(NEWSLETTER_ALERT_TO, ["openhaim.studio@gmail.com"]);
  assert.equal(mail.subject, NEWSLETTER_SUBJECT);
  assert.equal(mail.subject, "נרשם/ת חדש/ה לרשימת התפוצה");
  assert.match(mail.text, /שם: בדיקה/);
  assert.match(mail.text, /מייל: person@example.com/);
  assert.match(mail.text, /טלפון: 052-0000000/);
  assert.match(mail.text, /זמן: .+/);
  assert.equal(mail.text.includes("person@example.com\n"), true);
  assert.equal(JSON.stringify(mail).includes('"to":["person@example.com"]'), false);
});

test("israel winter time is UTC+2", () => {
  const text = buildNewsletterText(signup.record);
  assert.match(text, /12:35/);
  assert.match(text, /2026/);
  assert.match(text, /4/);
  assert.match(text, /12/);
});

test("missing phone is explicit", () => {
  const text = buildNewsletterText({ ...signup.record, phone: null });
  assert.match(text, /טלפון: לא צוין/);
});

test("contact-form leads are not alerted", () => {
  const decision = decideWebhook({
    type: "INSERT",
    record: { name: "דנה", email: "d@example.com", phone: "050", message: "שיפוץ מטבח", source: "Instagram" },
  });
  assert.deepEqual(decision, { action: "skip", reason: "not-newsletter" });
});

test("message mark alone still alerts", () => {
  const decision = decideWebhook({
    type: "INSERT",
    record: { name: "דנה", email: "d@example.com", message: "רשימת תפוצה", source: "Google" },
  });
  assert.equal(decision.action, "send");
});

test("updates are ignored", () => {
  assert.deepEqual(decideWebhook({ type: "UPDATE", record: signup.record }), { action: "skip", reason: "UPDATE" });
});
