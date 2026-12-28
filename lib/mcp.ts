import { getCatalog, type Course } from "./catalog";
import { absolute, site } from "./site";

export const serverInfo = { name: "basel-academy", title: `${site.name} course catalog`, version: "1.0.0" };
export const protocolVersions = ["2025-06-18", "2025-03-26", "2024-11-05"];

const course = (item: Course) => ({
  slug: item.slug, title: item.title, title_ar: item.title_ar, description: item.description, description_ar: item.description_ar,
  instructor: item.instructor_name, category: item.category_id, level: item.level, duration_hours: item.duration_hours,
  price_usd: item.price, price_egp: item.price_egp ?? null, url: absolute(`/courses/${item.slug}`), curriculum: item.curriculum,
});

export const tools = [
  {
    name: "list_courses",
    title: "List courses",
    description: `List ${site.name} courses, optionally filtered by category id or a search text matched against titles and descriptions (English or Arabic).`,
    inputSchema: { type: "object", properties: { category: { type: "string", description: "Category id from list_categories" }, query: { type: "string", description: "Search text" } } },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_course",
    title: "Get course",
    description: "Get one course by slug: description, curriculum, level, duration, price and URL.",
    inputSchema: { type: "object", properties: { slug: { type: "string", description: "Course slug, e.g. ai-essentials" } }, required: ["slug"] },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "list_categories",
    title: "List categories",
    description: "List course categories with their ids and English and Arabic names.",
    inputSchema: { type: "object", properties: {} },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
];

const result = (data: unknown) => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }], structuredContent: data as Record<string, unknown> });
const failure = (text: string) => ({ content: [{ type: "text", text }], isError: true });

export async function callTool(name: string, args: Record<string, unknown>) {
  const { courses, categories } = await getCatalog();
  if (name === "list_categories") return result({ categories });
  if (name === "get_course") {
    const found = courses.find(item => item.slug === args.slug);
    return found ? result(course(found)) : failure(`No course with slug "${String(args.slug)}". Call list_courses for valid slugs.`);
  }
  if (name === "list_courses") {
    const category = typeof args.category === "string" ? args.category : "";
    const query = typeof args.query === "string" ? args.query.toLocaleLowerCase().trim() : "";
    const matches = courses.filter(item => (!category || item.category_id === category)
      && (!query || [item.title, item.title_ar, item.description, item.description_ar].some(value => value.toLocaleLowerCase().includes(query))));
    return result({ courses: matches.map(course) });
  }
  return null;
}

export const serverCard = () => ({
  $schema: "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
  version: "1.0",
  protocolVersion: protocolVersions[0],
  serverInfo,
  name: serverInfo.name,
  title: serverInfo.title,
  description: `Read-only access to the ${site.name} course catalog: list and search courses, get course details and prices, list categories.`,
  websiteUrl: site.url,
  endpoint: absolute("/mcp"),
  transport: { type: "streamable-http", endpoint: absolute("/mcp") },
  remotes: [{ type: "streamable-http", url: absolute("/mcp") }],
  capabilities: { tools: { listChanged: false } },
  authentication: { required: false, schemes: [] },
  tools: tools.map(({ name, title, description }) => ({ name, title, description })),
});
