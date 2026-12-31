import type { Locale } from "@/lib/messages";

export type BlogCategoryId = "ai-at-work" | "prompts" | "python" | "typescript" | "ai-apps" | "careers";

export type BlogCategory = {
  id: BlogCategoryId;
  name: string;
  name_ar: string;
  /** The course this category leads to, if any. */
  course?: string;
};

export type FaqItem = { q: string; a: string };

export type Post = {
  slug: string;
  lang: Locale;
  title: string;
  /** Meta description: 140 to 160 characters. */
  description: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  updated?: string;
  category: BlogCategoryId;
  /** Course slug for the call to action at the end. */
  course?: string;
  keywords: string[];
  /** Image under /public; defaults to the course cover. */
  cover?: string;
  /** Alt text for the cover image, with the focus keyword. */
  coverAlt?: string;
  /** Slug of the same post in the other language. */
  translation?: string;
  /** Body in a small Markdown subset: ## and ### headings, paragraphs, - and 1. lists, > quotes, ``` code, **bold**, `code`, [links](/path). */
  body: string;
  faq?: FaqItem[];
};
