import type { Course } from "@/lib/catalog";
import { absolute, site } from "@/lib/site";

const orgId = `${site.url}/#organization`;

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  // Escape "<" so course text cannot close the script element.
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}/>;
}

export const organizationGraph = () => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["EducationalOrganization", "Organization"],
      "@id": orgId,
      name: site.name,
      alternateName: site.nameAr,
      url: site.url,
      logo: site.logo,
      description: site.description,
      ...(site.email && { email: site.email }),
      ...(site.telephone && { telephone: site.telephone }),
      ...(Object.keys(site.address).length > 0 && { address: { "@type": "PostalAddress", ...site.address } }),
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        url: absolute("/contact"),
        availableLanguage: ["English", "Arabic"],
        ...(site.email && { email: site.email }),
        ...(site.telephone && { telephone: site.telephone }),
      },
      founder: { "@type": "Person", name: site.founder.name, url: site.founder.url },
      sameAs: site.sameAs,
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      name: site.name,
      url: site.url,
      inLanguage: site.languages,
      publisher: { "@id": orgId },
      potentialAction: { "@type": "SearchAction", target: `${absolute("/courses")}?q={search_term_string}`, "query-input": "required name=search_term_string" },
    },
  ],
});

export const courseNode = (course: Course) => ({
  "@type": "Course",
  "@id": `${absolute(`/courses/${course.slug}`)}#course`,
  name: course.title,
  description: course.description,
  url: absolute(`/courses/${course.slug}`),
  image: absolute(course.cover_image),
  inLanguage: site.languages,
  educationalLevel: course.level,
  provider: { "@id": orgId },
  instructor: { "@type": "Person", name: course.instructor_name },
  offers: { "@type": "Offer", price: Number(course.price_egp) > 0 ? Number(course.price_egp) : course.price, priceCurrency: Number(course.price_egp) > 0 ? "EGP" : "USD", category: "Paid", url: absolute(`/courses/${course.slug}`) },
  hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: `PT${course.duration_hours}H` },
});

export const courseList = (courses: Course[]) => ({
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: `${site.name} courses`,
  itemListElement: courses.map((course, index) => ({ "@type": "ListItem", position: index + 1, item: courseNode(course) })),
});

type PostLike = { slug: string; title: string; description: string; date: string; updated?: string; lang: string; keywords: string[]; faq?: { q: string; a: string }[] };

const crumb = (items: { name: string; path: string }[]) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absolute(item.path) })),
});

/** A blog index or category page: the Blog plus its posts as a list. */
export const blogListGraph = (path: string, name: string, posts: PostLike[]) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Blog",
      "@id": `${absolute("/blog")}#blog`,
      name: `${site.name} blog`,
      url: absolute("/blog"),
      inLanguage: site.languages,
      publisher: { "@id": orgId },
    },
    {
      "@type": "CollectionPage",
      name,
      url: absolute(path),
      isPartOf: { "@id": `${absolute("/blog")}#blog` },
      mainEntity: { "@type": "ItemList", itemListElement: posts.map((post, index) => ({ "@type": "ListItem", position: index + 1, url: absolute(`/blog/${post.slug}`), name: post.title })) },
    },
  ],
});

/** One post: BlogPosting, its breadcrumb trail and, when it has one, its FAQ. */
export const postGraph = (post: PostLike, cover: string, category?: { id: string; name: string }) => {
  const url = absolute(`/blog/${post.slug}`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#post`,
        headline: post.title,
        description: post.description,
        url,
        mainEntityOfPage: url,
        image: absolute(cover),
        datePublished: post.date,
        dateModified: post.updated ?? post.date,
        inLanguage: post.lang,
        keywords: post.keywords.join(", "),
        ...(category && { articleSection: category.name }),
        author: { "@type": "Person", name: site.founder.name, url: site.founder.url },
        publisher: { "@id": orgId },
        isPartOf: { "@id": `${absolute("/blog")}#blog` },
      },
      crumb([
        { name: site.name, path: "/" },
        { name: "Blog", path: "/blog" },
        ...(category ? [{ name: category.name, path: `/blog/category/${category.id}` }] : []),
        { name: post.title, path: `/blog/${post.slug}` },
      ]),
      ...(post.faq?.length ? [{
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: post.faq.map(item => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
      }] : []),
    ],
  };
};
