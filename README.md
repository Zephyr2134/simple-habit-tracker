# Questboard

Questboard is a Next.js habit tracker with Neon Managed Auth and Postgres. Users sign up or log in with email and password, then manage per-user daily and weekly quests.

## Neon setup

The project is linked to the `production` branch. To set up Neon in a fresh checkout:

```bash
npm i -g neon@latest
neon init -y --org-id org-quiet-queen-18120166 --project-id snowy-cloud-67971922 --branch production --services postgres,auth
neon deploy
```

Neon writes the database and Auth URLs to `.env.local` (or `.env` if present). The Next.js Auth server also needs a private cookie secret. Generate one with:

```bash
node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64'))"
```

Add the result as `NEON_AUTH_COOKIE_SECRET` in the same local environment file. Do not commit environment files.

Apply the app's Postgres schema with the direct connection:

```bash
npm run db:migrate
```

Run the app locally with `npm run dev`. `npm run build` creates the production build, and `npm start` serves it.

## App routes

- `/signup` and `/login` use Neon Managed Auth.
- `/questboard` is protected and stores each user's quests in Postgres.
- `/api/quests` checks the current Auth session for every read and mutation.
