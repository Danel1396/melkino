import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};

function reply(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders });
}

function normalizePhone(value: unknown) {
  return String(value ?? "")
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[^0-9]/g, "");
}

function normalizeUsername(value: unknown) {
  return String(value ?? "").trim().toLowerCase();
}

async function sha256(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function hmac(value: string, secret: string) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(signature)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomOtp() {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  return String(bytes[0] % 1_000_000).padStart(6, "0");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return reply(405, { error: "method_not_allowed" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  const otpPepper = Deno.env.get("AML_PASSWORD_RESET_PEPPER");
  const kavenegarKey = Deno.env.get("KAVENEGAR_API_KEY");
  if (!supabaseUrl || !serviceRoleKey || !otpPepper) {
    return reply(503, { error: "service_not_configured" });
  }

  let input: Record<string, unknown>;
  try { input = await req.json(); } catch { return reply(400, { error: "invalid_json" }); }

  const action = String(input.action ?? "");
  const username = normalizeUsername(input.username);
  const phone = normalizePhone(input.phone);
  if (!/^[a-z0-9_]{3,40}$/.test(username) || !/^09\d{9}$/.test(phone)) {
    return reply(400, { error: "invalid_input" });
  }

  const db = createClient(supabaseUrl, serviceRoleKey, { auth: { persistSession: false } });
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const ipHash = await hmac(forwarded, otpPepper);

  if (action === "start") {
    // Keep account existence private: unknown username/phone pairs receive the same generic response.
    if (!kavenegarKey) return reply(503, { error: "sms_not_configured" });

    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const [phoneRecent, ipRecent] = await Promise.all([
      db.from("password_reset_codes").select("id", { count: "exact", head: true })
        .eq("phone", phone).gte("created_at", since),
      db.from("password_reset_codes").select("id", { count: "exact", head: true })
        .eq("requester_ip_hash", ipHash).gte("created_at", since),
    ]);
    if ((phoneRecent.count ?? 0) >= 3 || (ipRecent.count ?? 0) >= 10) {
      return reply(429, { error: "rate_limited" });
    }

    const { data: profile, error: profileError } = await db.from("profiles")
      .select("username,phone").eq("username", username).eq("phone", phone).maybeSingle();
    if (profileError) return reply(503, { error: "temporarily_unavailable" });

    // Store a non-usable dummy challenge for unknown accounts too, so IP/phone limits
    // apply equally and the endpoint does not disclose whether an account exists.
    const accountMatches = !!profile;
    const otp = accountMatches ? randomOtp() : "000000";
    const otpHash = await hmac(username + ":" + phone + ":" + otp, otpPepper);
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    await db.from("password_reset_codes").update({ consumed_at: new Date().toISOString() })
      .eq("username", username).eq("phone", phone).is("consumed_at", null);

    const { error: insertError } = await db.from("password_reset_codes").insert({
      username, phone, otp_hash: otpHash, expires_at: expiresAt,
      requester_ip_hash: ipHash,
      attempts: accountMatches ? 0 : 5,
    });
    if (insertError) return reply(503, { error: "temporarily_unavailable" });
    if (!accountMatches) return reply(200, { ok: true, message: "اگر اطلاعات با حساب مطابقت داشته باشد، کد ارسال می‌شود." });

    const smsBody = new URLSearchParams({ receptor: phone, message: "کد بازیابی رمز املاکان: " + otp + " - اعتبار: ۵ دقیقه" });
    try {
      const smsResponse = await fetch("https://api.kavenegar.com/v1/" + encodeURIComponent(kavenegarKey) + "/sms/send.json", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: smsBody,
      });
      if (!smsResponse.ok) throw new Error("sms_provider_error");
      const smsResult = await smsResponse.json();
      if (smsResult?.return?.status !== 200) throw new Error("sms_provider_error");
    } catch {
      await db.from("password_reset_codes").update({ consumed_at: new Date().toISOString() })
        .eq("username", username).eq("phone", phone).is("consumed_at", null);
      return reply(200, { ok: true, message: "اگر اطلاعات با حساب مطابقت داشته باشد، کد ارسال می‌شود." });
    }
    return reply(200, { ok: true, message: "اگر اطلاعات با حساب مطابقت داشته باشد، کد ارسال می‌شود." });
  }

  if (action === "complete") {
    const otp = String(input.otp ?? "").trim();
    const newPassword = String(input.newPassword ?? "");
    if (!/^\d{6}$/.test(otp) || newPassword.length < 8 || newPassword.length > 128) {
      return reply(400, { error: "invalid_reset_data" });
    }

    const { data: reset, error: resetError } = await db.from("password_reset_codes")
      .select("id,otp_hash,expires_at,attempts")
      .eq("username", username).eq("phone", phone).is("consumed_at", null)
      .order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (resetError || !reset) return reply(400, { error: "invalid_or_expired_code" });

    const attempts = Number(reset.attempts ?? 0) + 1;
    await db.from("password_reset_codes").update({ attempts }).eq("id", reset.id);
    if (attempts > 5 || new Date(reset.expires_at).getTime() < Date.now()) {
      return reply(400, { error: "invalid_or_expired_code" });
    }

    const suppliedHash = await hmac(username + ":" + phone + ":" + otp, otpPepper);
    if (suppliedHash !== reset.otp_hash) return reply(400, { error: "invalid_or_expired_code" });

    const passwordHash = await sha256(newPassword);
    const { error: updateError } = await db.from("profiles")
      .update({ password: passwordHash }).eq("username", username).eq("phone", phone);
    if (updateError) return reply(503, { error: "temporarily_unavailable" });

    await db.from("password_reset_codes").update({ consumed_at: new Date().toISOString() }).eq("id", reset.id);
    return reply(200, { ok: true, message: "رمز عبور با موفقیت تغییر کرد. اکنون وارد شوید." });
  }

  return reply(400, { error: "unknown_action" });
});
