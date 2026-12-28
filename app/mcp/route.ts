import { callTool, protocolVersions, serverInfo, tools } from "@/lib/mcp";
import { site } from "@/lib/site";

// Stateless MCP server over Streamable HTTP: every request is a self-contained JSON-RPC message.
type Message = { jsonrpc?: string; id?: string | number | null; method?: string; params?: Record<string, unknown> };

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id", "Access-Control-Allow-Methods": "POST, GET, OPTIONS" };
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });
const error = (id: Message["id"], code: number, message: string) => ({ jsonrpc: "2.0", id: id ?? null, error: { code, message } });

async function handle(message: Message) {
  const { id, method, params = {} } = message;
  if (message.jsonrpc !== "2.0" || typeof method !== "string") return error(id, -32600, "Invalid request");
  if (id === undefined || id === null) return null; // Notification: no response.
  switch (method) {
    case "initialize": {
      const requested = String(params.protocolVersion ?? "");
      return { jsonrpc: "2.0", id, result: {
        protocolVersion: protocolVersions.includes(requested) ? requested : protocolVersions[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo,
        instructions: `Read-only catalog of ${site.name} courses. Use list_courses to find courses and get_course for details. Prices are in USD.`,
      } };
    }
    case "ping": return { jsonrpc: "2.0", id, result: {} };
    case "tools/list": return { jsonrpc: "2.0", id, result: { tools } };
    case "tools/call": {
      const output = await callTool(String(params.name ?? ""), (params.arguments as Record<string, unknown>) ?? {});
      return output ? { jsonrpc: "2.0", id, result: output } : error(id, -32602, `Unknown tool: ${String(params.name)}`);
    }
    default: return error(id, -32601, `Method not found: ${method}`);
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try { body = await request.json(); } catch { return json(error(null, -32700, "Parse error"), 400); }
  if (Array.isArray(body)) {
    const replies = (await Promise.all(body.map(item => handle(item as Message)))).filter(Boolean);
    return replies.length ? json(replies) : new Response(null, { status: 202, headers: cors });
  }
  const reply = await handle(body as Message);
  return reply ? json(reply) : new Response(null, { status: 202, headers: cors });
}

export function GET() {
  return new Response("This MCP server is stateless and does not offer an SSE stream. POST JSON-RPC messages to this URL.", { status: 405, headers: { ...cors, Allow: "POST, OPTIONS" } });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: cors });
}
