import { tools } from "@/lib/mcp";

// Registers the catalog tools with in-browser agents (WebMCP). Each tool runs through the site's own /mcp endpoint,
// so the browser and the MCP server answer the same way. Rendered inline so it is in the raw HTML and runs on page load.
const definitions = tools.map(({ name, title, description, inputSchema, annotations }) => ({ name, title, description, inputSchema, annotations }));

const script = `(() => {
  if (!navigator.modelContext || typeof navigator.modelContext.registerTool !== "function") return;
  let id = 0;
  const call = async (name, args) => {
    const response = await fetch("/mcp", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method: "tools/call", params: { name, arguments: args || {} } }) });
    const reply = await response.json();
    if (reply.error) throw new Error(reply.error.message);
    return reply.result;
  };
  for (const tool of ${JSON.stringify(definitions)}) {
    try { navigator.modelContext.registerTool({ ...tool, execute: args => call(tool.name, args) }); }
    catch (error) { console.warn("WebMCP: could not register " + tool.name, error); }
  }
})();`;

export function WebMcp() {
  // Escape "<" so tool text cannot close the script element.
  return <script id="webmcp-tools" dangerouslySetInnerHTML={{ __html: script.replace(/</g, "\\u003c") }}/>;
}
