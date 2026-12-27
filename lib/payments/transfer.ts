/**
 * Where students send money for a manual payment. Set in the hosting environment variables (never in code):
 *   PAY_INSTAPAY_ADDRESS  InstaPay address, for example name@instapay
 *   PAY_INSTAPAY_LINK     optional https://ipn.eg/... payment link from the InstaPay app
 *   PAY_WALLET_NUMBER     mobile wallet number (Vodafone Cash, Orange Cash, Etisalat Cash, WE Pay)
 *   PAY_ACCOUNT_NAME      the name the student should see on the transfer
 * InstaPay is offered only with an address or a link; the wallet only with a number.
 */
export type TransferDetails = {
  instapayAddress: string | null;
  instapayLink: string | null;
  walletNumber: string | null;
  accountName: string | null;
};

export const MANUAL_METHODS = ["instapay", "wallet"] as const;
export type ManualMethod = (typeof MANUAL_METHODS)[number];
export const isManual = (method: string | null | undefined): method is ManualMethod => (MANUAL_METHODS as readonly string[]).includes(method ?? "");

const clean = (value: string | undefined, max: number) => {
  const text = (value ?? "").trim();
  return text && text.length <= max ? text : null;
};

export function transferDetails(env: Record<string, string | undefined> = process.env): TransferDetails {
  const link = clean(env.PAY_INSTAPAY_LINK, 300);
  return {
    instapayAddress: clean(env.PAY_INSTAPAY_ADDRESS, 100),
    // Only an https link on InstaPay's own domains is shown as a button.
    instapayLink: link && /^https:\/\/(ipn\.eg|(www\.)?instapay\.eg)\//i.test(link) ? link : null,
    walletNumber: clean(env.PAY_WALLET_NUMBER, 20)?.replace(/[^\d+]/g, "") || null,
    accountName: clean(env.PAY_ACCOUNT_NAME, 100),
  };
}

/** Manual methods students can use now. Empty until the details and the server key are set. */
export function manualMethods(env: Record<string, string | undefined> = process.env): ManualMethod[] {
  if (!env.SUPABASE_SERVICE_ROLE_KEY || !env.NEXT_PUBLIC_SUPABASE_URL) return [];
  const details = transferDetails(env);
  return MANUAL_METHODS.filter(method => method === "instapay" ? !!(details.instapayAddress || details.instapayLink) : !!details.walletNumber);
}

/** Short code the student writes in the transfer note, so the admin can match the transfer. */
export const paymentCode = (id: string) => `BA-${id.replace(/-/g, "").slice(0, 8).toUpperCase()}`;

export const RECEIPT_BUCKET = "payment-receipts";
export const MAX_RECEIPT_BYTES = 5 * 1024 * 1024;
const CONTENT_TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", pdf: "application/pdf" } as const;
export type ReceiptType = keyof typeof CONTENT_TYPES;
export const receiptContentType = (ext: ReceiptType) => CONTENT_TYPES[ext];

/** Reads the file's first bytes; the browser's file type and name are not trusted. */
export function sniffReceipt(bytes: Uint8Array): ReceiptType | null {
  if (bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46 && bytes[4] === 0x2d) return "pdf";
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46
    && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return "webp";
  return null;
}
