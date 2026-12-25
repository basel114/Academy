"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { currentUser } from "./supabase/server";
import { adminClient } from "./supabase/admin";
import { createKashierSession, kashierConfig } from "./payments/kashier";
import { getLocale } from "./i18n";
import { isAdmin } from "./admin";
import type { ActionState } from "./action-state";

async function siteOrigin() {
  const configured = process.env.SITE_URL?.trim();
  const raw = configured || (await headers()).get("origin");
  if (!raw) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.hostname !== "localhost") return null;
    return url.origin;
  } catch {
    return null;
  }
}

// Starts a Kashier hosted checkout for a paid course. Access is granted only by the verified webhook.
export async function startPayment(slug: string): Promise<ActionState> {
  const user = await currentUser();
  const path = `/courses/${encodeURIComponent(slug)}`;
  if (!user) redirect(`/login?next=${encodeURIComponent(path)}`);
  const admin = adminClient();
  const origin = await siteOrigin();
  const kashier = kashierConfig();
  if (!admin || !kashier || !origin || !user.email) return { error: "paymentsOff" };
  // Test mode is for admins only: Kashier's test card is public and would unlock the course for free.
  if (!kashier.live && !await isAdmin()) return { error: "paymentsOff" };

  const { data: course, error } = await admin.from("courses").select("id, title, price, price_egp").eq("slug", slug).maybeSingle();
  if (error || !course) return { error: "error" };
  const amount = Number(course.price_egp);
  if (!(Number(course.price) > 0) || !Number.isFinite(amount) || amount <= 0) return { error: "paymentsOff" };

  const { data: enrolled } = await admin.from("enrollments").select("id").eq("user_id", user.id).eq("course_id", course.id).maybeSingle();
  if (enrolled) redirect("/my-courses");

  const { data: payment, error: insertError } = await admin.from("payments")
    .insert({ user_id: user.id, course_id: course.id, amount, currency: "EGP" })
    .select("id").single();
  if (insertError || !payment) return { error: "error" };

  let sessionUrl: string;
  try {
    const session = await createKashierSession({
      order: payment.id,
      amount,
      email: user.email,
      customerId: user.id,
      redirectUrl: `${origin}/payments/return?payment=${payment.id}`,
      webhookUrl: `${origin}/api/payments/kashier`,
      locale: await getLocale(),
      description: `Basel Academy: ${course.title}`,
    });
    const { error: updateError } = await admin.from("payments").update({ provider_session_id: session.sessionId }).eq("id", payment.id);
    if (updateError) throw updateError;
    sessionUrl = session.sessionUrl;
  } catch {
    await admin.from("payments").update({ status: "failed" }).eq("id", payment.id).eq("status", "pending");
    return { error: "error" };
  }
  redirect(sessionUrl);
}
