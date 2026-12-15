# Dharma K.C. — MP Portal

Official portal for **Hon. Dharma Raj K.C.**, Member of Parliament, Lamjung-1, House of Representatives, Nepal.

## Stack

- Next.js 16 (App Router, Turbopack) + TypeScript
- Tailwind CSS + CSS variables for design tokens
- `next/font` for Noto Sans/Serif Devanagari, Space Grotesk, JetBrains Mono, Fraunces
- Client-side NE/EN language toggle with `localStorage` persistence
- Local typed content modules under `content/` (ported from the design handoff)

## Getting started

```bash
npm install
cp .env.example .env.local        # then set DATABASE_URL (Postgres)
npx prisma migrate deploy         # create the tables
npx prisma db seed                # places and videos
npm run admin -- set <username>   # create a portal login (asks for a password)
npm run dev
```

The scripts other than `npm run dev` read `DATABASE_URL` from the environment or
from `.env`.

## Project layout

```
app/            Pages, public API routes (app/api), admin portal (app/admin)
components/     Section components (Hero, ProjectTracker, LamjungMap, ...)
content/        Fixed NE/EN lists, plus the defaults for editable text
lib/security/   Validation, rate limiting and request checks
lib/admin/      Admin sessions, passwords and the endpoint wrapper
prisma/         Database schema, migrations and seed
deploy/         systemd and Caddy files for the production server
```

## Admin portal

`/admin` manages the same database the public site reads: site content (MP
profile, contact details, call for experts), events, projects, videos, places,
and the grievance, project, diaspora and Krishi Bank submissions.

There is no default login. Accounts are created on the server with
`npm run admin -- set <username>`; `remove <username>` and `list` also work.
Sessions are stored server-side, last 8 hours, and end on logout or password
change. Sign-ins and changes are recorded under Account & activity.

Every admin endpoint is wrapped in `adminRoute` (`lib/admin/handler.ts`), which
checks the session before any handler code runs. Use it for new endpoints.

## Public forms

Forms accept small same-site JSON only, validate every field, and are limited to
8 submissions an hour per visitor. The limiter trusts `X-Real-IP`, so the app
must only be reachable through a proxy that sets that header.

Forms don't accept files yet.

## Krishi Bank

Sellers and buyers are listed publicly with their phone number as soon as they
submit the form, which requires them to agree to that. The office can hide or
remove any entry in the portal (`isPublic`). `GET /api/krishi-bank` returns the
public entries only, without reference IDs, and is rate limited.

A farmer's listing is texted to buyers registered for the same produce, but only
buyers the office has approved in the portal. SMS stays off until
`SPARROW_SMS_TOKEN` and `SPARROW_SMS_FROM` are set, and `SMS_DAILY_CAP` limits
the total per day.

## Editing other copy

Interface strings live in `lib/i18n.tsx` (`STR`), with `.ne` and `.en` versions.
