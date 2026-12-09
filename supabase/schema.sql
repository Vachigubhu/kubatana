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

create table public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  date date not null,
  time time not null,
  location text not null check (char_length(location) between 1 and 120),
  category text not null check (category in ('Academic', 'Sports', 'Cultural', 'Community', 'General')),
  description text not null check (char_length(description) between 1 and 1000),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index events_date_idx on public.events (date);
alter table public.events enable row level security;
create policy "Events are publicly readable" on public.events for select to anon, authenticated using (true);
create policy "Authorized staff can create events" on public.events for insert to authenticated
  with check (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
create policy "Authorized staff can update events" on public.events for update to authenticated
  using (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()))
  with check (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
create policy "Authorized staff can delete events" on public.events for delete to authenticated
  using (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
grant select on public.events to anon, authenticated;
grant insert, update, delete on public.events to authenticated;

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  category text not null check (category in ('Admissions', 'Fees', 'Circulars', 'Academics')),
  file_path text not null unique,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.documents enable row level security;
create policy "Documents are publicly readable" on public.documents for select to anon, authenticated using (true);
create policy "Authorized staff can create documents" on public.documents for insert to authenticated
  with check (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
create policy "Authorized staff can delete documents" on public.documents for delete to authenticated
  using (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
grant select on public.documents to anon, authenticated;
grant insert, delete on public.documents to authenticated;

create table public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  caption text not null default '' check (char_length(caption) <= 250),
  category text not null check (category in ('Sports', 'Academics', 'Cultural', 'Campus')),
  file_path text not null unique,
  is_demo boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.gallery enable row level security;
create policy "Gallery is publicly readable" on public.gallery for select to anon, authenticated using (true);
create policy "Authorized staff can add gallery images" on public.gallery for insert to authenticated
  with check (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
create policy "Authorized staff can delete gallery images" on public.gallery for delete to authenticated
  using (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
grant select on public.gallery to anon, authenticated;
grant insert, delete on public.gallery to authenticated;

create table public.site_settings (
  id integer primary key check (id = 1),
  announcement_enabled boolean not null default true,
  announcement_message text not null check (char_length(announcement_message) between 1 and 240),
  admissions_open boolean not null default true,
  admissions_note text not null check (char_length(admissions_note) between 1 and 240),
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;
create policy "Site settings are publicly readable" on public.site_settings for select to anon, authenticated using (true);
create policy "Authorized staff can create site settings" on public.site_settings for insert to authenticated
  with check (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
create policy "Authorized staff can update site settings" on public.site_settings for update to authenticated
  using (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()))
  with check (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
grant select on public.site_settings to anon, authenticated;
grant insert, update on public.site_settings to authenticated;

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  contact text not null check (char_length(contact) between 1 and 160),
  learner_name text,
  stage text,
  subject text not null check (char_length(subject) between 1 and 160),
  message text not null check (char_length(message) between 1 and 2000),
  source text not null check (source in ('admissions', 'contact')),
  status text not null default 'Pending' check (status in ('Pending', 'Contacted', 'Resolved')),
  created_at timestamptz not null default now()
);

create index inquiries_status_created_at_idx on public.inquiries (status, created_at desc);
alter table public.inquiries enable row level security;
create policy "Public can submit pending inquiries" on public.inquiries for insert to anon, authenticated
  with check (status = 'Pending');
create policy "Authorized staff can read inquiries" on public.inquiries for select to authenticated
  using (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
create policy "Authorized staff can update inquiries" on public.inquiries for update to authenticated
  using (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()))
  with check (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
create policy "Authorized staff can delete inquiries" on public.inquiries for delete to authenticated
  using (exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
grant insert on public.inquiries to anon, authenticated;
grant select, update, delete on public.inquiries to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('school-documents', 'school-documents', true, 10485760, array['application/pdf']),
  ('school-gallery', 'school-gallery', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

create policy "School documents are publicly readable" on storage.objects for select to anon, authenticated
  using (bucket_id = 'school-documents');
create policy "Staff can upload school documents" on storage.objects for insert to authenticated
  with check (bucket_id = 'school-documents' and exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
create policy "Staff can delete school documents" on storage.objects for delete to authenticated
  using (bucket_id = 'school-documents' and exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
create policy "School gallery is publicly readable" on storage.objects for select to anon, authenticated
  using (bucket_id = 'school-gallery');
create policy "Staff can upload gallery images" on storage.objects for insert to authenticated
  with check (bucket_id = 'school-gallery' and exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
create policy "Staff can delete gallery images" on storage.objects for delete to authenticated
  using (bucket_id = 'school-gallery' and exists (select 1 from public.staff_users where staff_users.user_id = auth.uid()));
