import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { config as settingsForSupabase } from "@/lib/supabase/config";

const agentLinks = '</llms.txt>; rel="describedby"; type="text/plain", </index.md>; rel="alternate"; type="text/markdown", </sitemap.xml>; rel="sitemap", </.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/json"';

export async function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/") {
    const response = await session(request);
    if (/text\/markdown/i.test(request.headers.get("accept") ?? "") && response.status === 200) {
      const markdown = NextResponse.rewrite(new URL("/index.md", request.url));
      markdown.headers.set("Link", agentLinks);
      markdown.headers.set("Vary", "Accept");
      return markdown;
    }
    response.headers.set("Link", agentLinks);
    response.headers.append("Vary", "Accept");
    return response;
  }
  return session(request);
}

async function session(request: NextRequest) {
  let response = NextResponse.next({ request });
  const settings = settingsForSupabase();
  const client = settings && createServerClient(settings.url, settings.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(values) {
        values.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        values.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        response.headers.set("Cache-Control", "private, no-store");
      },
    },
  });
  const user = client ? (await client.auth.getUser()).data.user : null;
  if (!user && /^\/(my-courses|profile|admin|payments)(\/|$)/.test(request.nextUrl.pathname)) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
    const redirect = NextResponse.redirect(login);
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie));
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }
  return response;
}
export const config = { matcher: ["/((?!_next/|covers/|favicon.svg|auth/confirm|robots.txt|sitemap.xml|llms.txt|index.md|mcp|\\.well-known/).*)"] };
