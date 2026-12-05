# Shehnai Invites

Wedding invitation websites, animated video invitations, and a studio for managing private household links, RSVPs, and shared albums.

## Project layout

- `public/` contains the storefront, invite catalogue, branding, and browser assets.
- `src/invitations.mjs` contains the wedding preview, saving, guest and RSVP workflows.
- `netlify/functions/studio.mjs` routes public and authenticated requests to the application.
- `netlify/database/migrations/` contains the PostgreSQL schema and subsequent changes.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm ci
npx netlify-cli@27.23.0 dev
```

With local Netlify running, apply the migrations in another terminal:

```sh
npx netlify-cli@27.23.0 database migrations apply
```

Open the local address displayed by Netlify. Start a guest invitation at `/wedding/start` and open the management dashboard at `/studio`.

## Hosting

This project is configured for Netlify. The site currently runs at https://thriving-selkie-fd850c.netlify.app/. Netlify Database applies the migrations on a hosted build. The code in Git includes the Shehnai branding and preview-first flow prepared after the first deployment.

Keep local credentials and production data outside the repository. Set an optional `PAYMENT_URL` in Netlify when a supported hosted checkout is ready.
