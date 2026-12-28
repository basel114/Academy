import { textHeaders } from "@/lib/agent-content";
import { absolute, site } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  return new Response(`# ${site.name} crawl policy
User-agent: *
Content-Signal: ${site.contentSignal}
Allow: /
Disallow: /my-courses
Disallow: /profile
Disallow: /auth/

Sitemap: ${absolute("/sitemap.xml")}
`, { headers: textHeaders });
}
