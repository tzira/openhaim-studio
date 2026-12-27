/** Alert mail for a newsletter lead. Delivered only to the studio inbox. */

export const NEWSLETTER_MARK = "רשימת תפוצה";
export const NEWSLETTER_SUBJECT = "נרשם/ת חדש/ה לרשימת התפוצה";
export const NEWSLETTER_ALERT_TO = ["openhaim.studio@gmail.com"] as const;
export const DEFAULT_FROM = "Tzira Openhaim Studio <onboarding@resend.dev>";

export type LeadRow = {
  id?: number | string | null;
  name?: string | null;
  email?: string | null;
  phone?: string | null;
  message?: string | null;
  source?: string | null;
  created_at?: string | null;
};

export function isNewsletterLead(
  row: { source?: string | null; message?: string | null } | null | undefined,
): boolean {
  if (!row) return false;
  return (row.source ?? "").trim() === NEWSLETTER_MARK || (row.message ?? "").trim() === NEWSLETTER_MARK;
}

export type WebhookDecision =
  | { action: "skip"; reason: string }
  | { action: "send"; row: LeadRow };

export function decideWebhook(body: unknown): WebhookDecision {
  if (!body || typeof body !== "object") return { action: "skip", reason: "empty" };
  const record = (body as { type?: unknown; record?: unknown }).record;
  const type = (body as { type?: unknown }).type;
  if (typeof type === "string" && type !== "INSERT") return { action: "skip", reason: type };
  const row = (record && typeof record === "object" ? record : body) as LeadRow;
  if (!isNewsletterLead(row)) return { action: "skip", reason: "not-newsletter" };
  return { action: "send", row };
}

export function formatWhen(iso: string | null | undefined, now = new Date()): string {
  const parsed = iso ? new Date(iso) : now;
  const date = Number.isNaN(parsed.getTime()) ? now : parsed;
  return new Intl.DateTimeFormat("he-IL", {
    timeZone: "Asia/Jerusalem",
    day: "numeric",
    month: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function shown(value: string | null | undefined): string {
  const text = (value ?? "").trim();
  return text || "לא צוין";
}

export function buildNewsletterText(row: LeadRow, now = new Date()): string {
  return [
    `שם: ${shown(row.name)}`,
    `מייל: ${shown(row.email)}`,
    `טלפון: ${shown(row.phone)}`,
    `זמן: ${formatWhen(row.created_at, now)}`,
  ].join("\n");
}

/** Resend JSON. `to` is the studio address only — never the subscriber. */
export function resendPayload(row: LeadRow, from: string, now = new Date()) {
  return {
    from,
    to: [...NEWSLETTER_ALERT_TO],
    subject: NEWSLETTER_SUBJECT,
    text: buildNewsletterText(row, now),
  };
}
