import type { BlogCategory, BlogCategoryId, Post } from "./types";
import chatgptAtWork from "./posts/how-to-use-chatgpt-at-work";
import chatgptAtWorkEn from "./posts/chatgpt-for-work-guide";
import promptEngineering from "./posts/prompt-engineering-for-beginners";
import pythonRoadmap from "./posts/learn-python-from-scratch-30-days";
import jsVsTs from "./posts/javascript-vs-typescript";
import pythonAutomation from "./posts/python-task-automation";
import vibeCoding from "./posts/what-is-vibe-coding";

export type { BlogCategory, BlogCategoryId, Post } from "./types";

export const blogCategories: BlogCategory[] = [
  { id: "ai-at-work", name: "AI at work", name_ar: "الذكاء الاصطناعي في العمل", course: "ai-essentials" },
  { id: "prompts", name: "Prompt writing", name_ar: "كتابة الأوامر", course: "prompt-design" },
  { id: "python", name: "Python", name_ar: "بايثون", course: "python-foundations" },
  { id: "typescript", name: "TypeScript", name_ar: "تايب سكريبت", course: "typescript-workshop" },
  { id: "ai-apps", name: "Building AI apps", name_ar: "بناء تطبيقات الذكاء الاصطناعي", course: "ai-apps" },
  { id: "careers", name: "Careers and learning paths", name_ar: "المسار المهني والتعلم" },
];

// Newest first. A post goes live when its file is listed here and merged.
const allPosts: Post[] = [vibeCoding, pythonAutomation, jsVsTs, chatgptAtWork, chatgptAtWorkEn, promptEngineering, pythonRoadmap];

export const posts = [...allPosts].sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

export const postBySlug = (slug: string) => posts.find(post => post.slug === slug);
export const categoryById = (id: string) => blogCategories.find(category => category.id === id);
export const postsInCategory = (id: BlogCategoryId) => posts.filter(post => post.category === id);

/** Up to `limit` other posts, same category first, then same language. */
export function relatedPosts(post: Post, limit = 3) {
  const others = posts.filter(item => item.slug !== post.slug && item.slug !== post.translation);
  const score = (item: Post) => (item.category === post.category ? 2 : 0) + (item.lang === post.lang ? 1 : 0);
  return [...others].sort((a, b) => score(b) - score(a)).slice(0, limit);
}

/** Plain text of the body, for word counts and feeds. */
export const plainText = (body: string) => body.replace(/```[\s\S]*?```/g, " ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[#>*`|-]/g, " ");

export const readingMinutes = (post: Post) => Math.max(1, Math.round(plainText(post.body).split(/\s+/).filter(Boolean).length / 200));
