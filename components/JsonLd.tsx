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
