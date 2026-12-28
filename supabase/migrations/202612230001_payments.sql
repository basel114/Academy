-- Online payments for paid courses (Kashier hosted checkout).
-- Run once in the Supabase SQL editor, after merging the code that uses it.
begin;

-- Price students pay online, in Egyptian pounds. Checkout stays hidden until it is set.
alter table public.courses
  add column if not exists price_egp numeric(10,2) check (price_egp is null or price_egp > 0);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete restrict,
  provider text not null default 'kashier' check (provider = 'kashier'),
  amount numeric(10,2) not null check (amount > 0),
  currency text not null default 'EGP' check (currency = 'EGP'),
  status text not null default 'pending' check (status in ('pending', 'paid', 'failed')),
  provider_session_id text unique,
  provider_transaction_id text,
  method text,
  created_at timestamptz not null default now(),
  paid_at timestamptz
);
create index if not exists payments_user_idx on public.payments (user_id, created_at desc);

alter table public.payments enable row level security;
revoke all on public.payments from anon, authenticated;
grant select on public.payments to authenticated;
-- Students read their own payments. Only the server (service role) writes them.
create policy "Read own payments" on public.payments for select to authenticated
  using ((select auth.uid()) = user_id);

-- Bookings: students may book and cancel free courses themselves.
-- Paid courses are enrolled only by the verified payment webhook (service role).
drop policy if exists "Own enrollments" on public.enrollments;
revoke update on public.enrollments from authenticated;
create policy "Read own enrollments" on public.enrollments for select to authenticated
  using ((select auth.uid()) = user_id);
create policy "Book free courses" on public.enrollments for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and exists (select 1 from public.courses c where c.id = course_id and c.price = 0)
  );
create policy "Cancel free courses" on public.enrollments for delete to authenticated
  using (
    (select auth.uid()) = user_id
    and exists (select 1 from public.courses c where c.id = course_id and c.price = 0)
  );

-- Admin role. Only the SQL editor (database owner) or the service role can set it:
-- signed-in users can read their own profile but can no longer write profile rows.
alter table public.profiles
  add column if not exists role text not null default 'student' check (role in ('student', 'admin'));
revoke insert, update, delete on public.profiles from authenticated;
drop policy if exists "Own profile" on public.profiles;
create policy "Read own profile" on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

commit;
