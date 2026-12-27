-- Manual InstaPay / mobile wallet payments with a transfer receipt the admin confirms.
-- Run once in the Supabase SQL editor, after merging the code that uses it. Safe to run again.
begin;

-- Kashier stays as it was. Manual payments use provider 'instapay' or 'wallet'.
alter table public.payments drop constraint if exists payments_provider_check;
alter table public.payments add constraint payments_provider_check
  check (provider in ('kashier', 'instapay', 'wallet'));

-- pending: waiting for the receipt · review: receipt sent, admin to check
-- paid: confirmed and enrolled · failed: Kashier failure · rejected: admin couldn't confirm the receipt
alter table public.payments drop constraint if exists payments_status_check;
alter table public.payments add constraint payments_status_check
  check (status in ('pending', 'review', 'paid', 'failed', 'rejected'));

alter table public.payments
  add column if not exists receipt_path text,
  add column if not exists receipt_at timestamptz,
  add column if not exists payer_ref text check (payer_ref is null or char_length(payer_ref) <= 100),
  add column if not exists review_note text check (review_note is null or char_length(review_note) <= 300),
  add column if not exists reviewed_at timestamptz;
create index if not exists payments_review_idx on public.payments (created_at desc) where status = 'review';

-- Private bucket for transfer receipts. No storage policies: only the server (service role) reads or writes it.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('payment-receipts', 'payment-receipts', false, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

commit;
