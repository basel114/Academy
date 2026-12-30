import { plainText, posts } from "@/lib/blog";
import { absolute, site } from "@/lib/site";

export const dynamic = "force-static";

const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function GET() {
  const items = posts.map(post => `    <item>
      <title>${escape(post.title)}</title>
      <link>${absolute(`/blog/${post.slug}`)}</link>
      <guid isPermaLink="true">${absolute(`/blog/${post.slug}`)}</guid>
      <pubDate>${new Date(`${post.date}T08:00:00Z`).toUTCString()}</pubDate>
      <description>${escape(post.description)}</description>
      <dc:language>${post.lang}</dc:language>
      <content:encoded>${escape(plainText(post.body).replace(/\s+/g, " ").trim().slice(0, 600))}…</content:encoded>
    </item>`).join("\n");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>${escape(site.name)} blog</title>
    <link>${absolute("/blog")}</link>
    <atom:link href="${absolute("/blog/rss.xml")}" rel="self" type="application/rss+xml"/>
    <description>${escape("Practical articles on AI tools, prompts and programming, in Arabic and English.")}</description>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8", "Cache-Control": "public, max-age=3600" } });
}
