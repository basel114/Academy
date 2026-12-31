import { notFound, redirect } from "next/navigation";
import { confirmStudentEmail, isAdmin } from "@/lib/admin";
import { confirmManualPayment, rejectManualPayment } from "@/lib/manual-payment-actions";
import { paymentCode, RECEIPT_BUCKET } from "@/lib/payments/transfer";
import { mailtoLink, studentMessage, whatsappShareLink, type MessageKind } from "@/lib/payments/student-messages";
import { CopyText } from "@/components/CopyText";
import { absolute } from "@/lib/site";
import { adminClient } from "@/lib/supabase/admin";
import { currentUser } from "@/lib/supabase/server";
import { getLocale } from "@/lib/i18n";
import { messages } from "@/lib/messages";

export const dynamic = "force-dynamic";

type PaymentRow = { id: string; user_id: string; amount: number; status: string; method: string | null; created_at: string; course: { title: string } | null };
type ReviewRow = { id: string; user_id: string; amount: number; provider: string; payer_ref: string | null; receipt_path: string | null; receipt_at: string | null; course: { title: string } | null };
type FollowRow = { id: string; user_id: string; amount: number; provider: string; status: MessageKind; review_note: string | null; created_at: string; course: { title: string; title_ar: string } | null };
type EnrollmentRow = { id: string; user_id: string; created_at: string; course: { title: string } | null };

