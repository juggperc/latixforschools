# Latix for Schools

Serverless AI assistant platform for K-12 schools.

Latix helps school offices answer repetitive parent questions using approved school knowledge (website + documents), while enforcing safety boundaries and escalation rules.

## Product Overview

- School-specific auth and admin dashboard
- Knowledge ingestion from website crawl + uploaded files (PDF, DOCX, TXT)
- Parent-facing chat portal per school slug (`/p/[slug]`)
- Conversation audit trail for school admins
- Lead capture for parent callback requests
- Safety-first responses with escalation for sensitive topics

## Tech Stack

- Next.js 14 (App Router, TypeScript)
- TailwindCSS + shadcn-style component primitives
- Geist font, light theme MVP
- NextAuth Credentials provider
- Prisma + Supabase Postgres
- Supabase Storage for documents + logos
- OpenRouter chat completions + embeddings
- Vercel serverless deployment target

## Core Routes

- `/` Marketing landing page
- `/auth/register` School onboarding
- `/auth/login` School login
- `/school` Knowledge tab (crawl/upload/manage docs)
- `/school/portal` Parent portal setup (branding, safety, escalation)
- `/school/conversations` Audit log for chats
- `/p/[slug]` Parent chat portal

## API Endpoints

- `POST /api/auth/register`
- `GET|POST /api/auth/[...nextauth]`
- `POST /api/school/upload`
- `POST /api/school/site-crawl`
- `POST /api/school/documents/:id/reprocess`
- `DELETE /api/school/documents/:id`
- `GET|PATCH /api/school/settings`
- `POST /api/school/logo-upload`
- `POST /api/chat/:slug`
- `POST /api/chat/:slug/lead`

## Safety & Privacy Controls

- Assistant is instructed to use only approved school knowledge context.
- Sensitive requests (health, mental health, legal, bullying incidents, disciplinary actions, grades, student-specific concerns) are escalated to school contacts.
- Output keyword safety check can overwrite risky model responses with escalation text.
- Fallback on uncertainty: `I’m not sure, please contact the school.`
- Parent lead capture is limited to name/email/phone/message fields.

## Data Model

Prisma schema includes:

- `schools`
- `users`
- `documents`
- `document_chunks`
- `conversations`
- `messages`
- `leads`
- `school_settings`
- `subscriptions`
- `admin_users`

See: `prisma/schema.prisma`

## Local Setup

1. Install dependencies

```bash
npm install
```

2. Configure environment

```bash
cp .env.example .env
```

3. Set up Supabase

- Create a storage bucket (default: `school-docs`)
- Fill `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`

4. Generate Prisma client and push schema

```bash
npm run prisma:generate
npm run prisma:push
```

5. (Optional) Enable pgvector in Supabase

Run SQL in `prisma/pgvector.sql`.

6. Run locally

```bash
npm run dev
```

## Build & Validate

```bash
npm run lint
npm run build
```

## Deployment (Vercel)

1. Import this repo into Vercel
2. Set all `.env` variables in Vercel Project Settings
3. Deploy

## Notes

- For MVP simplicity, document processing runs inside serverless API flows (no separate worker queue).
- Embedding arrays are stored in `embedding_values` JSON for compatibility while pgvector support is prepared.
