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
- Replace placeholder art in `public/assets/` with consented, optimized WebP or SVG files.
- Replace the reserved `.example` domain in `public/robots.txt` and `public/sitemap.xml` with the verified production domain before launch.

## Staff-managed notices (Supabase)

The site shows clearly labelled sample notices until Supabase is configured. To enable staff editing:

1. Create a Supabase project.
2. In the Supabase SQL Editor, run `supabase/schema.sql`. It creates the notices table, row-level access policies, and four sample notices marked as demo content.
3. In Supabase Authentication, create an account for each staff member who may edit notices. Do not enable public sign-ups.
4. Add each approved account to `public.staff_users` using its Auth user ID and email:

   ```sql
   insert into public.staff_users (user_id, email)
   values ('AUTH_USER_UUID', 'staff@example.org');
   ```

5. Copy `.env.example` to `.env.local` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the Supabase project settings. The anon/publishable key is intended for browser use; **never put a service-role key in the frontend or repository**.
6. Restart locally with `npm run dev`. In production, set the same two variables in the hosting provider's environment settings and redeploy.
7. Staff sign in at `/admin` to publish, edit or delete notices. Editing a demo notice converts it to a regular notice. New notices are live immediately.

The SQL policies allow public read access but restrict create/update/delete operations to user IDs explicitly added to `staff_users`. Demo notices are labelled in the public site so they are not mistaken for verified school announcements.

## Deploy free

### Vercel
Import the repository, select Vite as the framework, use `npm run build` and publish `dist`.

### Netlify
Import the repository and use `npm run build` with `dist` as the publish directory. `_redirects` enables route refreshes.

### Cloudflare Pages
Import the repository, set build command `npm run build`, and publish directory `dist`.
