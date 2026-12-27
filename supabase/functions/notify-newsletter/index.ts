import { withSupabase } from "npm:@supabase/server@1";
import { decideWebhook, DEFAULT_FROM, resendPayload, type LeadRow } from "./mail.ts";

const RESEND_URL = "https://api.resend.com/emails";

async function sendAlert(row: LeadRow, apiKey: string, from: string): Promise<Response> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
  };
  if (row.id != null && String(row.id).length > 0) headers["Idempotency-Key"] = `newsletter-lead-${row.id}`;
  const res = await fetch(RESEND_URL, {
    method: "POST",
    headers,
    body: JSON.stringify(resendPayload(row, from)),
  });
  if (!res.ok) {
    console.error("newsletter alert mail failed", res.status);
    return Response.json({ error: "mail failed" }, { status: 502 });
  }
  return Response.json({ ok: true });
}

export default {
  fetch: withSupabase({ auth: "secret" }, async (req) => {
    if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
    const apiKey = Deno.env.get("RESEND_API_KEY") ?? "";
    if (!apiKey) return Response.json({ error: "mail not configured" }, { status: 500 });
    const from = Deno.env.get("RESEND_FROM") || DEFAULT_FROM;
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return new Response("bad json", { status: 400 });
    }
    const decision = decideWebhook(body);
    if (decision.action === "skip") return Response.json({ skipped: true, reason: decision.reason });
    return sendAlert(decision.row, apiKey, from);
  }),
};
