import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/InfoPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of use", description: `Terms for using ${site.name}.`, alternates: { canonical: "/terms" } };

export default function Terms() {
  return <InfoPage
    en={{ title: "Terms of use", intro: `These terms apply when you use ${site.url.replace("https://", "")}.`, sections: [
      { heading: "Accounts", body: <p>You need an account to book a course. Keep your password private; you are responsible for activity on your account.</p> },
      { heading: "Bookings and prices", body: <p>Prices are shown in USD on each course page. Booking on the site currently does not collect payment. You can cancel a booking from My Courses and book again later.</p> },
      { heading: "Course materials", body: <p>Videos, slides and worksheets are for your personal learning. Do not resell or republish them without permission.</p> },
      { heading: "Changes", body: <p>We may update courses, prices and these terms. Questions: <Link href="/contact">contact us</Link>. See also our <Link href="/privacy">privacy policy</Link>.</p> },
    ] }}
    ar={{ title: "شروط الاستخدام", intro: "تنطبق هذه الشروط عند استخدامك للموقع.", sections: [
      { heading: "الحسابات", body: <p>تحتاج إلى حساب لحجز دورة. حافظ على سرّية كلمة المرور؛ فأنت مسؤول عن النشاط على حسابك.</p> },
      { heading: "الحجز والأسعار", body: <p>الأسعار معروضة بالدولار الأمريكي في صفحة كل دورة. الحجز عبر الموقع لا يتضمّن الدفع حاليًا، ويمكنك إلغاء الحجز من «دوراتي» ثم الحجز مجددًا لاحقًا.</p> },
      { heading: "مواد الدورات", body: <p>الفيديوهات والشرائح وأوراق العمل لاستخدامك الشخصي في التعلّم، ولا يجوز إعادة بيعها أو نشرها دون إذن.</p> },
      { heading: "التغييرات", body: <p>قد نحدّث الدورات والأسعار وهذه الشروط. للاستفسار: <Link href="/contact">تواصل معنا</Link>. راجع أيضًا <Link href="/privacy">سياسة الخصوصية</Link>.</p> },
    ] }}
  />;
}
