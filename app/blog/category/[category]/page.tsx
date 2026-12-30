import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CategoryNav, PostCard } from "@/components/Blog";
import { JsonLd, blogListGraph } from "@/components/JsonLd";
import { blogCategories, categoryById, postsInCategory } from "@/lib/blog";
import { coverFor } from "@/lib/blog/covers";
import { getCatalog } from "@/lib/catalog";
import { getLocale } from "@/lib/i18n";
import { messages } from "@/lib/messages";

export const generateStaticParams = () => blogCategories.map(category => ({ category: category.id }));

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const category = categoryById((await params).category);
  if (!category) return {};
  return {
    title: `${category.name} articles | ${category.name_ar}`,
    description: `Basel Academy articles about ${category.name.toLowerCase()}, in Arabic and English: practical guides, examples and learning paths. مقالات عن ${category.name_ar}.`,
    alternates: { canonical: `/blog/category/${category.id}` },
  };
}

export default async function BlogCategory({ params }: { params: Promise<{ category: string }> }) {
  const [{ category: id }, locale, { courses }] = await Promise.all([params, getLocale(), getCatalog()]);
  const category = categoryById(id);
  if (!category) notFound();
  const t = messages[locale];
  const list = postsInCategory(category.id);
  const name = locale === "ar" ? category.name_ar : category.name;
  const course = category.course ? courses.find(item => item.slug === category.course) : undefined;
  return <section className="wrap section page">
    <JsonLd data={blogListGraph(`/blog/category/${category.id}`, name, list)}/>
    <Link href="/blog" className="text-link">{t.blog}</Link>
    <div className="page-head"><h1>{name}</h1><p>{t.blogDesc}</p></div>
    <CategoryNav active={category.id} locale={locale}/>
    {list.length ? <div className="course-grid">{list.map(post => <PostCard key={post.slug} post={post} cover={coverFor(post, courses)}/>)}</div> : <p className="empty">{t.noPosts}</p>}
    {course && <p className="blog-course-link"><Link href={`/courses/${course.slug}`} className="text-link">{t.relatedCourse}: {locale === "ar" ? course.title_ar : course.title}</Link></p>}
  </section>;
}
