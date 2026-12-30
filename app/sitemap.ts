import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { blogCategories, postBySlug, posts } from "@/lib/blog";
import { absolute } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { courses } = await getCatalog();
  const lastModified = new Date();
  const pages = ["/", "/courses", "/blog", "/about", "/contact", "/terms", "/privacy"];
  return [
    ...pages.map(path => ({ url: absolute(path), lastModified, changeFrequency: "weekly" as const, priority: path === "/" ? 1 : 0.6 })),
    ...courses.map(course => ({ url: absolute(`/courses/${course.slug}`), lastModified, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...blogCategories.map(category => ({ url: absolute(`/blog/category/${category.id}`), lastModified, changeFrequency: "weekly" as const, priority: 0.5 })),
    ...posts.map(post => {
      const translation = post.translation ? postBySlug(post.translation) : undefined;
      return {
        url: absolute(`/blog/${post.slug}`),
        lastModified: new Date(`${post.updated ?? post.date}T00:00:00Z`),
        changeFrequency: "monthly" as const,
        priority: 0.7,
        ...(translation && { alternates: { languages: { [post.lang]: absolute(`/blog/${post.slug}`), [translation.lang]: absolute(`/blog/${translation.slug}`) } } }),
      };
    }),
  ];
}
