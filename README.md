# SimCare MVP

SimCare is a full-stack MVP for generating realistic counseling training scenarios for an AI voice agent.

## Stack

- Next.js 16 App Router (requested Next.js 15+ App Router conventions)
- TypeScript (strict)
- Tailwind CSS v4
- shadcn-style UI primitives (`components/ui`)
- Supabase-ready storage with latest SSR client patterns (`@supabase/ssr`)
- OpenAI API (strict JSON schema output)

## Features

- Landing page (`/`) with startup-style hero design matching the provided color direction.
- Dashboard (`/dashboard`) with case cards, status badges, empty states, and summary stats.
- New case workflow (`/cases/new`) with structured form, Zod validation, loading states, and server-side generation.
- Case detail/editor (`/cases/[id]`) with tabs:
  - Overview
  - Patient
  - Rubric
  - Debrief
  - Raw JSON
- Actions:
  - Save
  - Regenerate section (`debriefQuestions`, `suggestedRubric`, `firstPatientOpeningLine`)
  - Duplicate
  - Delete
- Toast feedback for success/error.
- Loading skeletons and global error boundary.

## Project Structure

- `src/app` - routes, pages, API handlers
- `src/components` - UI + feature components
- `src/lib` - schemas, AI generation, data access, actions
- `src/types` - shared TypeScript types
- `db` - Supabase schema, seed SQL, and local sample data

## Environment

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Required for generation:

- `OPENAI_API_KEY`

Optional:

- `OPENAI_MODEL` (default `gpt-4.1-mini`)
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY` (server-only)
- `DEMO_USER_ID`

Legacy fallback env names are still supported:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

If Supabase env vars are missing, the app uses local file storage at `db/local-data.json` seeded from `db/sample-cases.json`.
If Supabase env vars are present but tables are not created yet, the app automatically falls back to local storage until schema is applied.

## Bun Commands

```bash
bun install
bun dev
bun run lint
bun run build
```

Open [http://localhost:3000](http://localhost:3000).

## Supabase Setup

Run SQL in this order:

1. `db/schema.sql`
2. `db/seed.sql` (optional sample row)

Tables created:

- `users`
- `cases`
- `case_generations`

Each `cases` row stores:

- `id`
- `user_id`
- `title`
- `status`
- `input_fields` (JSONB)
- `generated_output` (JSONB)
- `created_at`
- `updated_at`

## AI Generation Details

- OpenAI calls run server-side only.
- Strict JSON schema output enforced via `response_format: json_schema`.
- Output is validated with Zod before saving.
- Regeneration endpoints support partial section refresh with context continuity.
- Errors from malformed JSON / API failures return safe user-facing messages.

## API Endpoints

- `PATCH /api/cases/[id]` - save full case edits
- `DELETE /api/cases/[id]` - delete case
- `POST /api/cases/[id]/duplicate` - duplicate case
- `POST /api/cases/[id]/regenerate` - regenerate selected section

## Notes

- Auth is intentionally skipped for MVP; a demo user id is used server-side.
- Includes modern Supabase utility clients in `src/lib/supabase`:
  - `browser.ts` (`createBrowserClient`)
  - `server.ts` (`createServerClient` + cookies)
  - `admin.ts` (server-only secret/admin client)
- Schema includes RLS policies and indexes aligned with Supabase/Postgres best-practice guidance.
