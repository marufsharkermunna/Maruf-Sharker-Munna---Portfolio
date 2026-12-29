# Maruf Sharker Munna — Portfolio

## Supabase setup

1. Create a Supabase project and an admin user.
2. For a fresh database, run `database/1-setup.sql`, `database/2-seed.sql`, and `database/3-update.sql` once each, in that order.
3. Apply any unapplied feature migrations in `database/` after the base setup. For the complete current site, run `4-featured-content.sql`, then `5-theme-customization.sql` through `11-bengali-translations.sql` in order. `4-cleanup.sql` is an optional data correction for the imported film-award article.
4. For an existing database, do not rerun setup or seed scripts. Run only the migrations that have not already been applied. Migration `10-social-links.sql` enables custom social links; `11-bengali-translations.sql` enables Bengali translations for saved content.

After migration 11, add Bengali translations for saved records in Admin. Records without a Bengali translation fall back to English.

## Environment

Create `.env.local` for local development:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
GEMINI_API_KEY=
```

Keep `GEMINI_API_KEY` private. `.env.local` is ignored by Git; configure the same variables in your hosting provider before building and deploying.

## Run and verify

```bash
npm install
npm run dev
```

Before deploying, run:

```bash
npm run lint
npm run build
```

Set the environment variables in the hosting provider, then deploy the project using its Next.js instructions.
