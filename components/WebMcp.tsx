import { tools } from "@/lib/mcp";

// Registers the catalog tools with in-browser agents (WebMCP) as soon as the page loads.
// Each tool forwards to the site's own stateless MCP endpoint, so both share one implementation.
const definitions = tools.map(({ name, description, inputSchema, annotations }) => ({ name, description, inputSchema, annotations }));

const script = `(() => {
  const context = navigator.modelContext;
  if (!context || typeof context.registerTool !== "function") return;
  ${JSON.stringify(definitions)}.forEach(tool => {
    try {
      context.registerTool({ ...tool, async execute(args) {
        const response = await fetch("/mcp", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ jsonrpc: "2.0", id: Date.now(), method: "tools/call", params: { name: tool.name, arguments: args || {} } }) });
        const reply = await response.json();
        return reply.result || { content: [{ type: "text", text: reply.error ? reply.error.message : "Request failed" }], isError: true };
      } });
    } catch (error) { console.warn("WebMCP: could not register " + tool.name, error); }
  });
})();`;

export function WebMcp() {
  return <script id="webmcp-tools" dangerouslySetInnerHTML={{ __html: script.replace(/</g, "\\u003c") }}/>;
}
