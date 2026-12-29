import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock3 } from "lucide-react";
import { blogCategories, categoryById, readingMinutes, type Post } from "@/lib/blog";
import { messages, type Locale } from "@/lib/messages";

export const postDate = (date: string, lang: Locale) =>
  new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en", { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));

export const minutesLabel = (minutes: number, lang: Locale) =>
  messages[lang].minRead.replace("{n}", new Intl.NumberFormat(lang === "ar" ? "ar-EG" : "en").format(minutes));

export function PostMeta({ post }: { post: Post }) {
  return <p className="post-meta">
    <span><CalendarDays size={15} aria-hidden="true"/><time dateTime={post.updated ?? post.date}>{postDate(post.updated ?? post.date, post.lang)}</time></span>
    <span><Clock3 size={15} aria-hidden="true"/>{minutesLabel(readingMinutes(post), post.lang)}</span>
  </p>;
}

/** A post card. The card takes the post's own language, whatever the page language is. */
export function PostCard({ post, cover }: { post: Post; cover: string }) {
  const category = categoryById(post.category);
  return <article className="post-card" lang={post.lang} dir={post.lang === "ar" ? "rtl" : "ltr"}>
    <Link href={`/blog/${post.slug}`} className="post-link">
      <Image src={cover} alt="" width={640} height={320} unoptimized className="cover"/>
      <div className="post-body">
        {category && <p className="course-category">{post.lang === "ar" ? category.name_ar : category.name}</p>}
        <h3>{post.title}</h3>
        <p>{post.description}</p>
        <PostMeta post={post}/>
      </div>
    </Link>
  </article>;
}

export function CategoryNav({ active, locale }: { active?: string; locale: Locale }) {
  const t = messages[locale];
  return <nav className="blog-categories" aria-label={t.blogCategories}>
    <Link href="/blog" aria-current={active ? undefined : "page"}>{t.allPosts}</Link>
    {blogCategories.map(category => <Link key={category.id} href={`/blog/category/${category.id}`} aria-current={active === category.id ? "page" : undefined}>{locale === "ar" ? category.name_ar : category.name}</Link>)}
  </nav>;
}
