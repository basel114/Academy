import { adminClient } from "@/lib/supabase/admin";
import { validKashierSignature, type KashierWebhook } from "@/lib/payments/kashier";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Kashier server webhook. The signature (HMAC with the Payment API Key) proves the call came from Kashier;
// the order, amount and currency must also match the pending payment before the course is unlocked.
export async function POST(request: Request) {
  const admin = adminClient();
  if (!admin) return new Response(null, { status: 503 });
  let body: KashierWebhook;
  try {
    body = await request.json() as KashierWebhook;
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!validKashierSignature(body, request.headers.get("x-kashier-signature"))) return new Response(null, { status: 401 });
  if (body.event !== "pay" || !body.data) return new Response(null, { status: 200 });

  const data = body.data;
  const paymentId = String(data.merchantOrderId ?? "");
  if (!uuid.test(paymentId)) return new Response(null, { status: 200 });
  const { data: payment, error } = await admin.from("payments")
    .select("id, user_id, course_id, amount, currency, status").eq("id", paymentId).maybeSingle();
  if (error) return new Response(null, { status: 500 });
  if (!payment) return new Response(null, { status: 200 });
  const enroll = () => admin.from("enrollments")
    .upsert({ user_id: payment.user_id, course_id: payment.course_id }, { onConflict: "user_id,course_id", ignoreDuplicates: true });
  if (payment.status === "paid") {
    // A retry after the enrollment write failed must still unlock the course.
    const { error: retryError } = await enroll();
    return new Response(null, { status: retryError ? 500 : 409 });
  }

  const status = String(data.status ?? "").toUpperCase();
  const transactionId = data.transactionId ? String(data.transactionId) : null;
  const method = data.method ? String(data.method) : null;
  if (status === "FAILURE") {
    await admin.from("payments").update({ status: "failed", provider_transaction_id: transactionId, method })
      .eq("id", payment.id).eq("status", "pending");
    return new Response(null, { status: 200 });
  }
  if (status !== "SUCCESS") return new Response(null, { status: 200 });

  const paidMinor = Math.round(Number(data.amount) * 100);
  const expectedMinor = Math.round(Number(payment.amount) * 100);
  if (paidMinor !== expectedMinor || String(data.currency ?? "").toUpperCase() !== payment.currency) {
    return new Response(null, { status: 400 });
  }

  const { error: updateError } = await admin.from("payments")
    .update({ status: "paid", paid_at: new Date().toISOString(), provider_transaction_id: transactionId, method })
    .eq("id", payment.id).in("status", ["pending", "failed"]);
  if (updateError) return new Response(null, { status: 500 });
  const { error: enrollError } = await enroll();
  if (enrollError) return new Response(null, { status: 500 });
  return new Response(null, { status: 200 });
}
