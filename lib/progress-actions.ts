"use server";
import { revalidatePath } from "next/cache";
import { currentUser, supabase } from "./supabase/server";
import { courseLessons } from "./progress";
import type { ActionState } from "./action-state";

/** Marks a lesson finished (done = true) or not finished for the signed-in student. */
export async function setLessonDone(slug: string, lessonId: string, done: boolean): Promise<ActionState> {
  const [client, user] = await Promise.all([supabase(), currentUser()]);
  if (!user || !client) return { error: "error" };
  if (!courseLessons(slug).some(lesson => lesson.id === lessonId)) return { error: "error" };
  const { data: course, error } = await client.from("courses").select("id").eq("slug", slug).single();
  if (error || !course) return { error: "error" };
  const { error: writeError } = done
    ? await client.from("lesson_progress").upsert(
        { user_id: user.id, course_id: course.id, lesson_id: lessonId },
        { onConflict: "user_id,course_id,lesson_id", ignoreDuplicates: true },
      )
    : await client.from("lesson_progress").delete().eq("user_id", user.id).eq("course_id", course.id).eq("lesson_id", lessonId);
  if (writeError) return { error: "error" };
  revalidatePath(`/courses/${encodeURIComponent(slug)}`);
  revalidatePath("/my-courses");
  return {};
}
