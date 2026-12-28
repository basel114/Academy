import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { absolute } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { courses } = await getCatalog();
  const lastModified = new Date();
  const pages = ["/", "/courses", "/about", "/contact", "/terms", "/privacy"];
  return [
    ...pages.map(path => ({ url: absolute(path), lastModified, changeFrequency: "weekly" as const, priority: path === "/" ? 1 : 0.6 })),
    ...courses.map(course => ({ url: absolute(`/courses/${course.slug}`), lastModified, changeFrequency: "weekly" as const, priority: 0.8 })),
  ];
}
