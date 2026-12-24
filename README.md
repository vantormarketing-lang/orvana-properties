# ORVANA PRO

Standalone real-estate platform. This repository and its Neon database are isolated from the other ORVANA products.

## Current implementation

- Arabic/English public website with RTL/LTR switching.
- Published property listing API.
- Owner property submissions stored as pending review; submissions never publish automatically.
- Public customer inquiry form with required consent recording and validated lead capture.
- Bilingual privacy policy page; replace its official contact placeholders before public launch.
- Admin authentication with PBKDF2 password hashing, 12-hour HttpOnly/Secure/SameSite session cookies, origin checks, and server-side role checks.
- Owner, reviewer, and sales-agent roles.
- Protected management APIs for owner submissions, property creation/editing/publication, leads, team assignment, follow-ups, viewings, deals, team members, and owner-only audit logs.
- Public property detail dialogs with image/video galleries, searchable listings, and inquiry routing.
- ORVANA Living Simulator: a bilingual interactive room concept with room-type, palette, and furniture controls; clearly labeled as illustrative rather than a measured architectural rendering.
- ORVANA Smart Offer: validated public purchase/rental offers linked to published properties, stored separately from inquiries, and reviewed by the owner in the protected admin workspace.
- Owner-only assignment of leads, viewings, follow-ups, and deals to active sales agents.
- Persistent in-app notifications for activity and upcoming viewings/follow-ups, with optional browser alerts while the admin workspace is open.
- Manual WhatsApp contact from each customer inquiry: clicking the customer's phone opens a prefilled message with their name, selected property, and written comment; staff review and send it themselves.
- Property media upload and public delivery endpoints using Neon Object Storage over its S3-compatible API. The API only serves media belonging to published properties.
- Database migration 002 for admin credentials, sessions, and persistent rate limits.
- Database migration 003 for indexed property media, assigned viewings/follow-ups, deal lookups, team ordering, and audit history.
- Database migration 004 for customer inquiry consent timestamps and policy version.

## Database migrations

Apply the SQL files in order in the Neon SQL Editor, once per database:

1. `db/migrations/001_initial_schema.sql`
2. `db/migrations/002_admin_operations.sql`
3. `db/migrations/003_query_indexes.sql`
4. `db/migrations/004_lead_privacy_consent.sql`
5. `db/migrations/005_viewing_slot_constraints.sql`
6. `db/migrations/006_single_owner_admin.sql`
7. `db/migrations/007_single_cover_per_property.sql`
8. `db/migrations/008_notifications.sql`
9. `db/migrations/009_whatsapp_reminder_delivery.sql`
10. `db/migrations/010_property_offers.sql`

Migrations 001 and 002 create the application tables and secure admin-session infrastructure. Migration 003 adds performance indexes and is safe to re-run. Migration 004 adds nullable consent metadata columns and is safe to re-run. Migration 005 prevents overlapping active viewing slots for the same property or assigned sales agent. Migration 006 enforces a single owner-admin account. Both migrations are safe to re-run. Migrations 007–009 add the single-cover-image constraint, the in-app notification center, and a legacy WhatsApp delivery-log table. The application uses manual WhatsApp links only; no automated WhatsApp messages are sent. Migrations 001–010 have been applied to the current production database. Migration 009 is retained as historical schema and is not used by the application. Migration 010 creates the property-offer review table and indexes; it is safe to re-run. Do not paste connection strings or secrets into SQL files or GitHub.

## Cloudflare Pages environment

Set these as **production secrets/variables** in the `orvana-pro` Pages project:

- `DATABASE_URL`: pooled Neon connection string for database `orvana_properties`.
- `OWNER_SETUP_TOKEN`: a long, unique random secret used only to create the first owner-admin account. Keep it out of Git and do not share it publicly.

After the first owner account is created, the setup endpoint permanently refuses another first-owner setup while a team member exists. Keep the setup token secret stored safely; remove the Cloudflare variable after first-owner creation if you want the extra setup lock.

## Cloudflare Pages build settings

- Production branch: `main`
- Build command: `npm install && npm run build`
- Build output directory: `.`
- Root directory: `/`

The repository includes a GitHub Actions validation workflow for JavaScript syntax and the project build check. Cloudflare Pages deployments should be verified separately in the Pages deployment history.

## First owner setup

1. Deploy the current `main` branch.
2. Visit `/admin/`. If no team account exists, the first-run setup form appears.
3. Enter the exact `OWNER_SETUP_TOKEN` value, owner name, email, and a unique password of at least 12 characters.
4. Sign in with that account. Do not use the same password on other sites.

Team members are created from the Team section by an owner-admin. Give each member a unique temporary password securely and do not send it in a public channel.

## Property media (Neon Object Storage)

The production Pages project uses the S3-compatible Neon Object Storage bucket `orvana-property-media`. Configure these Cloudflare Pages production variables/secrets:

- `NEON_STORAGE_ENDPOINT`: the S3 endpoint for the production Neon branch.
- `NEON_STORAGE_REGION`: the bucket region.
- `NEON_STORAGE_BUCKET`: the bucket name.
- `NEON_STORAGE_ACCESS_KEY_ID`: Neon storage credential Access Key ID (secret).
- `NEON_STORAGE_SECRET_ACCESS_KEY`: Neon storage credential Secret Access Key (secret).

For Neon scoped S3 credentials, use the credential's `token_id` value (`nak_live_...`) as `NEON_STORAGE_ACCESS_KEY_ID` and `s3_secret_access_key` as `NEON_STORAGE_SECRET_ACCESS_KEY`. Do not use the separate Neon API token (`nt_live_...`) as an S3 access key.

The upload endpoint validates file types and size, writes objects to Neon, and records their keys in Postgres. The media delivery endpoint checks that the associated property is published before reading the object. Keep the bucket private so anonymous requests cannot bypass that publication check through direct S3 object URLs. Do not expose storage credentials in browser code or commit them to Git.

Allowed uploads: JPEG, PNG, WebP, MP4; maximum 12 MB per file.

## Local preview

Run `npm install`, set `DATABASE_URL`, `OWNER_SETUP_TOKEN`, and the five `NEON_STORAGE_*` values in a local `.dev.vars` file (never commit it), then run `npx wrangler pages dev .`.

## Operational and privacy notes

- Public property submissions and leads are rate-limited and validated.
- Admin APIs require a valid server-side session; hiding a page or button is not used as access control.
- Property publication is a separate explicit action. Owner submissions first need review and conversion to a draft.
- Customer and owner contact details are private to authenticated management APIs.
- This code does not replace legal review, licensed real-estate services, or adult supervision for real-world property transactions. Do not put identity documents, payment details, or other highly sensitive information in free-text fields.
