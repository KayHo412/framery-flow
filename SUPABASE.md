# Supabase Integration

This project includes a minimal Supabase setup.

## Prerequisites
- A Supabase project (URL and public anon key)
- A `pods` table with columns compatible with `Pod` in [src/types/office.ts](src/types/office.ts)

## Install SDK

```bash
npm install @supabase/supabase-js
```

## Configure Environment

Copy `.env.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY
```

## Client & Data Helpers
- Supabase client: [src/lib/supabaseClient.ts](src/lib/supabaseClient.ts)
- Pods helper: [src/data/supabasePods.ts](src/data/supabasePods.ts)
- Optional API: [src/app/api/pods/route.ts](src/app/api/pods/route.ts)

## Verify

```bash
npm run dev
curl http://localhost:3000/api/pods
```

You should see JSON results if env and schema are correct.
