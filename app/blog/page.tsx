import type { Metadata } from "next";
import { CategoryNav, PostCard } from "@/components/Blog";
import { JsonLd, blogListGraph } from "@/components/JsonLd";
import { posts } from "@/lib/blog";
import { coverFor } from "@/lib/blog/covers";
import { getCatalog } from "@/lib/catalog";
import { getLocale } from "@/lib/i18n";
import { messages } from "@/lib/messages";

export const metadata: Metadata = {
  title: "Blog: AI tools, prompts and programming guides",
  description: "Practical articles in Arabic and English on using AI at work, writing prompts, learning Python and TypeScript, and building AI apps.",
  alternates: { canonical: "/blog", types: { "application/rss+xml": "/blog/rss.xml" } },
  openGraph: { type: "website", url: "/blog", title: "Basel Academy blog", description: "Practical articles on AI tools, prompts and programming, in Arabic and English." },
};

export default async function Blog() {
  const [locale, { courses }] = await Promise.all([getLocale(), getCatalog()]);
  const t = messages[locale];
  return <section className="wrap section page">
    <JsonLd data={blogListGraph("/blog", t.blog, posts)}/>
    <div className="page-head"><h1>{t.blog}</h1><p>{t.blogDesc}</p></div>
    <CategoryNav locale={locale}/>
    {posts.length ? <div className="course-grid">{posts.map(post => <PostCard key={post.slug} post={post} cover={coverFor(post, courses)}/>)}</div> : <p className="empty">{t.noPosts}</p>}
  </section>;
}
