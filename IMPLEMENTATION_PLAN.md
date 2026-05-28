# Club Events App Implementation Plan

## Goal
Build a very small, self-hostable club events app for a paddling society using:
- Next.js App Router
- TypeScript
- SQLite
- Drizzle ORM
- simple email/password auth
- server-rendered pages and server actions

## Product scope

### Member features
- Log in with email and password
- View upcoming events
- View event details
- Attend an event
- Cancel attendance
- View a personal "My Events" page

### Admin features
- Log in as admin
- Create one-off events
- Edit events
- Cancel events
- Create recurring event series
- Generate event occurrences from a series
- View attendee lists

## Technical decisions

### Framework
Use **Next.js App Router** with **React Server Components** by default.

Why:
- one codebase for frontend + backend
- simple deployment on a small Node server
- built-in routing, forms, layouts, redirects, metadata
- server actions let us avoid building a separate API for the MVP

### Database
Use **SQLite** with **Drizzle ORM**.

### Drizzle note
The installed `drizzle-orm-d1` skill is focused on **Cloudflare D1**, not plain Node + SQLite. For this app we will rely on the official Drizzle SQLite documentation instead of copying D1-specific patterns.

Relevant doc direction:
- Drizzle SQLite / better-sqlite3 docs
- Drizzle schema declaration docs
- Drizzle migrations docs

### Authentication
Use **Auth.js** with a **Credentials provider** and **JWT sessions**.

Reasoning:
- no OAuth needed for this club app
- avoids extra auth tables and complexity for the MVP
- lets us keep a simple `users` table with password hashes
- works well with App Router and server actions

### Validation
Use **Zod** for server-side form validation.

### Styling
Use **Tailwind CSS** and a very small set of reusable UI components.

## Best-practice implementation approach

### Next.js principles
- Prefer server components by default
- Only use client components for interactive UI that truly needs it
- Use server actions for mutations
- Keep DB access on the server only
- Keep route protection in server-side helpers/layouts, not only client-side
- Keep component boundaries small and compositional

### React principles
- Avoid prop explosion
- Use composition for reusable form/layout pieces
- Keep mutation logic on the server
- Avoid unnecessary client state for data already available on the server

## Data model

### users
- `id`
- `name`
- `email` unique
- `passwordHash`
- `role` (`admin` | `member`)
- `active`
- `createdAt`
- `updatedAt`

### events
Each row is a real event occurrence.
- `id`
- `title`
- `description`
- `startsAt`
- `endsAt`
- `locationName`
- `locationAddress`
- `locationNotes`
- `status` (`scheduled` | `cancelled`)
- `createdByUserId`
- `recurrenceSeriesId` nullable
- `createdAt`
- `updatedAt`

### event_attendees
Join table for attendance.
- `eventId`
- `userId`
- `createdAt`

Constraint:
- unique `(eventId, userId)`

### recurrence_series
Stores recurring event settings.
- `id`
- `title`
- `description`
- `weekday` (0-6)
- `startTime` (`HH:mm`)
- `endTime` (`HH:mm`)
- `locationName`
- `locationAddress`
- `locationNotes`
- `startDate`
- `endDate`
- `active`
- `createdByUserId`
- `createdAt`
- `updatedAt`

## Recurring events strategy
Do **not** calculate recurring events dynamically at read time.

Instead:
1. store a recurrence series
2. generate normal event rows for each occurrence
3. allow editing/cancelling the generated events individually

This keeps attendance logic simple and reliable.

## Route plan

### Public
- `/login`

### Member area
- `/events` — upcoming events list
- `/events/[id]` — event details + attend/cancel
- `/my-events` — events the current user is attending

### Admin area
- `/admin`
- `/admin/events`
- `/admin/events/new`
- `/admin/events/[id]/edit`
- `/admin/events/[id]/attendees`
- `/admin/series`
- `/admin/series/new`
- `/admin/series/[id]/generate`

## Authorization rules
- Guests can only access `/login`
- Members can access member pages
- Admins can access everything in `/admin`
- Members can only create/delete their own attendance
- Event creation/edit/cancellation is admin-only

## App structure

```text
src/
  app/
    (auth)/login/
    (app)/events/
    (app)/events/[id]/
    (app)/my-events/
    admin/
    api/auth/[...nextauth]/
  components/
    ui/
    forms/
    layout/
    events/
  db/
    schema.ts
    index.ts
    queries/
  lib/
    auth.ts
    auth-actions.ts
    permissions.ts
    validations.ts
    recurrence.ts
    utils.ts
  actions/
    event-actions.ts
    attendance-actions.ts
    auth-actions.ts
```

## Build phases

### Phase 1: foundation
- scaffold Next.js app
- add Drizzle and SQLite wiring
- add auth setup
- add base layout and navigation
- add shared UI helpers

### Phase 2: data and auth
- create schema
- create migration
- add seed script for admin + sample members/events
- implement login/logout
- implement route protection helpers

### Phase 3: member flows
- upcoming events page
- event details page
- attend action
- cancel attendance action
- my events page

### Phase 4: admin flows
- admin dashboard
- event create/edit/cancel forms
- attendee list page
- recurring series create form
- occurrence generation action

### Phase 5: polish
- empty states
- validation messages
- cancelled event presentation
- README with local/dev/deploy instructions

## Initial deliverables
The first build should include:
- working login
- seeded admin user
- seeded sample member user
- event CRUD for admin
- attend/cancel for members
- recurring series generation
- SQLite migrations and seed
- clear README

## Operational plan
- store SQLite DB in `data/app.db`
- enable WAL mode for SQLite
- exclude DB and env files from git
- keep setup small enough for a VPS with Node and npm

## Risks and mitigations

### Auth complexity
Mitigation:
- use credentials only
- use bcrypt password hashes
- keep session strategy JWT-based for MVP

### Recurrence edge cases
Mitigation:
- store simple weekly recurrence only in v1
- generate actual events up front
- validate duplicates before generation

### Drizzle version drift
Mitigation:
- use official Drizzle docs for SQLite patterns
- avoid D1-specific guidance from the installed skill
- keep schema and migration setup conventional

## Planned commands
- create Next app
- install Drizzle, Auth.js, validation, password hashing dependencies
- create schema and migrations
- run seed script
- verify app with local build

## Definition of done
- app starts locally with `npm run dev`
- DB can be created/migrated/seeded with npm scripts
- admin can log in and manage events
- member can log in and attend/cancel events
- recurring series can generate future events
- project includes documentation for setup and deployment
