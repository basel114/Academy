"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentUser } from "./supabase/server";
import { adminClient } from "./supabase/admin";
import { isAdmin } from "./admin";
import { isManual, manualMethods, RECEIPT_BUCKET, MAX_RECEIPT_BYTES, receiptContentType, sniffReceipt, type ManualMethod } from "./payments/transfer";
import type { ActionState } from "./action-state";

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const OPEN = ["pending", "review", "rejected"];

// The student picks InstaPay or a wallet. One open manual payment per student and course is reused.
export async function startManualPayment(slug: string, method: ManualMethod): Promise<ActionState> {
  const user = await currentUser();
  const path = `/courses/${encodeURIComponent(slug)}`;
  if (!user) redirect(`/login?next=${encodeURIComponent(path)}`);
  const admin = adminClient();
  if (!admin || !isManual(method) || !manualMethods().includes(method)) return { error: "paymentsOff" };

  const { data: course, error } = await admin.from("courses").select("id, price, price_egp").eq("slug", slug).maybeSingle();
  if (error || !course) return { error: "error" };
  const amount = Number(course.price_egp);
  if (!(Number(course.price) > 0) || !Number.isFinite(amount) || amount <= 0) return { error: "paymentsOff" };

  const { data: enrolled } = await admin.from("enrollments").select("id").eq("user_id", user.id).eq("course_id", course.id).maybeSingle();
  if (enrolled) redirect("/my-courses");

  const { data: open, error: openError } = await admin.from("payments").select("id, status, provider")
    .eq("user_id", user.id).eq("course_id", course.id).in("provider", ["instapay", "wallet"]).in("status", OPEN)
    .order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (openError) return { error: "error" };
  let id = open?.id as string | undefined;
  if (open && open.status !== "review") {
    // Switch method (and keep the course price current) while no receipt is waiting for review.
    const { error: updateError } = await admin.from("payments").update({ provider: method, method, amount }).eq("id", open.id).in("status", ["pending", "rejected"]);
    if (updateError) return { error: "error" };
  }
  if (!id) {
    const { data: payment, error: insertError } = await admin.from("payments")
      .insert({ user_id: user.id, course_id: course.id, amount, currency: "EGP", provider: method, method })
      .select("id").single();
    if (insertError || !payment) return { error: "error" };
    id = payment.id;
  }
  redirect(`/payments/manual/${id}`);
}

// The student uploads a photo or PDF of the transfer. The admin then confirms or rejects it.
export async function uploadReceipt(paymentId: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const user = await currentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/payments/manual/${paymentId}`)}`);
  const admin = adminClient();
  if (!admin) return { error: "paymentsOff" };
  if (!uuid.test(paymentId)) return { error: "error" };

  const { data: payment, error } = await admin.from("payments").select("id, status, provider, receipt_path")
    .eq("id", paymentId).eq("user_id", user.id).maybeSingle();
  if (error || !payment || !isManual(payment.provider)) return { error: "error" };
  if (!OPEN.includes(payment.status)) return { error: "receiptClosed" };

  const file = form.get("receipt");
  if (!(file instanceof File) || file.size === 0) return { error: "receiptMissing" };
  if (file.size > MAX_RECEIPT_BYTES) return { error: "receiptTooBig" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const ext = sniffReceipt(bytes);
  if (!ext) return { error: "receiptType" };
  const ref = String(form.get("ref") ?? "").trim().slice(0, 100) || null;

  const path = `${user.id}/${payment.id}/${crypto.randomUUID()}.${ext}`;
  const { error: uploadError } = await admin.storage.from(RECEIPT_BUCKET).upload(path, bytes, { contentType: receiptContentType(ext), upsert: false });
  if (uploadError) return { error: "error" };

  const { data: updated, error: updateError } = await admin.from("payments")
    .update({ status: "review", receipt_path: path, receipt_at: new Date().toISOString(), payer_ref: ref, review_note: null })
    .eq("id", payment.id).in("status", OPEN).select("id");
  if (updateError || !updated?.length) {
    await admin.storage.from(RECEIPT_BUCKET).remove([path]);
    return { error: updateError ? "error" : "receiptClosed" };
  }
  if (payment.receipt_path) await admin.storage.from(RECEIPT_BUCKET).remove([payment.receipt_path]);
  revalidatePath(`/payments/manual/${payment.id}`);
  revalidatePath("/my-courses");
  revalidatePath("/admin");
  return { notice: "receiptSent" };
}

async function reviewer() {
  if (!await isAdmin()) throw new Error("Not allowed");
  const admin = adminClient();
  if (!admin) throw new Error("Service key missing");
  return admin;
}

// Admin confirms the transfer arrived: the payment is marked paid and the course unlocks.
export async function confirmManualPayment(paymentId: string) {
  const admin = await reviewer();
  if (!uuid.test(paymentId)) throw new Error("Bad payment");
  const { data: payment, error } = await admin.from("payments").select("id, user_id, course_id, status, provider")
    .eq("id", paymentId).maybeSingle();
  if (error || !payment || !isManual(payment.provider)) throw new Error("Payment not found");
  if (payment.status !== "paid") {
    const { data: updated, error: updateError } = await admin.from("payments")
      .update({ status: "paid", paid_at: new Date().toISOString(), reviewed_at: new Date().toISOString(), review_note: null })
      .eq("id", payment.id).eq("status", "review").select("id");
    if (updateError) throw new Error("Could not confirm");
    if (!updated?.length) throw new Error("Payment is not waiting for review");
  }
  const { error: enrollError } = await admin.from("enrollments")
    .upsert({ user_id: payment.user_id, course_id: payment.course_id }, { onConflict: "user_id,course_id", ignoreDuplicates: true });
  if (enrollError) throw new Error("Could not unlock the course");
  revalidatePath("/admin");
  revalidatePath("/my-courses");
  revalidatePath(`/payments/manual/${payment.id}`);
}

// Admin couldn't match the transfer. The student sees the note and can upload another receipt.
export async function rejectManualPayment(paymentId: string, form: FormData) {
  const admin = await reviewer();
  if (!uuid.test(paymentId)) throw new Error("Bad payment");
  const note = String(form.get("note") ?? "").trim().slice(0, 300) || null;
  const { error } = await admin.from("payments")
    .update({ status: "rejected", review_note: note, reviewed_at: new Date().toISOString() })
    .eq("id", paymentId).eq("status", "review").in("provider", ["instapay", "wallet"]);
  if (error) throw new Error("Could not reject");
  revalidatePath("/admin");
  revalidatePath(`/payments/manual/${paymentId}`);
}
