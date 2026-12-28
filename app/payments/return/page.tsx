import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckCircle2, Clock3, XCircle } from "lucide-react";
import { currentUser, supabase } from "@/lib/supabase/server";
import { getLocale } from "@/lib/i18n";
import { messages } from "@/lib/messages";

export const dynamic = "force-dynamic";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// The browser return from Kashier is never trusted: this page only shows what the verified webhook recorded.
export default async function PaymentReturn({ searchParams }: { searchParams: Promise<{ payment?: string }> }) {
  const [{ payment: id }, locale, user, client] = await Promise.all([searchParams, getLocale(), currentUser(), supabase()]);
  const t = messages[locale];
  if (!user || !client) redirect("/login?next=%2Fmy-courses");
  const { data } = id && uuid.test(id)
    ? await client.from("payments").select("status, course:courses(slug)").eq("id", id).eq("user_id", user.id)
      .maybeSingle<{ status: "pending" | "paid" | "failed"; course: { slug: string } | null }>()
    : { data: null };
  const status = data?.status ?? "failed";
  const Icon = status === "paid" ? CheckCircle2 : status === "pending" ? Clock3 : XCircle;
  const text = { paid: t.paymentPaid, pending: t.paymentPending, failed: t.paymentFailed }[status];
  return <section className="wrap section page"><div className="empty">
    <Icon size={34} aria-hidden="true"/>
    <h1>{text}</h1>
    {status === "pending" && <p>{t.paymentPendingHelp}</p>}
    <div className="lesson-links">
      {status === "pending" && id && <Link className="button outline" href={`/payments/return?payment=${id}`}>{t.refresh}</Link>}
      <Link className="button primary" href={status === "paid" ? "/my-courses" : data?.course ? `/courses/${data.course.slug}` : "/courses"}>
        {status === "paid" ? t.my : t.courses}
      </Link>
    </div>
  </div></section>;
}
