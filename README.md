# Dieudonne Foundation Doula Matching Prototype

## Quick start
1. Install dependencies
   ```bash
   npm install
   ```
2. Configure environment
   ```bash
   cp .env.example .env
   ```
3. Generate Prisma client and run migrations
   ```bash
   npx prisma migrate dev --name init
   ```
4. Seed the database with demo data
   ```bash
   npm run seed
   ```
5. Start the dev server
   ```bash
   npm run dev
   ```

Visit `http://localhost:3000` for the landing page. Direct links while the dev server is running:
- Client intake wizard: `http://localhost:3000/intake`
- Intake confirmation: submitted flow redirects to `/success`
- Doula portal (requires seeded doula email + magic link): `http://localhost:3000/dashboard`
- Admin settings (seeded admin user): `http://localhost:3000/settings`

Use the seeded email addresses in `prisma/seed.ts` to request a sign-in link from the `/signin` page.

## Testing
```bash
npm run test
```

## Deployment
- Provision a PostgreSQL database and set `DATABASE_URL` accordingly.
- Run `npx prisma migrate deploy` during deployment.
- Deploy on Vercel or Render. Ensure environment variables mirror `.env.example`.

## Embed Plan
- Intake can be embedded via iframe pointing to `/intake` with `?embed=1` (CSS ready for contained widths). Alternatively, mount via Next.js custom element inside the existing site by exposing the deployed URL.
- Enable CORS by adding `headers` in `next.config.mjs` if hosting intake separately.
- For SSO with existing staff portal, integrate NextAuth email provider with shared SMTP or extend using JWT sessions.
- Theme tokens live in `tailwind.config.ts` allowing host site to override CSS variables for brand alignment.