export default async function AdminPage() {
  const user = await currentUser();
  if (!user) redirect("/login?next=%2Fadmin");
  if (!await isAdmin()) notFound();
  const locale = await getLocale();
  const t = messages[locale];
  const admin = adminClient();
  if (!admin) return <section className="wrap section page"><div className="empty"><h1>{t.adminTitle}</h1><p>{t.adminNoKey}</p></div></section>;

  const recent = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString();
  const [users, enrollments, payments, reviews, follow] = await Promise.all([
    admin.auth.admin.listUsers({ page: 1, perPage: 200 }),
    admin.from("enrollments").select("id, user_id, created_at, course:courses(title)").order("created_at", { ascending: false }).limit(200).returns<EnrollmentRow[]>(),
    admin.from("payments").select("id, user_id, amount, status, method, created_at, course:courses(title)").order("created_at", { ascending: false }).limit(200).returns<PaymentRow[]>(),
    admin.from("payments").select("id, user_id, amount, provider, payer_ref, receipt_path, receipt_at, course:courses(title)").eq("status", "review").order("receipt_at", { ascending: true }).limit(100).returns<ReviewRow[]>(),
    // Manual payments to follow up: still open, or confirmed in the last 14 days.
    admin.from("payments").select("id, user_id, amount, provider, status, review_note, created_at, course:courses(title, title_ar)")
      .in("provider", ["instapay", "wallet"]).or(`status.in.(pending,review,rejected),and(status.eq.paid,paid_at.gte.${recent})`)
      .order("created_at", { ascending: false }).limit(100).returns<FollowRow[]>(),
  ]);
  if (users.error || enrollments.error || payments.error || reviews.error || follow.error) throw new Error("Admin data unavailable");
  const followIds = [...new Set(follow.data.map(item => item.user_id))];
  const { data: names } = followIds.length ? await admin.from("profiles").select("id, full_name").in("id", followIds) : { data: [] };
  const fullNames = new Map((names ?? []).map(item => [item.id as string, (item.full_name as string | null) ?? null]));
  const plain = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
  const moneyEn = new Intl.NumberFormat("en", { style: "currency", currency: "EGP", maximumFractionDigits: 0 });
  const statusLabel: Record<MessageKind, string> = { pending: t.followPending, review: t.followReview, paid: t.followPaid, rejected: t.followRejected };
  const receiptPaths = reviews.data.flatMap(item => item.receipt_path ? [item.receipt_path] : []);
  // Receipts sit in a private bucket; links last 30 minutes and only admins see them.
  const signed = receiptPaths.length ? await admin.storage.from(RECEIPT_BUCKET).createSignedUrls(receiptPaths, 30 * 60) : null;
  const receiptUrls = new Map((signed?.data ?? []).flatMap(item => item.path && item.signedUrl ? [[item.path, item.signedUrl] as const] : []));
  const emails = new Map(users.data.users.map(item => [item.id, item.email ?? "—"]));
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Cairo" });
  const money = new Intl.NumberFormat(locale, { style: "currency", currency: "EGP" });

  return <section className="wrap section page stack">
    <div className="page-head"><h1>{t.adminTitle}</h1></div>

    <h2>{t.adminReview} ({reviews.data.length})</h2>
    <p>{t.adminReviewHelp}</p>
    {reviews.data.length ? <div className="admin-table admin-review"><table>
      <thead><tr><th>{t.email}</th><th>{t.courses}</th><th>{t.adminAmount}</th><th>{t.adminMethod}</th><th>{t.adminCode}</th><th>{t.adminRef}</th><th>{t.adminReceipt}</th><th>{t.adminDate}</th><th></th></tr></thead>
      <tbody>{reviews.data.map(item => {
        const url = item.receipt_path ? receiptUrls.get(item.receipt_path) : undefined;
        return <tr key={item.id}>
          <td><bdi>{emails.get(item.user_id) ?? "—"}</bdi></td><td>{item.course?.title ?? "—"}</td>
          <td>{money.format(Number(item.amount))}</td>
          <td>{item.provider === "wallet" ? t.methodWallet : t.methodInstapay}</td>
          <td><bdi dir="ltr">{paymentCode(item.id)}</bdi></td>
          <td><bdi dir="auto">{item.payer_ref ?? "—"}</bdi></td>
          <td>{url ? <a className="text-link" href={url} target="_blank" rel="noopener noreferrer">{t.adminOpenReceipt}</a> : "—"}</td>
          <td>{item.receipt_at ? date.format(new Date(item.receipt_at)) : "—"}</td>
          <td><div className="stack">
            <form action={confirmManualPayment.bind(null, item.id)}><button className="button primary">{t.adminApprove}</button></form>
            <form action={rejectManualPayment.bind(null, item.id)}><input name="note" maxLength={300} placeholder={t.adminRejectNote} aria-label={t.adminRejectNote} dir="auto"/><button className="button outline">{t.adminReject}</button></form>
          </div></td>
        </tr>;
      })}</tbody>
    </table></div> : <p>{t.adminReviewEmpty}</p>}

    <h2>{t.followTitle} ({follow.data.length})</h2>
    <p>{t.followHelp}</p>
    {follow.data.length ? <div className="admin-table admin-review"><table>
      <thead><tr><th>{t.email}</th><th>{t.courses}</th><th>{t.adminAmount}</th><th>{t.adminStatus}</th><th>{t.adminDate}</th><th>{t.followMessage}</th></tr></thead>
      <tbody>{follow.data.map(item => {
        const email = emails.get(item.user_id);
        const message = studentMessage({
          kind: item.status,
          name: fullNames.get(item.user_id) ?? null,
          courseAr: item.course?.title_ar ?? item.course?.title ?? "",
          courseEn: item.course?.title ?? "",
          amountAr: `${plain.format(Number(item.amount))} جنيه`,
          amountEn: moneyEn.format(Number(item.amount)),
          method: item.provider === "wallet" ? "wallet" : "instapay",
          code: paymentCode(item.id),
          paymentLink: absolute(`/payments/manual/${item.id}`),
          coursesLink: absolute("/my-courses"),
          note: item.review_note,
        });
        return <tr key={item.id}>
          <td><bdi>{email ?? "—"}</bdi></td><td>{item.course?.title ?? "—"}</td>
          <td>{money.format(Number(item.amount))} · {item.provider === "wallet" ? t.methodWallet : t.methodInstapay}</td>
          <td>{statusLabel[item.status] ?? item.status}</td>
          <td>{date.format(new Date(item.created_at))}</td>
          <td><div className="follow-actions">
            {email && email !== "—" && <a className="button primary" href={mailtoLink(email, message.subject, message.body)}>{t.followEmail}</a>}
            <a className="button outline" href={whatsappShareLink(message.body)} target="_blank" rel="noopener noreferrer">{t.followWhatsapp}</a>
            <CopyText text={message.body} label={t.followCopy} done={t.followCopied}/>
          </div></td>
        </tr>;
      })}</tbody>
    </table></div> : <p>{t.followEmpty}</p>}

    <h2>{t.adminStudents} ({users.data.users.length})</h2>
    <div className="admin-table"><table>
      <thead><tr><th>{t.email}</th><th>{t.adminJoined}</th><th>{t.adminConfirmed}</th></tr></thead>
      <tbody>{users.data.users.map(item => <tr key={item.id}>
        <td><bdi>{item.email}</bdi></td>
        <td>{date.format(new Date(item.created_at))}</td>
        <td>{item.email_confirmed_at ? t.adminYes : <form action={confirmStudentEmail.bind(null, item.id)}><button className="button outline">{t.adminConfirm}</button></form>}</td>
      </tr>)}</tbody>
    </table></div>

    <h2>{t.adminPayments} ({payments.data.length})</h2>
    <div className="admin-table"><table>
      <thead><tr><th>{t.email}</th><th>{t.courses}</th><th>{t.adminAmount}</th><th>{t.adminStatus}</th><th>{t.adminDate}</th></tr></thead>
      <tbody>{payments.data.map(item => <tr key={item.id}>
        <td><bdi>{emails.get(item.user_id) ?? "—"}</bdi></td><td>{item.course?.title ?? "—"}</td>
        <td>{money.format(Number(item.amount))}{item.method ? ` · ${item.method}` : ""}</td>
        <td>{item.status}</td><td>{date.format(new Date(item.created_at))}</td>
      </tr>)}</tbody>
    </table></div>

    <h2>{t.adminEnrollments} ({enrollments.data.length})</h2>
    <div className="admin-table"><table>
      <thead><tr><th>{t.email}</th><th>{t.courses}</th><th>{t.adminDate}</th></tr></thead>
      <tbody>{enrollments.data.map(item => <tr key={item.id}>
        <td><bdi>{emails.get(item.user_id) ?? "—"}</bdi></td><td>{item.course?.title ?? "—"}</td><td>{date.format(new Date(item.created_at))}</td>
      </tr>)}</tbody>
    </table></div>
  </section>;
}
