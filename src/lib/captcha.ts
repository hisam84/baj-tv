import { prisma } from "./prisma";

export type CaptchaProvider = "TURNSTILE" | "RECAPTCHA";

export interface CaptchaConfig {
  provider: CaptchaProvider;
  siteKey: string;
  secretKey: string;
  enabled: boolean;
}

export async function getCaptchaConfig(): Promise<CaptchaConfig> {
  const setting = await prisma.siteSetting.findUnique({
    where: { key: "captcha" },
  });

  let saved: Partial<CaptchaConfig> = {};
  if (setting?.value) {
    try {
      saved = JSON.parse(setting.value) as Partial<CaptchaConfig>;
    } catch {
      saved = {};
    }
  }

  const provider: CaptchaProvider =
    saved.provider === "RECAPTCHA" ||
    process.env.NEXT_PUBLIC_CAPTCHA_PROVIDER === "RECAPTCHA"
      ? "RECAPTCHA"
      : "TURNSTILE";

  const siteKey =
    saved.siteKey ||
    (provider === "TURNSTILE"
      ? process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "1x00000000000000000000AA"
      : process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || "");

  const secretKey =
    saved.secretKey ||
    (provider === "TURNSTILE"
      ? process.env.TURNSTILE_SECRET_KEY || "1x0000000000000000000000000000000AA"
      : process.env.RECAPTCHA_SECRET_KEY || "");

  const enabled = saved.enabled !== false;

  return { provider, siteKey, secretKey, enabled };
}

export async function verifyCaptchaToken(
  token: string | undefined | null,
  ip?: string
): Promise<{ ok: boolean; error?: string }> {
  const config = await getCaptchaConfig();
  if (!config.enabled) return { ok: true };

  // Dev test-key fast path for Turnstile official always-pass key
  if (
    config.provider === "TURNSTILE" &&
    config.secretKey === "1x0000000000000000000000000000000AA"
  ) {
    if (token && token.length > 0) return { ok: true };
    if (process.env.NODE_ENV !== "production") return { ok: true };
  }

  if (!token) {
    return { ok: false, error: "Captcha verification is required." };
  }

  try {
    if (config.provider === "TURNSTILE") {
      const body = new URLSearchParams({
        secret: config.secretKey,
        response: token,
        ...(ip ? { remoteip: ip } : {}),
      });
      const res = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body,
        }
      );
      const data = (await res.json()) as { success?: boolean };
      return data.success
        ? { ok: true }
        : { ok: false, error: "Turnstile verification failed." };
    }

    const body = new URLSearchParams({
      secret: config.secretKey,
      response: token,
      ...(ip ? { remoteip: ip } : {}),
    });
    const res = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    });
    const data = (await res.json()) as { success?: boolean; score?: number };
    if (!data.success) {
      return { ok: false, error: "reCAPTCHA verification failed." };
    }
    if (typeof data.score === "number" && data.score < 0.3) {
      return { ok: false, error: "reCAPTCHA score too low." };
    }
    return { ok: true };
  } catch {
    return { ok: false, error: "Captcha service unavailable." };
  }
}
