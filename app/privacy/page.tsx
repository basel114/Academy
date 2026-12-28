import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/InfoPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy", description: `How ${site.name} handles your data.`, alternates: { canonical: "/privacy" } };

export default function Privacy() {
  return <InfoPage
    en={{ title: "Privacy policy", intro: "What we collect, why, and how to reach us about it.", sections: [
      { heading: "What we collect", body: <p>When you create an account we store your name, email address and the courses you book. Accounts and bookings are stored with our database provider, Supabase.</p> },
      { heading: "Cookies", body: <p>We use cookies to keep you signed in and to remember your language and color theme. We do not use advertising cookies.</p> },
      { heading: "Your choices", body: <p>You can update your profile at any time. To delete your account and data, <Link href="/contact">contact us</Link>.</p> },
    ] }}
    ar={{ title: "سياسة الخصوصية", intro: "ما نجمعه ولماذا وكيف تتواصل معنا بشأنه.", sections: [
      { heading: "ما نجمعه", body: <p>عند إنشاء حساب نحفظ اسمك وبريدك الإلكتروني والدورات التي تحجزها، لدى مزوّد قاعدة البيانات Supabase.</p> },
      { heading: "ملفات تعريف الارتباط", body: <p>نستخدمها لإبقائك مسجّل الدخول ولتذكّر اللغة والمظهر. لا نستخدم ملفات إعلانية.</p> },
      { heading: "خياراتك", body: <p>يمكنك تعديل ملفك في أي وقت. لحذف حسابك وبياناتك <Link href="/contact">تواصل معنا</Link>.</p> },
    ] }}
  />;
}
