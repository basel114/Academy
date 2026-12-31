import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PostCard, PostMeta } from "@/components/Blog";
import { JsonLd, postGraph } from "@/components/JsonLd";
import { categoryById, postBySlug, posts, relatedPosts } from "@/lib/blog";
import { coverFor } from "@/lib/blog/covers";
import { Markdown, headingsOf } from "@/lib/blog/markdown";
import { getCatalog } from "@/lib/catalog";
import { lessonAnchor } from "@/lib/progress";
import { messages } from "@/lib/messages";
import { site } from "@/lib/site";

export const generateStaticParams = () => posts.map(post => ({ slug: post.slug }));

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const [{ slug }, { courses }] = await Promise.all([params, getCatalog()]);
  const post = postBySlug(slug);
  if (!post) return {};
  const translation = post.translation ? postBySlug(post.translation) : undefined;
  const path = `/blog/${post.slug}`;
  const cover = coverFor(post, courses);
  return {
    // The absolute title keeps Arabic posts free of the English site suffix.
    title: { absolute: `${post.title} | ${post.lang === "ar" ? site.nameAr : site.name}` },
    description: post.description,
    keywords: post.keywords,
    authors: [{ name: site.founder.name, url: site.founder.url }],
    alternates: {
      canonical: path,
      languages: translation ? { [post.lang]: path, [translation.lang]: `/blog/${translation.slug}`, "x-default": post.lang === "en" ? path : `/blog/${translation.slug}` } : { [post.lang]: path },
    },
    openGraph: {
      type: "article",
      url: path,
      title: post.title,
      description: post.description,
      locale: post.lang === "ar" ? "ar_EG" : "en_US",
      publishedTime: post.date,
      modifiedTime: post.updated ?? post.date,
      authors: [site.founder.url],
      tags: post.keywords,
      images: [{ url: cover, alt: post.coverAlt ?? post.title }],
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.description, images: [cover] },
  };
}

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, { courses }] = await Promise.all([params, getCatalog()]);
  const post = postBySlug(slug);
  if (!post) notFound();
  // Text inside the article follows the post's language, not the visitor's interface language.
  const t = messages[post.lang];
  const ar = post.lang === "ar";
  const category = categoryById(post.category);
  const course = post.course ? courses.find(item => item.slug === post.course) : undefined;
  const translation = post.translation ? postBySlug(post.translation) : undefined;
  const headings = headingsOf(post.body).filter(heading => heading.level === 2);
  const cover = coverFor(post, courses);
  const related = relatedPosts(post);
  return <section className="wrap section page">
    <JsonLd data={postGraph(post, cover, category ? { id: category.id, name: ar ? category.name_ar : category.name } : undefined)}/>
    <article className="post" lang={post.lang} dir={ar ? "rtl" : "ltr"}>
      <nav className="breadcrumbs" aria-label={t.breadcrumbs}>
        <Link href="/blog">{t.blog}</Link>
        {category && <><span aria-hidden="true">/</span><Link href={`/blog/category/${category.id}`}>{ar ? category.name_ar : category.name}</Link></>}
      </nav>
      <header className="post-head">
        <h1>{post.title}</h1>
        <p className="intro">{post.description}</p>
        <PostMeta post={post}/>
        {translation && <p><Link className="text-link" href={`/blog/${translation.slug}`} hrefLang={translation.lang} lang={translation.lang}>{messages[translation.lang].readInThisLanguage}</Link></p>}
      </header>
      <Image src={cover} alt={post.coverAlt ?? ""} width={1200} height={600} unoptimized preload className="cover post-cover"/>
      <div className="post-layout">
        {headings.length > 2 && <nav className="post-toc" aria-label={t.toc}>
          <h2>{t.toc}</h2>
          <ol>{headings.map(heading => <li key={heading.id}><a href={`#${heading.id}`}>{heading.text}</a></li>)}</ol>
        </nav>}
        <div className="post-content">
          <Markdown body={post.body}/>
          {post.faq?.length ? <section className="post-faq">
            <h2>{t.faq}</h2>
            {post.faq.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}
          </section> : null}
          {course && <aside className="post-cta">
            <p className="course-category">{t.relatedCourse}</p>
            <h2>{ar ? course.title_ar : course.title}</h2>
            <p>{ar ? course.description_ar : course.description}</p>
            <div className="post-cta-actions">
              <Link className="button primary" href={`/courses/${course.slug}#${lessonAnchor("1.1")}`}>{t.freeLesson}</Link>
              <Link className="button outline" href={`/courses/${course.slug}`}>{t.viewCourse}</Link>
            </div>
          </aside>}
          <p className="post-author">{t.writtenBy} <a href={site.founder.url} rel="author">{site.founder.name}</a> · {ar ? site.nameAr : site.name}</p>
        </div>
      </div>
    </article>
    {related.length > 0 && <section className="post-related" lang={post.lang} dir={ar ? "rtl" : "ltr"}>
      <h2>{t.relatedPosts}</h2>
      <div className="course-grid">{related.map(item => <PostCard key={item.slug} post={item} cover={coverFor(item, courses)}/>)}</div>
    </section>}
  </section>;
}
