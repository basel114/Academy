import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, Clock3, ExternalLink, Wallet, XCircle } from "lucide-react";
import { ReceiptForm } from "@/components/Forms";
import { currentUser, supabase } from "@/lib/supabase/server";
import { getLocale } from "@/lib/i18n";
import { formatEgp, messages } from "@/lib/messages";
import { isManual, paymentCode, transferDetails } from "@/lib/payments/transfer";

export const dynamic = "force-dynamic";
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

type Row = {
  id: string; provider: string; amount: number; status: "pending" | "review" | "paid" | "failed" | "rejected";
  review_note: string | null; course: { slug: string; title: string; title_ar: string } | null;
};

// Where the student sends an InstaPay or wallet transfer and uploads the receipt. Only the owner can open it.
export default async function ManualPayment({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, locale, user, client] = await Promise.all([params, getLocale(), currentUser(), supabase()]);
  if (!user || !client) redirect(`/login?next=${encodeURIComponent(`/payments/manual/${id}`)}`);
  if (!uuid.test(id)) notFound();
  const { data: payment } = await client.from("payments")
    .select("id, provider, amount, status, review_note, course:courses(slug, title, title_ar)")
    .eq("id", id).eq("user_id", user.id).maybeSingle<Row>();
  if (!payment || !isManual(payment.provider)) notFound();
  const t = messages[locale];
  const ar = locale === "ar";
  const amount = formatEgp(Number(payment.amount), locale);
  const courseHref = payment.course ? `/courses/${payment.course.slug}` : "/courses";
  const courseTitle = payment.course ? (ar ? payment.course.title_ar : payment.course.title) : "";

  if (payment.status === "paid") return <section className="wrap section page"><div className="empty">
    <CheckCircle2 size={34} aria-hidden="true"/><h1>{t.paymentPaid}</h1>
    <Link className="button primary" href="/my-courses">{t.my}</Link>
  </div></section>;
  if (payment.status === "failed") return <section className="wrap section page"><div className="empty">
    <XCircle size={34} aria-hidden="true"/><h1>{t.paymentFailed}</h1>
    <Link className="button primary" href={courseHref}>{t.courses}</Link>
  </div></section>;

  const wallet = payment.provider === "wallet";
  const details = transferDetails();
  const code = paymentCode(payment.id);
  const rows: { label: string; value: string; ltr?: boolean; hint?: string }[] = [];
  if (wallet && details.walletNumber) rows.push({ label: t.manualWalletNumber, value: details.walletNumber, ltr: true, hint: t.manualWalletHint });
  if (!wallet && details.instapayAddress) rows.push({ label: t.manualInstapayAddress, value: details.instapayAddress, ltr: true });
  const link = !wallet ? details.instapayLink : null;
  const ready = rows.length > 0 || !!link;
  if (ready && details.accountName) rows.push({ label: t.manualAccountName, value: details.accountName });
  const review = payment.status === "review";
  const rejected = payment.status === "rejected";

  return <section className="wrap section page">
    <div className="page-head"><h1>{review ? t.manualReview : wallet ? t.manualTitleWallet : t.manualTitleInstapay}</h1>{courseTitle && <p>{courseTitle}</p>}</div>
    <div className="manual-pay stack">
      {review && <p className="feedback success"><Clock3 size={17} aria-hidden="true"/> {t.manualReviewHelp}</p>}
      {rejected && <div className="feedback danger" role="alert"><strong>{t.manualRejected}</strong>{payment.review_note && <p dir="auto">{payment.review_note}</p>}<p>{t.manualRejectedHelp}</p></div>}
      {!review && (ready
        ? <>
            <p><Wallet size={18} aria-hidden="true"/> {t.manualSteps.replace("{amount}", amount)}</p>
            <dl className="transfer-details">
              <div><dt>{t.manualAmount}</dt><dd><strong>{amount}</strong></dd></div>
              {rows.map(row => <div key={row.label}><dt>{row.label}</dt><dd><bdi dir={row.ltr ? "ltr" : "auto"}>{row.value}</bdi>{row.hint && <small>{row.hint}</small>}</dd></div>)}
              <div><dt>{t.manualCode}</dt><dd><bdi dir="ltr"><strong>{code}</strong></bdi></dd></div>
            </dl>
            {link && <a className="button outline" href={link} target="_blank" rel="noopener noreferrer"><ExternalLink size={16} aria-hidden="true"/> {t.manualOpenLink}</a>}
          </>
        : <p className="feedback">{t.manualNoDetails}</p>)}
      {(ready || review) && <ReceiptForm paymentId={payment.id} replacing={review} locale={locale}/>}
      {!review && <Link className="text-link" href={courseHref}>{t.manualOtherWay}</Link>}
    </div>
  </section>;
}
