import { createHmac, timingSafeEqual } from "node:crypto";

// Kashier hosted checkout (payment sessions). Keys come from environment variables only.
// Docs: https://developers.kashier.io/docs/accept-payments/payment-sessions
type KashierConfig = { merchantId: string; apiKey: string; secretKey: string; live: boolean; allowedMethods?: string };

export function kashierConfig(): KashierConfig | null {
  const merchantId = process.env.KASHIER_MERCHANT_ID?.trim();
  const apiKey = process.env.KASHIER_API_KEY?.trim();
  const secretKey = process.env.KASHIER_SECRET_KEY?.trim();
  if (!merchantId || !apiKey || !secretKey) return null;
  const live = process.env.KASHIER_MODE === "live";
  // Live keys must be used with live mode and test keys with test mode.
  if (live !== secretKey.startsWith("ksk_live_") && /^ksk_(test|live)_/.test(secretKey)) return null;
  const allowedMethods = process.env.KASHIER_ALLOWED_METHODS?.trim() || undefined;
  return { merchantId, apiKey, secretKey, live, allowedMethods };
}

const apiBase = (config: KashierConfig) => config.live ? "https://api.kashier.io" : "https://test-api.kashier.io";

export async function createKashierSession(input: {
  order: string; amount: number; email: string; customerId: string;
  redirectUrl: string; webhookUrl: string; locale: "en" | "ar"; description: string;
}) {
  const config = kashierConfig();
  if (!config) throw new Error("Kashier is not configured");
  const body: Record<string, unknown> = {
    merchantId: config.merchantId,
    amount: input.amount.toFixed(2),
    currency: "EGP",
    order: input.order,
    merchantRedirect: input.redirectUrl,
    serverWebhook: input.webhookUrl,
    expireAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    maxFailureAttempts: 3,
    paymentType: "credit",
    type: "one-time",
    display: input.locale,
    description: input.description,
    customer: { email: input.email, reference: input.customerId },
    interactionSource: "ECOMMERCE",
    enable3DS: true,
    brandColor: "#0f766e",
  };
  // Without allowedMethods Kashier offers every method enabled on the account (cards, wallets, InstaPay…).
  if (config.allowedMethods) body.allowedMethods = config.allowedMethods;
  const response = await fetch(`${apiBase(config)}/v3/payment/sessions`, {
    method: "POST",
    headers: { Authorization: config.secretKey, "api-key": config.apiKey, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Kashier session failed (${response.status})`);
  const payload = await response.json() as { sessionId?: string; sessionUrl?: string };
  if (!payload.sessionId || !payload.sessionUrl) throw new Error("Invalid Kashier session response");
  const url = new URL(payload.sessionUrl);
  if (url.protocol !== "https:" || !(url.hostname === "kashier.io" || url.hostname.endsWith(".kashier.io"))) {
    throw new Error("Unexpected Kashier checkout host");
  }
  return { sessionId: payload.sessionId, sessionUrl: payload.sessionUrl };
}

export type KashierWebhook = {
  event?: string;
  data?: Record<string, unknown> & { signatureKeys?: string[] };
};

// HMAC-SHA256 over the alphabetically sorted signatureKeys, as key=urlencoded(value) joined by "&",
// keyed with the Payment API Key. https://developers.kashier.io/docs/webhooks
export function validKashierSignature(body: KashierWebhook, header: string | null) {
  const config = kashierConfig();
  const data = body.data;
  if (!config || !data || !Array.isArray(data.signatureKeys) || !header) return false;
  // Every field the webhook acts on must be covered by the signature.
  const keys = data.signatureKeys;
  if (!["amount", "currency", "merchantOrderId", "status"].every(key => keys.includes(key))) return false;
  const payload = [...keys].sort()
    .map(key => `${key}=${encodeURIComponent(String(data[key] ?? ""))}`)
    .join("&");
  const expected = Buffer.from(createHmac("sha256", config.apiKey).update(payload).digest("hex"));
  const actual = Buffer.from(header.trim().toLowerCase());
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}
