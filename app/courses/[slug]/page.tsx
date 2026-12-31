import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Download, Lock } from "lucide-react";
import { lessonsByCourse } from "@/lib/lessons";
import { Cover, Metadata } from "@/components/Courses";
import { Booking } from "@/components/Forms";
import { getCatalog } from "@/lib/catalog";
import { getLocale } from "@/lib/i18n";
import { formatEgp, formatPrice, messages } from "@/lib/messages";
import { currentUser, supabase } from "@/lib/supabase/server";
import { kashierConfig } from "@/lib/payments/kashier";
import { isAdmin } from "@/lib/admin";
import { manualMethods } from "@/lib/payments/transfer";
import { JsonLd, courseNode } from "@/components/JsonLd";
import { LessonDoneToggle, ProgressBar, TrackedVideo } from "@/components/Progress";
import { lessonAnchor, progressFor } from "@/lib/progress";
import type { Metadata as PageMetadata } from "next";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<PageMetadata> {
  const [{ slug }, { courses }] = await Promise.all([params, getCatalog()]);
  const course = courses.find(item => item.slug === slug);
  return course ? { title: course.title, description: course.description, alternates: { canonical: `/courses/${course.slug}` } } : {};
}

// Intro video languages per course. A course without an Arabic intro shows the English one in Arabic too.
const introVideos: Record<string, ("en" | "ar")[]> = {
  "ai-essentials": ["en", "ar"], "prompt-design": ["en", "ar"], "python-foundations": ["en", "ar"],
  "typescript-workshop": ["en", "ar"], "ai-apps": ["en", "ar"], "vibe-coding": ["en"],
};

