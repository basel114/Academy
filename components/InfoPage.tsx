import { getLocale } from "@/lib/i18n";

export type Section = { heading?: string; body: React.ReactNode };
export type Content = { title: string; intro: string; sections: Section[] };

export default async function InfoPage({ en, ar }: { en: Content; ar: Content }) {
  const content = (await getLocale()) === "ar" ? ar : en;
  return <section className="wrap section page info-page">
    <div className="page-head"><h1>{content.title}</h1><p>{content.intro}</p></div>
    <div className="stack">{content.sections.map((section, index) => <div key={index}>
      {section.heading && <h2>{section.heading}</h2>}
      <div className="info-body">{section.body}</div>
    </div>)}</div>
  </section>;
}
