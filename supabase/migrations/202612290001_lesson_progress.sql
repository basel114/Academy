-- Lessons a student has finished. One row per (student, course, lesson id like "1.2").
-- A student can only record progress on a course they are enrolled in.
begin;
create table if not exists public.lesson_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  lesson_id text not null check (lesson_id ~ '^[0-9]{1,2}\.[0-9]{1,2}$'),
  completed_at timestamptz not null default now(),
  primary key (user_id, course_id, lesson_id)
);
create index if not exists lesson_progress_recent on public.lesson_progress (user_id, completed_at desc);
alter table public.lesson_progress enable row level security;
revoke all on public.lesson_progress from anon, authenticated;
grant select, insert, delete on public.lesson_progress to authenticated;
create policy "Read own progress" on public.lesson_progress for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Record progress on enrolled courses" on public.lesson_progress for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.enrollments e where e.user_id = (select auth.uid()) and e.course_id = lesson_progress.course_id)
  );
create policy "Clear own progress" on public.lesson_progress for delete to authenticated
  using ((select auth.uid()) = user_id);
commit;
