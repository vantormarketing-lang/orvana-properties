# ORVANA Properties

Standalone real-estate marketing platform. Its GitHub repository and Neon project are isolated from every other ORVANA product.

## Infrastructure

- GitHub: `vantormarketing-lang/orvana-properties`
- Neon project: `ORVANA Properties` (`shy-brook-36251026`)
- Neon region: `aws-eu-central-1`
- PostgreSQL: 17
- Database: `orvana_properties`
- Default branch: `production`

## Implemented

- Arabic RTL public landing page and responsive styling.
- Neon PostgreSQL schema for property submissions, properties, media metadata, leads, assignments, follow-ups, viewings, deals, team members, and audit logs.
- Cloudflare Pages Functions:
  - `GET /api/properties` — returns published listings only.
  - `POST /api/owner-submissions` — validates and saves owner submissions as pending review.
- Neon serverless driver dependency.
- Migration recorded at `db/migrations/001_initial_schema.sql`.

## Required deployment configuration

Set `DATABASE_URL` in the Cloudflare Pages project's environment variables using the **pooled** connection string for `orvana_properties`. Never put this secret in Git, browser JavaScript, or a public repository. The app does not connect to Neon until this variable is configured.

## Security status

The public owner-submission endpoint writes only to the review queue. It does not publish submitted properties. Admin authentication, role enforcement, private media upload, lead capture, persistent rate limiting, and production abuse controls are not implemented yet. Do not collect real sensitive customer data until those controls are completed.

## Local preview

`npm install` then `npx wrangler pages dev .`. Set `DATABASE_URL` in a local `.dev.vars` file (never commit it).
