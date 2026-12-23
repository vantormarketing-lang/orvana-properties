# ORVANA Properties

Standalone real-estate marketing platform project. This repository is isolated from all other ORVANA products.

## Current stage

Initial front-end prototype:
- Arabic RTL public landing page.
- Property search and category/transaction filters using sample listings.
- Owner property-submission form with consent copy.
- Responsive ORVANA dark-green and champagne visual system.

## Important prototype limitation

This first version is a front-end demonstration only. Sample listings are illustrative, and the owner form does not transmit or store personal information. Do not use it to collect real customer or owner data yet.

## Planned production architecture

- Cloudflare Pages for the public site and Pages Functions/API.
- Separate database for properties, owners, media, leads, assignments, viewings, deals, and audit events.
- Private media storage with controlled upload access.
- Role-based team access and server-side authorization.
- Review-before-publish workflow for every owner submission.
- CI checks and deployment pipeline after the Cloudflare project and secrets are configured.

## Local preview

Open `index.html` in a browser, or serve the repository with any static development server.

## Environment

Never commit API keys, database credentials, authentication secrets, or private customer information.