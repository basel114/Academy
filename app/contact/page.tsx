import type { Metadata } from "next";
import InfoPage from "@/components/InfoPage";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Contact", description: `How to contact ${site.name}.`, alternates: { canonical: "/contact" } };

function Details() {
  return <ul className="stack">
    {site.email && <li>Email: <a href={`mailto:${site.email}`} dir="ltr">{site.email}</a></li>}
    {site.telephone && <li>Phone / WhatsApp: <a href={`tel:${site.telephone.replace(/[^+\d]/g, "")}`} dir="ltr">{site.telephone}</a></li>}
    <li>Web: <a href={site.founder.url} dir="ltr">{site.founder.url.replace("https://", "")}</a></li>
  </ul>;
}

export default function Contact() {
  return <InfoPage
    en={{ title: "Contact us", intro: "Questions about a course, a booking or your account? We reply in English or Arabic.", sections: [{ body: <Details/> }] }}
    ar={{ title: "تواصل معنا", intro: "لديك سؤال عن دورة أو حجز أو حسابك؟ نردّ بالعربية أو الإنجليزية.", sections: [{ body: <Details/> }] }}
  />;
}
