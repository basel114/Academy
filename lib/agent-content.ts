import { getCatalog, type Course } from "./catalog";
import { absolute, site } from "./site";

const coursePath = (course: Course) => `/courses/${course.slug}`;
const price = (course: Course) => Number(course.price_egp) > 0 ? `EGP ${Number(course.price_egp)}` : `$${course.price} USD`;

export const textHeaders = { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" };
export const markdownHeaders = { "Content-Type": "text/markdown; charset=utf-8", "Cache-Control": "public, max-age=3600", Vary: "Accept" };

export async function llmsTxt() {
  const { courses, categories } = await getCatalog();
  const category = (course: Course) => categories.find(item => item.id === course.category_id)?.name ?? course.category_id;
  return `# ${site.name}

> ${site.description}

Courses are taught by ${site.founder.name} in English and Arabic. Each course page lists the curriculum, duration, level and price; some lessons have free slide and worksheet PDFs. Enrolling needs a free account. Paid courses are paid online in Egyptian pounds by card, mobile wallet or InstaPay.

## Courses

${courses.map(course => `- [${course.title}](${absolute(coursePath(course))}): ${course.description} (${category(course)}, ${course.level}, ${course.duration_hours} hours, ${price(course)})`).join("\n")}

## Pages

- [Home](${absolute("/")}): overview and featured courses
- [All courses](${absolute("/courses")}): searchable catalog, filter by category
- [Blog](${absolute("/blog")}): practical articles on AI tools, prompts and programming, in Arabic and English ([RSS](${absolute("/blog/rss.xml")}))
- [About](${absolute("/about")}): who runs the academy
- [Contact](${absolute("/contact")}): how to reach us
- [Terms of use](${absolute("/terms")})
- [Privacy policy](${absolute("/privacy")})

## For agents

- [Homepage as Markdown](${absolute("/index.md")}), also served at / for \`Accept: text/markdown\`
- [MCP server](${absolute("/mcp")}): Streamable HTTP, no auth; tools list_courses, get_course, list_categories. Card: ${absolute("/.well-known/mcp/server-card.json")}
- [Sitemap](${absolute("/sitemap.xml")})
`;
}

export async function homeMarkdown() {
  const { courses, categories } = await getCatalog();
  return `# ${site.name}

${site.description}

[Explore all courses](${absolute("/courses")})

## Featured courses

${courses.filter(course => course.is_featured).map(course => `### [${course.title}](${absolute(coursePath(course))})

${course.description}

- Instructor: ${course.instructor_name}
- Level: ${course.level} · Duration: ${course.duration_hours} hours · Price: ${price(course)}
`).join("\n")}
## Categories

${categories.map(item => `- [${item.name}](${absolute(`/courses?category=${encodeURIComponent(item.id)}`)})`).join("\n")}

## Why ${site.name}?

- **Learn by doing**: build skills through exercises grounded in real tasks.
- **Learn at your pace**: choose courses that fit your schedule and experience.
- **Find your next skill**: follow one path from AI user to developer: AI tools, prompts, Python, then TypeScript.

[About](${absolute("/about")}) · [Contact](${absolute("/contact")}) · [Terms](${absolute("/terms")}) · [Privacy](${absolute("/privacy")})
`;
}
