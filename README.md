# Kubatana Primary School Website

A mobile-first React and TypeScript website for Kubatana Primary School in Epworth, Harare.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the local address printed by Vite.

## Production build

`npm run build`

The deployable output is in `dist/`.

## Update school information

- School name, motto, address, contacts and office hours: `src/config/schoolConfig.ts`
- Notices and dates: `src/data/notices.ts`
- Academics: `src/data/academics.ts`
- Admissions and documents: `src/data/admissions.ts`
- Leadership names: `src/data/leadership.ts`
- Sports and clubs: `src/data/studentLife.ts`
- Support projects: `src/data/supportProjects.ts`
- The displayed leadership names, 2027 calendar dates, fees and project progress are illustrative demo values. Verify and replace them with school-approved information before presenting the website as an official source.
- Phone, WhatsApp, email and payment channels are intentionally not configured; add only verified official details.
- The Student Life and News galleries include the three supplied school photographs in `public/assets/`. Confirm appropriate parent/guardian consent before public deployment; avoid identifying learners by name. Replace or supplement these sample images with approved, optimized WebP files as needed.
- Replace the reserved `.example` domain in `public/robots.txt` and `public/sitemap.xml` with the verified production domain before launch.

## Staff dashboard and public content (Supabase)

The website shows clearly labelled sample notices, events, document listings, gallery images and site settings until live records are configured. To enable staff management:

1. Create a Supabase project.
2. In the Supabase SQL Editor, run `supabase/schema.sql`. It creates the content tables, row-level access policies, Storage buckets and four sample notices marked as demo content.
3. In Supabase Authentication, create an account for each staff member who may edit notices. Do not enable public sign-ups.
4. Add each approved account to `public.staff_users` using its Auth user ID and email:

   ```sql
   insert into public.staff_users (user_id, email)
   values ('AUTH_USER_UUID', 'staff@example.org');
   ```

5. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project settings. The anon/publishable key is intended for browser use; **never put a service-role key in the frontend or repository**.
6. Restart locally with `npm run dev`. In production, set the same two variables in the hosting provider's environment settings and redeploy.
7. Staff sign in at `/admin` to manage notices, events, documents, the photo gallery, inquiries and site settings. New content is live immediately.

The SQL policies allow public read access to published website content and form submissions, but restrict content management and inquiry access to user IDs explicitly added to `staff_users`. Public enquiries are created with the `Pending` status. Demo content is labelled so it is not mistaken for verified school information.

### Supabase schema expected by the frontend

| Table | Columns used |
| --- | --- |
| `staff_users` | `user_id` (UUID, auth user ID), `email` |
| `notices` | `id`, `title`, `date`, `category`, `summary`, `featured`, `is_demo`, `created_at`, `updated_at` |
| `events` | `id`, `title`, `date`, `time`, `location`, `category`, `description`, `is_demo`, `created_at`, `updated_at` |
| `documents` | `id`, `title`, `category`, `file_path`, `is_demo`, `created_at` |
| `gallery` | `id`, `title`, `caption`, `category`, `file_path`, `is_demo`, `created_at` |
| `inquiries` | `id`, `name`, `contact`, `learner_name`, `stage`, `subject`, `message`, `source`, `status`, `created_at` |
| `site_settings` | `id` (fixed to `1`), `announcement_enabled`, `announcement_message`, `admissions_open`, `admissions_note`, `updated_at` |

The frontend expects two public Storage buckets: **`school-documents`** (PDF, maximum 10 MB) and **`school-gallery`** (JPG/PNG/WebP, maximum 5 MB). `supabase/schema.sql` creates these buckets and the associated public-read and staff-write policies. Live document and gallery records store the object path in `file_path`; their public URLs are derived from Storage.

## Deploy free

### Vercel
Import the repository, select Vite as the framework, use `npm run build` and publish `dist`.

### Netlify
Import the repository and use `npm run build` with `dist` as the publish directory. `_redirects` enables route refreshes.

### Cloudflare Pages
Import the repository, set build command `npm run build`, and publish directory `dist`.
