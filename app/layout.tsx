import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/cairo";
import "./globals.css";
import { getLocale, getTheme } from "@/lib/i18n";
import { messages } from "@/lib/messages";
import { Footer, Navbar } from "@/components/Shell";
import { JsonLd, organizationGraph } from "@/components/JsonLd";
import { site } from "@/lib/site";
import { WebMcp } from "@/components/WebMcp";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Basel Academy | Practical AI and programming courses", template: "%s | Basel Academy" },
  description: "Practical courses in AI tools and programming, in English and Arabic. Learn to work smarter with AI, then build your own tools with code.",
  openGraph: { siteName: site.name, type: "website" },
  icons: { icon: "/favicon.svg" },
};

export default async function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [locale, theme] = await Promise.all([getLocale(), getTheme()]);
  return <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={theme}>
    <head><JsonLd data={organizationGraph()}/><WebMcp/></head>
    <body>
      <a className="skip" href="#main">{messages[locale].skip}</a>
      <Navbar locale={locale} theme={theme}/>
      <main id="main">{children}</main>
      <Footer locale={locale}/>
    </body>
  </html>;
}