-- Vibe Coding course (Dec 31 2026): course row + private bucket for paid lecture notes (PDF).

insert into public.courses (slug, title, title_ar, description, description_ar, category_id, instructor_name, instructor_name_ar,
  level, duration_hours, price, price_egp, cover_image, curriculum, curriculum_ar, is_featured)
values ('vibe-coding', 'Vibe Coding: Build Apps by Talking to AI', 'الفايب كودينج: ابنِ تطبيقات بالكلام مع الذكاء الاصطناعي',
  'Build real web apps by describing them to AI tools: write a clear brief, add a database and logins, fix what breaks, keep it safe and put it live on your own domain. No coding background needed.',
  'ابنِ تطبيقات ويب حقيقية بوصفها لأدوات الذكاء الاصطناعي: اكتب وصفًا واضحًا، وأضف قاعدة بيانات وتسجيل دخول، وأصلح ما يتعطل، واحمِ تطبيقك وانشره على دومينك الخاص، دون الحاجة إلى خبرة برمجية.',
  'ai', 'Basel', 'باسل', 'beginner', 8, 49, 2650, '/covers/vibe-coding.jpg',
  '["Getting started", "Talking to the AI like a product owner", "Building a real app", "When things break", "Safe and ready for real users", "Final project: ship it"]'::jsonb,
  '["البداية", "تحدّث مع الذكاء الاصطناعي كصاحب منتج", "بناء تطبيق حقيقي", "عندما يتعطل التطبيق", "آمن وجاهز للمستخدمين", "المشروع النهائي: انشره"]'::jsonb,
  true)
on conflict (slug) do nothing;

-- Private bucket for paid lecture notes. Booked students read them through signed URLs.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lesson-pdfs', 'lesson-pdfs', false, 20971520, array['application/pdf'])
on conflict (id) do update set public = false;

-- Object paths are "<course slug>/<lesson>.pdf". A signed-in student can read a
-- course's notes only while they have an enrollment for that course.
create policy "Enrolled students read lesson notes" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'lesson-pdfs'
    and exists (
      select 1
      from public.enrollments e
      join public.courses c on c.id = e.course_id
      where e.user_id = (select auth.uid())
        and c.slug = (storage.foldername(name))[1]
    )
  );
