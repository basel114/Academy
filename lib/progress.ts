import { lessonsByCourse, type Lesson } from "./lessons";

/** Every lesson of a course, in order. */
export const courseLessons = (slug: string): Lesson[] =>
  (lessonsByCourse[slug] ?? []).flatMap(module => module.lessons);

export const lessonAnchor = (id: string) => `lesson-${id.replace(".", "-")}`;

export type CourseProgress = { total: number; done: number; percent: number; next: Lesson | null };

/** Progress for one course from the set of finished lesson ids. */
export function progressFor(slug: string, finished: Set<string>): CourseProgress {
  const lessons = courseLessons(slug);
  const done = lessons.filter(lesson => finished.has(lesson.id)).length;
  const total = lessons.length;
  return {
    total,
    done,
    percent: total ? Math.round((done / total) * 100) : 0,
    next: lessons.find(lesson => !finished.has(lesson.id)) ?? null,
  };
}
