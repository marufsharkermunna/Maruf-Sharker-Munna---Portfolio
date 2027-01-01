# Maruf Sharker Munna — Portfolio

## Supabase setup

1. Create a Supabase project and an admin user.
2. For a fresh database, run `database/1-setup.sql`, `database/2-seed.sql`, and `database/3-update.sql` once each, in that order.
3. Apply any unapplied feature migrations in `database/` after the base setup. For the complete current site, run `4-featured-content.sql`, then `5-theme-customization.sql` through `11-bengali-translations.sql` in order. `4-cleanup.sql` is an optional data correction for the imported film-award article.
4. For an existing database, do not rerun setup or seed scripts. Run only the migrations that have not already been applied. Migration `10-social-links.sql` enables custom social links; `11-bengali-translations.sql` enables Bengali translations for saved content.

After migration 11, add Bengali translations for saved records in Admin. Records without a Bengali translation fall back to English.

For the complete editable content system, run `database/13-content-management.sql` once in Supabase SQL Editor after migrations 1 through 12. This adds author biography fields, PDF/document fields, seed Book and Writing records, display-order fields and content card settings.

After migration 13, Admin → Sections lets administrators rename built-in sections, hide or restore them, and add custom sections with nested sub-sections. Sub-sections can contain text, image galleries, PDFs/documents, links, or cards linked to existing portfolio records; their order, visibility, card frame, and background can be configured independently. These settings use the existing `settings.content_options` JSON field, so no additional database migration is needed.

## Environment and deployment

Create `.env.local` for local development:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
# Or use NEXT_PUBLIC_SUPABASE_ANON_KEY for a legacy anon key
NEXT_PUBLIC_SITE_URL=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
```

`NEXT_PUBLIC_SITE_URL` is optional locally and should be the canonical HTTPS origin in production (for example, `https://your-domain.com`). The Supabase URL and either the publishable key or legacy anon key are required for the site. `GEMINI_API_KEY` enables answers to free-form chatbot questions; the prepared questions work without it. `SUPABASE_SERVICE_ROLE_KEY` is needed for administrator management, invitations, and creating admin logins. Keep the service-role and Gemini keys private; never expose them with a `NEXT_PUBLIC_` prefix. `.env.local` is ignored by Git. Add the needed variables and canonical site URL to the hosting provider's environment settings for each deploy context, then redeploy after changing them.

This app uses server-rendered Next.js routes, Supabase cookies, and API routes; it is not a static-export site. Netlify's current Next.js runtime automatically configures its OpenNext adapter, so don't set a static publish directory or pin/install a legacy Next.js plugin. Set `NEXT_PUBLIC_SUPABASE_URL` and either `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` or `NEXT_PUBLIC_SUPABASE_ANON_KEY` before the build and make sure the Supabase project is reachable from the host.

For admin access:

1. Create the Supabase Auth user `marufsharkermunna@gmail.com` before running `database/1-setup.sql`. The setup grants admin access only to that account.
2. For an existing database, run `database/12-primary-admin.sql` in the Supabase SQL Editor. The Auth user must already exist; the migration makes it the sole primary admin and grants it admin access.
3. Only the primary admin can add other administrators from Admin → Admins. Leave the password blank to invite a new email or grant access to an existing account; enter a password of at least 12 characters to create a new confirmed admin login. Configure `SUPABASE_SERVICE_ROLE_KEY` only in the server environment. Never put this key in browser code or a `NEXT_PUBLIC_` variable.
4. Add the deployed site's `/admin/reset-password` URL to Supabase Authentication's allowed redirect URLs.
5. Configure production SMTP in Supabase. To support entering a verification code on the reset page, set the Supabase recovery email template to show `{{ .Token }}`. The default link-based recovery email is also supported.

For the chatbot, the four prepared questions have fixed English and Bengali answers and work without an AI API request. Free-form questions use Gemini: enable the Gemini API for the Google Cloud project that owns `GEMINI_API_KEY`. The key stays server-side; do not prefix it with `NEXT_PUBLIC_`. The server uses `gemini-3.5-flash-lite` by default, tries `gemini-helium` as a fallback, and accepts an optional `GEMINI_MODEL` override. It can switch models when one is unavailable, busy, or out of quota. If all models report an exhausted quota, check that project's Google AI Studio rate limits and billing; another hosting provider will not reset the key's quota.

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

Set the environment variables in the hosting provider, then deploy the project using its Next.js instructions. For Vercel, import the repository, keep the detected Next.js framework and build settings, configure the variables for Production and Preview, then deploy. For Netlify, connect the repository in the Netlify dashboard, keep the automatically detected Next.js framework/build settings, configure the variables for production and deploy previews, and deploy; no `netlify.toml` is required for the standard adapter. Add each production domain to Supabase Auth's allowed redirect URLs and set `NEXT_PUBLIC_SITE_URL` to the canonical production origin.

After deployment, verify the public site, `/admin/login`, password recovery delivery, `/admin/admins`, and `/api/chat` using the host logs if an integration is not configured. Admin invitations require working Supabase SMTP. Free-tier email services may restrict recipients or sending volume until SMTP is configured.
