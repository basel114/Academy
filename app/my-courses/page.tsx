import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, CheckCircle2, Clock3, GraduationCap, PlayCircle } from "lucide-react";
import { Cover } from "@/components/Courses";
import { CancelBooking } from "@/components/Forms";
import { ProgressBar } from "@/components/Progress";
import { currentUser, supabase } from "@/lib/supabase/server";
import type { Course } from "@/lib/catalog";
import { getLocale } from "@/lib/i18n";
import { messages } from "@/lib/messages";
import { lessonAnchor, progressFor } from "@/lib/progress";

type OpenPayment = { id: string; status: string; course: { title: string; title_ar: string } | null };
type Enrollment = { id: string; created_at: string; status: "enrolled"; course: Course | null };
type Finished = { course_id: string; lesson_id: string; completed_at: string };

export default async function MyCourses() {
  const [locale, client, user] = await Promise.all([getLocale(), supabase(), currentUser()]);
  if (!user || !client) redirect("/login?next=%2Fmy-courses");
  const [{ data, error }, { data: open }, { data: finishedRows }, { data: profile }] = await Promise.all([
    client.from("enrollments").select("id, created_at, status, course:courses(*)")
      .eq("user_id", user.id).order("created_at", { ascending: false }).returns<Enrollment[]>(),
    client.from("payments").select("id, status, course:courses(title, title_ar)")
      .eq("user_id", user.id).in("provider", ["instapay", "wallet"]).in("status", ["pending", "review", "rejected"])
      .order("created_at", { ascending: false }).returns<OpenPayment[]>(),
    // Missing table or any read error just means no progress is shown.
    client.from("lesson_progress").select("course_id, lesson_id, completed_at")
      .eq("user_id", user.id).order("completed_at", { ascending: false }).returns<Finished[]>(),
    client.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
  ]);
  if (error) throw new Error("Bookings unavailable");
  const t = messages[locale];
  const ar = locale === "ar";
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" });

  const finishedBy = new Map<string, Set<string>>();
  for (const row of finishedRows ?? []) {
    if (!finishedBy.has(row.course_id)) finishedBy.set(row.course_id, new Set());
    finishedBy.get(row.course_id)!.add(row.lesson_id);
  }
  const items = data.flatMap(({ id, course, created_at, status }) => course
    ? [{ id, course, created_at, status, progress: progressFor(course.slug, (course.id && finishedBy.get(course.id)) || new Set()) }]
    : []);
  const lessonsDone = items.reduce((sum, item) => sum + item.progress.done, 0);
  const completed = items.filter(item => item.progress.total > 0 && !item.progress.next).length;
  const hours = items.reduce((sum, item) => sum + Number(item.course.duration_hours) * (item.progress.total ? item.progress.done / item.progress.total : 0), 0);
  // Continue with the course the student touched most recently, else the newest unfinished booking.
  const lastCourseId = (finishedRows ?? []).find(row => items.some(item => item.course.id === row.course_id && item.progress.next))?.course_id;
  const resume = items.find(item => item.course.id === lastCourseId) ?? items.find(item => item.progress.next);
  const name = profile?.full_name?.trim().split(/\s+/)[0];
  const lessonsLine = (done: number, total: number) => t.lessonsDone.replace("{done}", number.format(done)).replace("{total}", number.format(total));
  const lessonHref = (slug: string, lessonId?: string) => `/courses/${slug}${lessonId ? `#${lessonAnchor(lessonId)}` : ""}`;

  return <section className="wrap section page">
    <div className="page-head"><h1>{name ? t.welcome.replace("{name}", name) : t.welcomeNoName}</h1><p>{t.myDesc}</p></div>
    {!!items.length && <div className="dash-stats">
      <div><BookOpen size={20} aria-hidden="true"/><strong>{number.format(items.length)}</strong><span>{t.statCourses}</span></div>
      <div><CheckCircle2 size={20} aria-hidden="true"/><strong>{number.format(lessonsDone)}</strong><span>{t.statLessons}</span></div>
      <div><Clock3 size={20} aria-hidden="true"/><strong>{number.format(hours)}</strong><span>{t.statHours}</span></div>
      <div><GraduationCap size={20} aria-hidden="true"/><strong>{number.format(completed)}</strong><span>{t.statCompleted}</span></div>
    </div>}
    {resume?.progress.next && <article className="resume-card">
      <Link href={lessonHref(resume.course.slug, resume.progress.next.id)} aria-label={ar ? resume.course.title_ar : resume.course.title}><Cover course={resume.course}/></Link>
      <div className="stack">
        <p className="course-category">{t.continueTitle}</p>
        <h2>{ar ? resume.course.title_ar : resume.course.title}</h2>
        <p>{t.nextLesson} · {resume.progress.next.id} · {ar ? resume.progress.next.title_ar : resume.progress.next.title}</p>
        <ProgressBar percent={resume.progress.percent} label={t.courseProgress}/>
        <p>{lessonsLine(resume.progress.done, resume.progress.total)} · {resume.progress.percent}%</p>
        <Link className="button primary" href={lessonHref(resume.course.slug, resume.progress.next.id)}><PlayCircle size={18} aria-hidden="true"/>{resume.progress.done ? t.continueLesson : t.startCourse}</Link>
      </div>
    </article>}
    {!!open?.length && <div className="stack pending-payments"><h2>{t.myPending}</h2>{open.map(item => <p key={item.id} className="feedback">
      <strong>{item.course ? (ar ? item.course.title_ar : item.course.title) : ""}</strong> · {item.status === "rejected" ? t.manualRejected : item.status === "pending" ? t.receiptReminder : t.manualReview} · <Link className="text-link" href={`/payments/manual/${item.id}`}>{item.status === "review" ? t.myPendingOpen : t.receiptUploadNow}</Link>
    </p>)}</div>}
    {!items.length ? <div className="empty"><BookOpen size={30} aria-hidden="true"/><h2>{t.empty}</h2><Link className="button primary" href="/courses">{t.browseMy}</Link></div>
      : <div className="stack">{items.map(({ id, course, created_at, status, progress }) => <article className="enrollment" key={id}>
        <Link href={`/courses/${course.slug}`} aria-label={ar ? course.title_ar : course.title}><Cover course={course}/></Link>
        <div className="stack enrollment-body">
          <span className="status">{progress.total && !progress.next ? t.courseComplete : t[status]}</span>
          <h2><Link href={`/courses/${course.slug}`}>{ar ? course.title_ar : course.title}</Link></h2>
          <p>{ar ? course.instructor_name_ar : course.instructor_name} · {t.bookedOn} <time dateTime={created_at}>{date.format(new Date(created_at))}</time></p>
          {progress.total > 0 && <><ProgressBar percent={progress.percent} label={t.courseProgress}/><p>{lessonsLine(progress.done, progress.total)} · {progress.percent}%</p></>}
        </div>
        <div className="enrollment-actions">
          {progress.total > 0 && <Link className={`button ${progress.next ? "primary" : "outline"}`} href={lessonHref(course.slug, progress.next?.id)}>{!progress.next ? t.reviewCourse : progress.done ? t.continueLesson : t.startCourse}</Link>}
          {Number(course.price) === 0 && <CancelBooking id={id} locale={locale}/>}
        </div>
      </article>)}</div>}
  </section>;
}
