-- Private bucket for paid lesson videos. Booked students read them through signed URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-videos', 'lesson-videos', false, 52428800, array['video/mp4'])
on conflict (id) do update set public = false;

-- Object paths are "<course slug>/<lesson>.mp4". A signed-in student can read a
-- course's videos only while they have an enrollment for that course.
create policy "Enrolled students read lesson videos" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'lesson-videos'
    and exists (
      select 1
      from public.enrollments e
      join public.courses c on c.id = e.course_id
      where e.user_id = (select auth.uid())
        and c.slug = (storage.foldername(name))[1]
    )
  );
