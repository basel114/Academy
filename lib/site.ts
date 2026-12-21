// Public facts about the academy, used in JSON-LD, llms.txt, the MCP server card and the contact page.
export const site = {
  name: "Basel Academy",
  nameAr: "أكاديمية باسل",
  url: "https://baseleducate.com",
  description: "Bilingual (English and Arabic) practical online courses in AI tools and programming: AI for everyday work, prompt design, Python, TypeScript and building AI apps.",
  logo: "https://baseleducate.com/favicon.svg",
  email: "baselosama47@gmail.com" as string,
  telephone: "+20 100 677 8835" as string,
  // Fill in with the owner's confirmed address; the JSON-LD address is omitted while it is empty.
  address: {} as { streetAddress?: string; addressLocality?: string; addressRegion?: string; addressCountry?: string },
  founder: { name: "Basel", url: "https://engbasel.com" },
  sameAs: ["https://engbasel.com", "https://github.com/basel114"],
  languages: ["en", "ar"],
  contentSignal: "search=yes, ai-input=yes, ai-train=no",
} as const;

export const absolute = (path: string) => new URL(path, site.url).href;
