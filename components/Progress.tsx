"use client";
import { useOptimistic, useTransition } from "react";
import { CheckCircle2, Circle } from "lucide-react";
import { setLessonDone } from "@/lib/progress-actions";
import { messages, type Locale } from "@/lib/messages";

/** A lesson video that marks the lesson finished when it plays to the end. */
export function TrackedVideo({ slug, lessonId, done, src, poster, label }: {
  slug: string; lessonId: string; done: boolean; src: string; poster: string; label: string;
}) {
  const [, start] = useTransition();
  return <video className="lesson-video" controls preload="none" playsInline poster={poster} aria-label={label}
    onEnded={() => { if (!done) start(async () => { await setLessonDone(slug, lessonId, true); }); }}>
    <source src={src} type="video/mp4"/>
  </video>;
}

/** Button a student uses to mark a lesson finished or not finished. */
export function LessonDoneToggle({ slug, lessonId, done, locale }: { slug: string; lessonId: string; done: boolean; locale: Locale }) {
  const t = messages[locale];
  const [shown, setShown] = useOptimistic(done);
  const [pending, start] = useTransition();
  return <button type="button" className={`lesson-done${shown ? " is-done" : ""}`} aria-pressed={shown} disabled={pending}
    onClick={() => start(async () => { setShown(!shown); await setLessonDone(slug, lessonId, !shown); })}>
    {shown ? <CheckCircle2 size={16} aria-hidden="true"/> : <Circle size={16} aria-hidden="true"/>}
    {shown ? t.lessonDone : t.markDone}
  </button>;
}

export function ProgressBar({ percent, label }: { percent: number; label: string }) {
  return <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={label}>
    <span style={{ width: `${percent}%` }}/>
  </div>;
}