export default async function CourseDetails({ params }: { params: Promise<{ slug: string }> }) {
  const [{ slug }, { courses, categories }, locale, user, client] = await Promise.all([params, getCatalog(), getLocale(), currentUser(), supabase()]);
  const course = courses.find(item => item.slug === slug);
  if (!course) notFound();
  const t = messages[locale];
  const ar = locale === "ar";
  const category = categories.find(item => item.id === course.category_id);
  const modules = lessonsByCourse[course.slug];
  const enrollment = client && user && course.id
    ? await client.from("enrollments").select("id").eq("user_id", user.id).eq("course_id", course.id).maybeSingle()
    : null;
  if (enrollment?.error) throw new Error("Booking status unavailable");
  const storedPaths = enrollment?.data && modules ? modules.flatMap(module => module.lessons.flatMap(lesson => lesson.stored_video ? [lesson.stored_video] : [])) : [];
  const signed = client && storedPaths.length
    ? await client.storage.from("lesson-videos").createSignedUrls(storedPaths, 6 * 60 * 60)
    : null;
  const storedPdfPaths = enrollment?.data && modules ? modules.flatMap(module => module.lessons.flatMap(lesson => lesson.stored_pdf ? [lesson.stored_pdf] : [])) : [];
  const signedPdfs = client && storedPdfPaths.length
    ? await client.storage.from("lesson-pdfs").createSignedUrls(storedPdfPaths, 6 * 60 * 60)
    : null;
  const intro = introVideos[course.slug];
  const introLang = intro ? (intro.includes(locale) ? locale : intro[0]) : null;
  const free = Number(course.price) === 0;
  const priceEgp = Number(course.price_egp);
  const kashier = kashierConfig();
  // In test mode only admins can check out, so nobody unlocks a paid course with Kashier's public test card.
  const payable = !free && priceEgp > 0 && !!kashier && !!process.env.SUPABASE_SERVICE_ROLE_KEY && (kashier.live || await isAdmin());
  const manual = !free && priceEgp > 0 ? manualMethods() : [];
  // A started InstaPay / wallet payment: remind the student to upload the receipt (or show it's being checked).
  const openPayment = !free && !enrollment?.data && client && user && course.id
    ? (await client.from("payments").select("id, status").eq("user_id", user.id).eq("course_id", course.id)
        .in("provider", ["instapay", "wallet"]).in("status", ["pending", "review", "rejected"])
        .order("created_at", { ascending: false }).limit(1).maybeSingle<{ id: string; status: "pending" | "review" | "rejected" }>()).data
    : null;
  const help = free ? t.demo : payable ? (manual.length ? `${t.payMethods} ${t.payManualAlso}` : t.payMethods) : manual.length ? t.payManualHelp : t.paymentsSoon;
  const finishedRows = enrollment?.data && client && user && course.id
    ? (await client.from("lesson_progress").select("lesson_id").eq("user_id", user.id).eq("course_id", course.id)).data
    : null;
  const finished = new Set((finishedRows ?? []).map(row => row.lesson_id as string));
  const progress = enrollment?.data && modules ? progressFor(course.slug, finished) : null;
  const storedUrls = new Map([...(signed?.data ?? []), ...(signedPdfs?.data ?? [])].flatMap(item => item.path && item.signedUrl ? [[item.path, item.signedUrl] as const] : []));
  return <section className="wrap section page">
    <JsonLd data={{ "@context": "https://schema.org", ...courseNode(course) }}/>
    <Link href="/courses" className="text-link">{t.courses}</Link>
    <div className="detail-grid">
      <div>
        {category && <p className="course-category">{ar ? category.name_ar : category.name}</p>}
        <h1>{ar ? course.title_ar : course.title}</h1>
        <p className="intro">{ar ? course.description_ar : course.description}</p>
        <p className="instructor"><strong>{t.instructor}</strong> · {ar ? course.instructor_name_ar : course.instructor_name}</p>
        <Metadata course={course} locale={locale}/>
        {introLang && <video key={locale} className="intro-video" controls preload="metadata" playsInline poster={course.cover_image} aria-label={t.introVideo}>
          <source src={`/intro/${course.slug}-${introLang}.mp4`} type="video/mp4"/>
        </video>}
        <div className="curriculum"><h2>{t.curriculum}</h2><ul>{(ar ? course.curriculum_ar : course.curriculum).map(item => <li key={item}><CheckCircle2 size={19} aria-hidden="true"/>{item}</li>)}</ul></div>
        {modules && <div className="lessons">
          <h2>{t.lessonsTitle}</h2>
          {progress && <div className="course-progress">
            <p><strong>{t.courseProgress}</strong> · {t.lessonsDone.replace("{done}", String(progress.done)).replace("{total}", String(progress.total))} · {progress.percent}%</p>
            <ProgressBar percent={progress.percent} label={t.courseProgress}/>
            {progress.next && <a className="button primary" href={`#${lessonAnchor(progress.next.id)}`}>{progress.done ? t.continueLesson : t.startCourse}: {progress.next.id}</a>}
          </div>}
          {modules.map(module => <section className="lesson-module" key={module.title}>
            <h3>{ar ? module.title_ar : module.title}</h3>
            <ul className="lesson-grid">{module.lessons.map(lesson => {
              const src = !ar && lesson.video_en ? lesson.video_en : lesson.video ?? (lesson.stored_video && storedUrls.get(lesson.stored_video));
              const done = finished.has(lesson.id);
              const notesUrl = lesson.stored_pdf ? storedUrls.get(lesson.stored_pdf) : undefined;
              return <li className={`lesson${progress?.next?.id === lesson.id ? " is-next" : ""}`} key={lesson.id} id={lessonAnchor(lesson.id)}>
              {src && progress
                ? <TrackedVideo key={`${lesson.id}-${locale}`} slug={course.slug} lessonId={lesson.id} done={done} src={src} poster={lesson.thumbnail ?? course.cover_image} label={`${t.lessonVideo} ${lesson.id}`}/>
                : src
                ? <video key={`${lesson.id}-${locale}`} className="lesson-video" controls preload="none" playsInline poster={lesson.thumbnail ?? course.cover_image} aria-label={`${t.lessonVideo} ${lesson.id}`}>
                    <source src={src} type="video/mp4"/>
                  </video>
                : <Image src={lesson.thumbnail ?? course.cover_image} alt="" width={480} height={270} unoptimized/>}
              <div className="lesson-body">
                <p className="lesson-number">{lesson.id}</p>
                <h4>{ar ? lesson.title_ar : lesson.title}</h4>
                {progress && src && <LessonDoneToggle slug={course.slug} lessonId={lesson.id} done={done} locale={locale}/>}
                {lesson.free
                  ? <><span className="lesson-badge">{t.freePreview}</span><div className="lesson-links">
                      {lesson.free.notes && <a href={lesson.free.notes} download><Download size={16} aria-hidden="true"/>{t.lectureNotesPdf}</a>}
                      {lesson.free.slides && <a href={lesson.free.slides} download><Download size={16} aria-hidden="true"/>{t.slidesPdf}</a>}
                      {lesson.free.worksheet && <a href={lesson.free.worksheet} download><Download size={16} aria-hidden="true"/>{t.worksheetPdf}</a>}
                    </div></>
                  : src
                    ? notesUrl ? <div className="lesson-links"><a href={notesUrl} target="_blank" rel="noopener"><Download size={16} aria-hidden="true"/>{t.lectureNotesPdf}</a></div> : null
                    : <p className="lesson-locked"><Lock size={15} aria-hidden="true"/>{t.includedWithBooking}</p>}
              </div>
            </li>;
            })}</ul>
          </section>)}
          <p className="lesson-more">{t.moreModules}</p>
        </div>}
      </div>
      <aside className="booking-card"><Cover course={course} priority/><div className="stack booking-body"><strong className="price">{priceEgp > 0 ? formatEgp(priceEgp, locale) : formatPrice(course.price, locale)}</strong><p>{help}</p>{openPayment && <p className={`feedback ${openPayment.status === "rejected" ? "danger" : ""}`} role="status">
        {openPayment.status === "pending" ? t.receiptReminder : openPayment.status === "rejected" ? t.manualRejected : t.manualReview}{" "}
        <Link className="text-link" href={`/payments/manual/${openPayment.id}`}>{openPayment.status === "review" ? t.myPendingOpen : t.receiptUploadNow}</Link>
      </p>}<Booking slug={slug} enrolled={!!enrollment?.data} locale={locale} mode={free ? "free" : payable ? "pay" : "closed"} manual={manual}/></div></aside>
    </div>
  </section>;
}