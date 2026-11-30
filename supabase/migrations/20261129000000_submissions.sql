-- Review queue for the Suggest a resource and Report a problem forms.
-- Run in the Supabase SQL Editor, or `supabase db push` with the CLI.
create table if not exists public.submissions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('suggestion', 'report')),
  data jsonb not null,
  status text not null default 'new' check (status in ('new', 'accepted', 'rejected'))
);

alter table public.submissions enable row level security;

-- Site visitors may add submissions but never read, change or delete them.
-- Reviewers use the Supabase dashboard, which bypasses RLS.
drop policy if exists "visitors can submit" on public.submissions;
create policy "visitors can submit"
  on public.submissions for insert to anon
  with check (kind in ('suggestion', 'report') and status = 'new');

grant insert on public.submissions to anon;
