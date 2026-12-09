# Jemjacket — Outerwear Catalog & WhatsApp Inquiry Platform

Production-ready bilingual (Arabic RTL / English LTR) outerwear brand catalog built for **Jemjacket** (Amman, Jordan). Visitors explore collections, inspect multi-angle product photography, select sizes and colors, and initiate structured WhatsApp order inquiries—while the owner manages all products, categories, photography, homepage sections, and store settings from `/admin`.

## Architecture

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, React Router
- **Backend**: Express (`server.ts`) serving REST APIs, uploaded imagery, `/sitemap.xml`, and `/robots.txt`
- **Database**: Cloud SQL PostgreSQL with Drizzle ORM (`src/db/schema.ts`, `src/db/repositories.ts`, `src/db/seed.ts`)
- **Authentication**: Firebase Authentication (Google Sign-In) verified server-side via `firebase-admin`
- **Validation & Storage**: Zod schemas (`src/lib/validation.ts`), magic-byte validated image storage (`src/lib/storage.ts`)

## Environment Variables

Configure runtime variables in your hosting environment (see `.env.example`):

- `APP_URL`: Public URL of the deployed application (used for canonical sitemap URLs).
- `ADMIN_EMAIL`: Comma-separated list of Google email addresses authorized for `/admin`. If left blank, the first authenticated administrator can claim initial ownership in `/admin`.
- `STORAGE_DIR`: Directory path for uploaded product and category photos (default `./uploads`).
- `MAX_UPLOAD_MB`: Maximum allowed upload size in megabytes (default `5`).
- `SQL_HOST`, `SQL_DB_NAME`, `SQL_USER`, `SQL_PASSWORD`, `SQL_ADMIN_USER`, `SQL_ADMIN_PASSWORD`: Provided automatically by the Cloud SQL runtime.

## Development & Production Commands

```bash
# Run development server (Express + Vite on port 3000)
npm run dev

# Type-check
npm run lint

# Build production frontend bundle
npm run build

# Start production server
npm run start
```

## Database Schema & Initial Data

- Schema is defined in `src/db/schema.ts` and managed via Drizzle (`src/db/drizzle.config.ts`).
- On the first request to an empty database, `ensureSeeded()` (`src/db/seed.ts`) populates 5 sample jacket categories, 10 sample jackets (including published, draft, and unavailable examples), homepage editorial sections, and configurable business settings.
- Replace sample items, WhatsApp number (`962790000000`), and brand copy directly inside `/admin`.

## Admin Setup & Security

1. Visit `/admin` and sign in with Google.
2. If `ADMIN_EMAIL` is unset and no admin exists yet, claim initial administrator access once; registration locks immediately after.
3. For production, set `ADMIN_EMAIL` to your official Google account(s) and configure persistent storage (mount a persistent disk at `STORAGE_DIR` or extend `src/lib/storage.ts` with an S3/GCS adapter).

## Backup & Restore

- **PostgreSQL**: Schedule automated daily Cloud SQL backups / point-in-time recovery (`pg_dump` for portable snapshots).
- **Uploaded Media**: Back up the `STORAGE_DIR` volume alongside database snapshots so image references in `product_images` stay synchronized.
