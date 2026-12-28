import { homeMarkdown, markdownHeaders } from "@/lib/agent-content";

export async function GET() {
  return new Response(await homeMarkdown(), { headers: markdownHeaders });
}
