import { llmsTxt, textHeaders } from "@/lib/agent-content";

export async function GET() {
  return new Response(await llmsTxt(), { headers: textHeaders });
}
