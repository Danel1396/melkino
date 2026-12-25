import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";

type SmsHookPayload = {
  user?: { phone?: string | null };
  sms?: { otp?: string | null };
};

const json = (body: Record<string, unknown>, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

function normalizeIranianMobile(value: string): string | null {
  const compact = value.replace(/[\s()-]/g, "");
  let mobile = compact;

  if (mobile.startsWith("+98")) mobile = "0" + mobile.slice(3);
  else if (mobile.startsWith("0098")) mobile = "0" + mobile.slice(4);

  return /^09\d{9}$/.test(mobile) ? mobile : null;
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const hookSecret = Deno.env.get("SEND_SMS_HOOK_SECRET");
  const apiKey = Deno.env.get("KAVENEGAR_API_KEY");
  const template = Deno.env.get("KAVENEGAR_VERIFY_TEMPLATE");

  if (!hookSecret || !apiKey || !template) {
    console.error("SMS hook configuration is incomplete.");
    return json({ error: "SMS service is not configured" }, 503);
  }

  let payload: SmsHookPayload;
  try {
    const rawBody = await req.text();
    const secret = hookSecret.replace(/^v1,whsec_/, "");
    const webhook = new Webhook(secret);
    payload = webhook.verify(rawBody, Object.fromEntries(req.headers)) as SmsHookPayload;
  } catch {
    return json({ error: "Invalid webhook signature" }, 401);
  }

  const rawPhone = payload.user?.phone;
  const otp = payload.sms?.otp;
  if (typeof rawPhone !== "string" || typeof otp !== "string" || !/^\d{6}$/.test(otp)) {
    return json({ error: "Invalid SMS payload" }, 400);
  }

  const receptor = normalizeIranianMobile(rawPhone);
  if (!receptor) return json({ error: "Only valid Iranian mobile numbers are supported" }, 400);

  const params = new URLSearchParams({
    receptor,
    token: otp,
    template,
    type: "sms",
  });
  const url = `https://api.kavenegar.com/v1/${encodeURIComponent(apiKey)}/verify/lookup.json?${params.toString()}`;

  try {
    const response = await fetch(url, { method: "GET", signal: AbortSignal.timeout(4000) });
    const result = await response.json().catch(() => null) as
      | { return?: { status?: number; message?: string } }
      | null;

    if (!response.ok || result?.return?.status !== 200) {
      console.error("Kavenegar rejected an OTP delivery request.", {
        httpStatus: response.status,
        providerStatus: result?.return?.status ?? null,
      });
      return json({ error: "SMS delivery failed" }, 502);
    }

    return json({}, 200);
  } catch {
    console.error("Kavenegar request failed or timed out.");
    return json({ error: "SMS delivery failed" }, 502);
  }
});
