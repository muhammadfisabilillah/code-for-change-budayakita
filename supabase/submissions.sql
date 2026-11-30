-- ============================================================================
-- BudayaKita Global — community culture submissions
--
-- Run in the Neon/Supabase SQL editor, or locally with:
--   npm run migrate:submissions
--
-- Design: the public may SUBMIT, but nobody except a reviewer can READ the
-- submissions through the anon key. The server-side API uses DATABASE_URL and
-- is the only writer/reader in the application.
-- ============================================================================

create extension if not exists "pgcrypto";

create table if not exists public.culture_submissions (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  status          text not null default 'pending'
                    check (status in ('pending', 'approved', 'rejected')),
  name            text not null,
  country         text not null,
  type            text not null
                    check (type in ('Food', 'Dance', 'Art', 'Language', 'Other')),
  description     text not null,
  alt_text        text not null,
  image_url       text,
  image_credit    text,
  source_url      text,
  submitter_email text,
  notes           text
);

create index if not exists culture_submissions_status_idx
  on public.culture_submissions (status);

alter table public.culture_submissions enable row level security;

-- Anon/authenticated users can INSERT only. No SELECT policy is granted, so
-- submitted records stay private until a reviewer promotes them.
-- `public` is used instead of Supabase's anon/authenticated roles because the
-- primary database is Neon.
drop policy if exists "Anyone can submit a culture" on public.culture_submissions;
create policy "Anyone can submit a culture"
  on public.culture_submissions for insert
  to public
  with check (true);
