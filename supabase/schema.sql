create table public.staff_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique
);

alter table public.staff_users enable row level security;

create policy "Staff can read their own authorization"
  on public.staff_users
  for select
  to authenticated
  using (auth.uid() = user_id);

grant select on public.staff_users to authenticated;

create table public.notices (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  date date not null,
  category text not null check (category in ('Admissions', 'Academic', 'SDC', 'Sports', 'General')),
  summary text not null check (char_length(summary) between 1 and 1000),
  featured boolean not null default false,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notices_date_idx on public.notices (date desc);

create function public.set_notice_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger notices_updated_at
  before update on public.notices
  for each row
  execute function public.set_notice_updated_at();

alter table public.notices enable row level security;

create policy "Notices are publicly readable"
  on public.notices
  for select
  to anon, authenticated
  using (true);

create policy "Authorized staff can create notices"
  on public.notices
  for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.staff_users
      where staff_users.user_id = auth.uid()
    )
  );

create policy "Authorized staff can update notices"
  on public.notices
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.staff_users
      where staff_users.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1
      from public.staff_users
      where staff_users.user_id = auth.uid()
    )
  );

create policy "Authorized staff can delete notices"
  on public.notices
  for delete
  to authenticated
  using (
    exists (
      select 1
      from public.staff_users
      where staff_users.user_id = auth.uid()
    )
  );

grant select on public.notices to anon, authenticated;
grant insert, update, delete on public.notices to authenticated;

insert into public.notices (title, date, category, summary, featured, is_demo)
values
  ('Term opening arrangements', '2027-01-12', 'Academic', 'DEMO SAMPLE — Replace with verified reporting times, book requirements and uniform arrangements.', true, true),
  ('ECD A and B enrolment enquiries', '2027-01-15', 'Admissions', 'DEMO SAMPLE — Replace with confirmed enrolment dates and official school office guidance.', true, true),
  ('School Development Committee meeting', '2027-01-20', 'SDC', 'DEMO SAMPLE — Replace with the confirmed SDC meeting date, time and venue.', true, true),
  ('Inter-house sports programme', '2027-02-05', 'Sports', 'DEMO SAMPLE — Replace with the approved sports schedule and learner guidance.', false, true);
