// Ready-made messages the admin sends a student about a manual (InstaPay / wallet) payment.
// Arabic first, then English, because the site doesn't store which language a student uses.
export type MessageKind = "pending" | "review" | "paid" | "rejected";

type Input = {
  kind: MessageKind;
  name: string | null;
  courseAr: string;
  courseEn: string;
  amountAr: string;
  amountEn: string;
  method: "instapay" | "wallet";
  code: string;
  paymentLink: string;
  coursesLink: string;
  note: string | null;
};

export function studentMessage(input: Input): { subject: string; body: string } {
  const { kind, courseAr, courseEn, amountAr, amountEn, code, paymentLink, coursesLink } = input;
  const name = input.name?.trim();
  const methodAr = input.method === "wallet" ? "المحفظة الإلكترونية" : "إنستاباي";
  const methodEn = input.method === "wallet" ? "mobile wallet" : "InstaPay";
  const note = input.note?.trim();
  const helloAr = name ? `أهلًا ${name}،` : "أهلًا،";
  const helloEn = name ? `Hi ${name},` : "Hi,";
  const signAr = "فريق Basel Academy";
  const signEn = "The Basel Academy team";

  const parts: Record<MessageKind, { subject: string; ar: string; en: string }> = {
    pending: {
      subject: `كمّل دفع كورس ${courseAr} | Complete your payment for ${courseEn}`,
      ar: `شفنا إنك بدأت تدفع كورس ${courseAr} بـ${amountAr} عن طريق ${methodAr}. لو حوّلت خلاص، ارفع صورة التحويل من اللينك ده علشان نأكد الدفع ونفتحلك الكورس:\n${paymentLink}\n\nلو لسه ما حوّلتش، هتلاقي بيانات التحويل في نفس الصفحة، واكتب الكود ${code} في ملاحظة التحويل.`,
      en: `You started paying for ${courseEn} (${amountEn}) by ${methodEn}. If you've already sent the transfer, please upload a photo of it here so we can confirm it and unlock your course:\n${paymentLink}\n\nIf you haven't sent it yet, the transfer details are on the same page. Please write ${code} in the transfer note.`,
    },
    review: {
      subject: `استلمنا إيصال كورس ${courseAr} | We got your receipt for ${courseEn}`,
      ar: `استلمنا صورة التحويل لكورس ${courseAr}، وبنراجعها دلوقتي. هنفتحلك الكورس أول ما نأكد التحويل، وهنبلغك.`,
      en: `We received your transfer receipt for ${courseEn} and we're checking it now. We'll unlock your course as soon as the transfer is confirmed and let you know.`,
    },
    paid: {
      subject: `كورس ${courseAr} اتفتحلك | ${courseEn} is unlocked`,
      ar: `اتأكدنا من التحويل، وكورس ${courseAr} اتفتحلك. تقدر تبدأ من هنا:\n${coursesLink}\n\nبالتوفيق!`,
      en: `Your transfer is confirmed and ${courseEn} is now unlocked. You can start here:\n${coursesLink}`,
    },
    rejected: {
      subject: `محتاجين إيصال تاني لكورس ${courseAr} | We need another receipt for ${courseEn}`,
      ar: `معرفناش نأكد التحويل لكورس ${courseAr}.${note ? ` السبب: ${note}` : ""}\nراجع التحويل وارفع الإيصال تاني من هنا:\n${paymentLink}`,
      en: `We couldn't confirm your transfer for ${courseEn}.${note ? ` Reason: ${note}` : ""}\nPlease check the transfer and upload the receipt again here:\n${paymentLink}`,
    },
  };
  const part = parts[kind];
  return {
    subject: part.subject,
    body: `${helloAr}\n\n${part.ar}\n\nلو عندك أي سؤال، رد على الرسالة دي.\n${signAr}\n\n---\n\n${helloEn}\n\n${part.en}\n\nIf you have any questions, just reply to this message.\n${signEn}`,
  };
}

export const mailtoLink = (email: string, subject: string, body: string) =>
  `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

export const whatsappShareLink = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
