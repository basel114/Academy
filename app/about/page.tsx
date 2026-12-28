import type { Metadata } from "next";
import Link from "next/link";
import InfoPage from "@/components/InfoPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "About", description: `About ${site.name}: practical, bilingual courses in AI tools and programming by ${site.founder.name}.`, alternates: { canonical: "/about" } };

export default function About() {
  return <InfoPage
    en={{ title: `About ${site.name}`, intro: "Practical courses in AI tools and programming, in English and Arabic.", sections: [
      { heading: "What we teach", body: <p>{site.name} follows one path from AI user to developer: using AI assistants for everyday work, prompt design, Python, TypeScript, and building AI-powered apps. Every course is built around exercises grounded in real tasks.</p> },
      { heading: "Who teaches", body: <p>Courses are created and taught by {site.founder.name}. See more of his work at <a href={site.founder.url}>{site.founder.url.replace("https://", "")}</a>.</p> },
      { heading: "How it works", body: <p>Browse the <Link href="/courses">course catalog</Link>, preview free lessons, and book a course with a free account. Questions? <Link href="/contact">Contact us</Link>.</p> },
    ] }}
    ar={{ title: `عن ${site.nameAr}`, intro: "دورات عملية في أدوات الذكاء الاصطناعي والبرمجة، بالعربية والإنجليزية.", sections: [
      { heading: "ماذا نعلّم", body: <p>نتّبع مسارًا واحدًا من مستخدم للذكاء الاصطناعي إلى مطوّر: استخدام المساعدات الذكية في العمل اليومي، وتصميم الأوامر، وPython، وTypeScript، وبناء تطبيقات الذكاء الاصطناعي. كل دورة مبنية على تمارين من مهام حقيقية.</p> },
      { heading: "من يدرّس", body: <p>يُعدّ الدورات ويقدّمها {site.founder.name === "Basel" ? "باسل" : site.founder.name}. تعرّف على أعماله في <a href={site.founder.url} dir="ltr">{site.founder.url.replace("https://", "")}</a>.</p> },
      { heading: "كيف تبدأ", body: <p>تصفّح <Link href="/courses">الدورات</Link>، وجرّب الدروس المجانية، واحجز دورة بحساب مجاني. لديك سؤال؟ <Link href="/contact">تواصل معنا</Link>.</p> },
    ] }}
  />;
}
