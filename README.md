# Framery Flow — Smart Office Pod Management

Framery Flow is a Next.js application for monitoring and reserving office pods. It uses Supabase for data (pods + bookings), auth, and realtime updates, delivering an efficient reservation experience with a clean, light-only design.

## Features

- **Pods Management:** List, filter, and inspect pods in the floor map.
- **Reservations:** Create bookings with overlap checks via a Supabase RPC.
- **Realtime Updates:** Live changes to pod status via Supabase Realtime.
- **Auth:** Protect bookings; prompt sign-in when required.
- **Calendar & Analytics:** Calendar view of reservations and basic analytics.
- **Routing:** Dedicated pages for Pods, Bookings, Calendar, Analytics, Settings, Login, and Home.
- **Design:** Light theme only (dark theme disabled).

## Tech Stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS
- Supabase (Postgres, Auth, Realtime) via `@supabase/supabase-js`

## Quick Start

1. Install dependencies and start the dev server:

```bash
npm install
npm run dev
```

2. Open the app at http://localhost:3000.

3. Set up Supabase (see below) to enable pods and bookings data.

## Environment Variables

Create `.env.local` in the project root with:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVICE_ROLE_KEY
```

Notes:
- Ensure the filename is `.env.local` (not `.env local`).
- The service role key is used server-side for privileged operations.

## Supabase Setup

1. In your Supabase project, open the SQL editor and run [supabase/schema.sql](supabase/schema.sql). This creates tables (`pods`, `bookings`), policies, helper functions, and seeds.
2. Refresh the PostgREST schema cache in Supabase if you encounter cache-related errors.
3. Optional: Enable an Auth provider (e.g., Google) and add authorized redirect URL `http://localhost:3000`.

## Seeding Data

After the tables exist and are visible to PostgREST:

```bash
curl -X POST http://localhost:3000/api/seed
```

This upserts mock pods. You can verify:

```bash
curl http://localhost:3000/api/pods
```

## API Endpoints

- **Pods:** [src/app/api/pods/route.ts](src/app/api/pods/route.ts)
	- `GET /api/pods` → list pods
- **Bookings:** [src/app/api/bookings/route.ts](src/app/api/bookings/route.ts)
	- `GET /api/bookings?podId=...` → list bookings for a pod
	- `POST /api/bookings` → create a booking (auth required)
- **Calendar:** [src/app/api/calendar/route.ts](src/app/api/calendar/route.ts)
	- `GET /api/calendar` → aggregate pods + bookings
- **Seed:** [src/app/api/seed/route.ts](src/app/api/seed/route.ts)
	- `POST /api/seed` → upsert mock pods (requires tables to exist)

## Pages & Components

- **Home / Dashboard:** [src/app/page.tsx](src/app/page.tsx)
- **Pods List:** [src/app/pods/page.tsx](src/app/pods/page.tsx)
- **Bookings:** [src/app/bookings/page.tsx](src/app/bookings/page.tsx)
- **Calendar:** [src/app/calendar/page.tsx](src/app/calendar/page.tsx) with [src/components/CalendarView.tsx](src/components/CalendarView.tsx)
- **Analytics:** [src/app/analytics/page.tsx](src/app/analytics/page.tsx)
- **Settings:** [src/app/settings/page.tsx](src/app/settings/page.tsx) (theme customization disabled)
- **Login:** [src/app/login/page.tsx](src/app/login/page.tsx)
- **Header:** [src/components/Header.tsx](src/components/Header.tsx)
- **Floor Map:** [src/components/Floormap.tsx](src/components/Floormap.tsx)
- **Pod Detail:** [src/components/PodsDetail.tsx](src/components/PodsDetail.tsx)
- **Filters:** [src/components/FilterBar.tsx](src/components/FilterBar.tsx)

## Project Structure

```
eslint.config.mjs
next-env.d.ts
next.config.ts
package.json
postcss.config.mjs
README.md
tsconfig.json
public/
src/
	app/
		globals.css
		layout.tsx
		page.tsx
		settings/page.tsx
		pods/page.tsx
		bookings/page.tsx
		analytics/page.tsx
		calendar/page.tsx
		login/page.tsx
	components/
		FilterBar.tsx
		Floormap.tsx
		PodsDetail.tsx
		CalendarView.tsx
		Header.tsx
	data/
		mockPods.ts
		supabasePods.ts
		supabaseBookings.ts
	lib/
		supabaseClient.ts
		supabaseServerClient.ts
	types/
		office.ts
supabase/
	schema.sql
```

## Troubleshooting

- **PGRST205: Table not in schema cache**
	- Cause: Tables created but not yet in PostgREST cache.
	- Fix: Refresh the schema cache in Supabase; confirm tables exist; re-run [supabase/schema.sql](supabase/schema.sql) if needed.
- **Empty calendar/pods data**
	- Cause: Supabase not set up or tables missing.
	- Fix: Apply the schema and seed, then verify with `curl /api/pods` and `curl /api/calendar`.
- **Env not loaded**
	- Ensure the file is named `.env.local` and server restarted.

## Development

Common commands:

```bash
npm install          # install dependencies
npm run dev          # start the Next.js dev server
```

Supabase verification:

```bash
curl http://localhost:3000/api/pods
curl http://localhost:3000/api/calendar
```

---

Looking to extend the app (e.g., admin tools, richer analytics, re-enabling dark theme)? Open an issue or start with the components listed above.
