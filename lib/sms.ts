// Thin wrapper around the Sparrow SMS API (https://docs.sparrowsms.com/sms/outgoing_sendsms/),
// Nepal's SMS gateway. Requires SPARROW_SMS_TOKEN and SPARROW_SMS_FROM env vars.

const SPARROW_URL = "https://api.sparrowsms.com/v2/sms/";

export type SmsResult = { ok: boolean; detail: string };

export function isSmsConfigured(): boolean {
  return Boolean(process.env.SPARROW_SMS_TOKEN && process.env.SPARROW_SMS_FROM);
}

/** Most messages the site may send in any 24 hours, whatever happens. */
export function smsDailyCap(): number {
  const n = Number(process.env.SMS_DAILY_CAP);
  return Number.isInteger(n) && n >= 0 && process.env.SMS_DAILY_CAP ? n : 200;
}

export async function sendSms(to: string, text: string): Promise<SmsResult> {
  const token = process.env.SPARROW_SMS_TOKEN;
  const from = process.env.SPARROW_SMS_FROM;
  if (!token || !from) return { ok: false, detail: "sms_not_configured" };
  if (!/^9[678]\d{8}$/.test(to)) return { ok: false, detail: "invalid_phone" };

  try {
    const res = await fetch(SPARROW_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token, from, to, text }),
      signal: AbortSignal.timeout(10_000),
    });
    const data = await res.json().catch(() => null);
    if (res.ok && data?.response_code === 200) return { ok: true, detail: `sent:${data.count ?? 1}` };
    return { ok: false, detail: `sparrow_error:${data?.response_code ?? res.status}` };
  } catch (err) {
    return { ok: false, detail: `network_error:${(err as Error).name}` };
  }
}
