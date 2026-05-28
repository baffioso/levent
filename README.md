# Paddle Club Events

Small self-hosted club events app built with:

- Next.js App Router
- TypeScript
- SQLite
- Drizzle ORM
- Auth.js credentials login
- Tailwind CSS
- MapLibre + OpenStreetMap tiles for event location picking
- OSM Nominatim for address search

It is designed for small societies or clubs that need:
- admin-managed events
- recurring weekly events
- member login
- attend / cancel attendance
- simple deployment on a small Node server

## Features

### Members
- sign in with email + password
- browse upcoming events
- view event details
- attend an event
- cancel attendance
- view "My events"
- see the assigned host for an event
- view event location on an interactive map
- edit their own name and email
- change their own password

### Admins
- create one-off events
- edit or cancel events
- create recurring weekly series
- generate missing occurrences from a series
- assign a host to events and recurring series
- search addresses with OSM Nominatim
- place event and recurring-series locations on a MapLibre map
- view attendee lists
- create users
- mark users as available hosts
- edit existing users' names and email addresses
- search and filter the users table
- activate / deactivate users
- promote members to admins
- reset passwords for other users
- review audit logs for user-management and profile changes

## Planning document

Implementation planning lives in:

- `IMPLEMENTATION_PLAN.md`

## Tech decisions

The installed `drizzle-orm-d1` skill is D1-focused, so this app follows the official Drizzle SQLite conventions instead of D1-specific patterns.

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Create environment file:

```bash
cp .env.example .env
```

3. Set a real auth secret in `.env`:

```env
AUTH_SECRET=replace-with-a-long-random-string
DATABASE_URL=data/app.db
```

You can generate a secret with:

```bash
openssl rand -base64 32
```

4. Generate and apply migrations:

```bash
npm run db:generate
npm run db:migrate
```

5. Seed demo data:

```bash
npm run db:seed
```

6. Start the app:

```bash
npm run dev
```

Open:

- `http://localhost:3000/login`

## Demo users

After seeding:

- Admin: `admin@paddleclub.test` / `password123`
- Member/Host: `member@paddleclub.test` / `password123`

## Useful scripts

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run db:generate
npm run db:migrate
npm run db:seed
npm run user:create -- --name "Jane Doe" --email jane@example.com --password secret123 [--host]
```

## Create additional users

Example:

```bash
npm run user:create -- --name "Alex Member" --email alex@example.com --password secret123 --host
npm run user:create -- --name "Chris Admin" --email admin2@example.com --password secret123 --role admin
```

## Project structure

```text
src/
  app/
  actions/
  components/
  db/
  lib/
scripts/
drizzle/
```

Main areas:
- `src/app` - routes and pages
- `src/actions` - server actions
- `src/db` - Drizzle schema and database setup
- `src/lib` - auth, validation, recurrence helpers
- `scripts` - seed and user creation scripts
- `drizzle` - generated SQL migrations

Account and password management:
- users can edit their own profile at `/account/profile`
- users can change their own password at `/account/password`
- admins can reset another user's password from `/admin/users`
- new users created by admins or scripts must change their password on first login
- admin-reset passwords also require a password change on next login
- password changes invalidate existing sessions using a per-user session version

Audit logging:
- user creation, edits, role changes, activation changes, profile edits, and password changes are recorded in `/admin/audit-logs`

## Deployment notes

For a small VPS:

- install Node.js
- copy project
- run `npm install`
- set `.env`
- run `npm run db:migrate`
- optionally `npm run db:seed`
- run `npm run build`
- run `npm run start`
- put Nginx or Caddy in front

Detailed production deployment guide:

- `DEPLOY_VPS.md`

Included deployment assets:

- `deploy/systemd/club-events.service`
- `deploy/nginx/club-events.conf`
- `deploy/scripts/backup-sqlite.sh`

Health check endpoint:

- `/api/health`

## SQLite notes

- database file defaults to `data/app.db`
- WAL mode is enabled when possible
- back up the `data/` directory regularly

## Current scope limitations

This MVP intentionally does **not** include:
- public registration
- password reset flow
- email notifications
- waitlists
- payments
- file uploads
- calendar sync

## Verification performed

The app has been verified with:

- `npm run lint`
- `npm run build`
- migration generation and migration apply
- database seed
- local HTTP check on `/login`
