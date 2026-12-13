# Production checklist: Upepo Teams on Cloudflare

Hosting target: **Cloudflare Workers** using the OpenNext adapter (`@opennextjs/cloudflare`), with Supabase Postgres reached through **Cloudflare Hyperdrive**.

> Cloudflare recommends *vinext* for **new** Next.js apps. For an existing Next.js app like this one, the OpenNext adapter is still the supported path. It supports the latest Next.js 14 minor (we're on 14.2) and all of Next.js 15. Check the [OpenNext known issues](https://opennext.js.org/cloudflare) before you start.

Items are ordered. **P0** = blocks launch, **P1** = first weeks after launch, **P2** = roadmap.

---

## 1. Move hosting from Vercel to Cloudflare Workers (P0)

- [ ] **Add the adapter:** `npm i -D @opennextjs/cloudflare wrangler`
- [ ] **Add `wrangler.jsonc`** with:
  - `compatibility_flags: ["nodejs_compat"]` (next-auth, bcryptjs and Prisma need Node.js APIs)
  - a recent `compatibility_date`
  - `observability.enabled: true`, so Workers Logs are on
  - the assets binding
- [ ] **Add `open-next.config.ts`**, and these scripts in `package.json`:
  - `"preview": "opennextjs-cloudflare build && opennextjs-cloudflare preview"`
  - `"deploy": "opennextjs-cloudflare build && opennextjs-cloudflare deploy"`
- [ ] **Make Prisma work on Workers:**
  - Upgrade Prisma 5 → 6.
  - Enable driver adapters and use `@prisma/adapter-pg` with `pg`.
  - Create the Prisma client per request from the Hyperdrive connection string; don't use a global client.
  - Update `lib/prisma.ts` to match.
- [ ] **Create a Hyperdrive config** pointing at Supabase (use Supabase's *direct* connection string; Hyperdrive does the pooling), then bind it in `wrangler.jsonc`.
- [ ] **Keep a direct `DATABASE_URL` for migrations**, run from CI or a laptop. The Worker should only use Hyperdrive.
- [ ] **Move secrets to Cloudflare** with `wrangler secret put` or the dashboard: `NEXTAUTH_SECRET`, plus the OAuth secrets and the email API key. Never put them in `wrangler.jsonc`.
- [ ] **Check the bundle size.** The Free plan allows a 3 MiB gzipped Worker; Next.js plus Prisma plus next-auth will likely exceed that, so plan on **Workers Paid (about $5/month)**. Wrangler prints the size on deploy.
- [ ] **Test on the Workers runtime locally:** run `npm run preview` and repeat the end-to-end checks against it, not only against `next start`.
- [ ] **Set up CI/CD:** connect the repo to **Workers Builds** (or use a GitHub Action) so `main` deploys to production and branches get preview URLs.
- [ ] **Give previews their own database.** Preview deployments must use a separate Supabase project or branch, never production.
- [ ] **Clean up `next.config.js`:** replace the deprecated `images.domains` with `images.remotePatterns`. We use plain `<img>`, so OpenNext image optimisation isn't needed.
- [ ] **Shut down Vercel** once the new site works: redirect the old domain to the new one (or remove the project) so there aren't two live copies sharing one database.

## 2. Domain setup (P0)

- [ ] **Choose and register the domain.** Cloudflare Registrar sells domains at cost; otherwise keep your current registrar.
- [ ] **Add the domain to Cloudflare** and switch the nameservers at your registrar. Wait until the domain shows **Active**.
- [ ] **Attach the domain to the Worker:** Workers & Pages → your Worker → Settings → Domains & Routes → **Custom Domain**. Add the bare domain (`upepo.example`) and `www`. Cloudflare creates the DNS records and the SSL certificate.
- [ ] **Pick one canonical address:** add a Redirect Rule `www` → bare domain (301), or the reverse.
- [ ] **Force HTTPS:** SSL/TLS → Edge Certificates → turn on **Always Use HTTPS**. Set **Minimum TLS 1.2**.
- [ ] **Turn on HSTS**, but only after everything has worked on HTTPS for a few days. Start with a short max-age.
- [ ] **Point the app at the new domain:** set `NEXTAUTH_URL=https://<your-domain>`.
- [ ] **Update OAuth callback URLs:**
  - GitHub OAuth App: `https://<your-domain>/api/auth/callback/github`
  - Google Cloud console: `https://<your-domain>/api/auth/callback/google`, plus the domain under authorised JavaScript origins
- [ ] **Email on your domain:**
  - Set up **Cloudflare Email Routing** to forward e.g. `hello@` and `support@` to your inbox.
  - Replace the Gmail address used in the footer, the forgot-password page and the placeholder pages.
- [ ] **Sending email from your domain:** add the email provider's **SPF**, **DKIM** and **DMARC** records (start DMARC at `p=none`, then tighten). Without them, emails land in spam.
- [ ] **Search engines:** add the domain to Google Search Console and submit the sitemap (see section 6).
- [ ] **Redirect the old URL:** send `upepo-teams.vercel.app` to the new domain (a redirect in the old Vercel project), so old links keep working.

## 3. Security (P0)

- [ ] **Lock down Supabase's automatic data API.** Supabase publishes every table through its own REST API. This app talks to Postgres directly through Prisma, so either:
  - enable **Row Level Security on every table with no policies**, or
  - turn off the Data API in Supabase settings.

  Otherwise anyone holding the project's anon key could read the `User` table, including password hashes.
- [ ] **Rate-limit sign-in and signup** with a Cloudflare WAF rate-limiting rule on `/api/auth/callback/credentials` and `/api/auth/signup`, e.g. 10 requests a minute per IP.
- [ ] **Stop signup bots:** add **Cloudflare Turnstile** to the signup form and check the token on the server.
- [ ] **Add security headers:** Content-Security-Policy, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`. Set them in `next.config.js` `headers()` or a Cloudflare Transform Rule.
- [ ] **Turn on the Cloudflare WAF managed rules** and Bot Fight Mode.
- [ ] **Run `npm audit`** and upgrade Next.js to the latest 14.2.x patch (security fixes). Plan the move to Next.js 15 (see section 7).
- [ ] **Rotate any secrets** that were ever shared or committed, and generate a fresh `NEXTAUTH_SECRET` for production.
- [ ] **Keep demo accounts out of production.** Don't run the seed in production (it refuses unless `ALLOW_DEMO_SEED=1`). Delete any `@example.com` users.

## 4. Data and reliability (P0/P1)

- [ ] **Apply the database changes:** `supabase-migration-2-booking.sql`, or `npm run db:push` against the direct URL.
- [ ] **Switch from `db push` to `prisma migrate`** before real data piles up, so schema changes are versioned and reviewable (P1).
- [ ] **Backups:** turn on Supabase daily backups or point-in-time recovery, and **test a restore once**.
- [ ] **Create the first admin:** `UPDATE "User" SET role='ADMIN' WHERE email='…'`.
- [ ] **Error tracking:** Sentry (it has a Cloudflare Workers SDK) or Workers Logs with alerts.
- [ ] **Uptime monitoring:** add a `/api/health` route that runs a cheap DB query, and point an uptime checker at it (P1).
- [ ] **Staging environment:** a long-lived preview with its own Supabase project, to test releases and schema changes first (P1).

## 5. Product gaps before real users (P0)

- [ ] **Transactional email** (Resend, Postmark or similar) for:
  - password reset
  - email verification
  - mentorship accepted or declined
  - session requested, confirmed or cancelled
  - team application received or decided
- [ ] **Calendar invites:** attach an `.ics` file to session emails, and send reminders 24 hours and 1 hour before (Cloudflare Cron Triggers can send these).
- [ ] **Legal pages:** write the real Terms of Service and Privacy Policy. Since most users are likely in Kenya, check your obligations under the **Kenya Data Protection Act, 2019**, including whether you must register with the ODPC as a data controller or processor.
- [ ] **Account deletion and data export** (needed for the privacy policy, and expected by users).
- [ ] **Homepage claims:** replace "200+ teams", "70% job placements" and the named testimonials with real figures, or remove them.

## 6. Launch polish (P1)

- [ ] **Search and sharing:** add `app/sitemap.ts` and `app/robots.ts`, an Open Graph image, page titles and descriptions for every route, and a proper favicon set.
- [ ] **Analytics:** Cloudflare Web Analytics is cookie-free, so it needs no consent banner.
- [ ] **Accessibility:** run axe or Lighthouse on the main flows (signup, team create, booking) and test keyboard-only navigation.
- [ ] **Mentor availability:** let mentors set weekly hours and a maximum number of mentees. Booking currently offers any free slot between 7:00 and 21:00 in the mentee's timezone.
- [ ] **Public portfolio pages:** add `/u/[username]`. The README promises shareable links, but `/portfolio` is private today.
- [ ] **Image uploads:** use Cloudflare R2 (or Supabase Storage) for avatars and portfolio covers, instead of pasted URLs.
- [ ] **Safety:** let people report a user or session, and give admins a moderation queue.
- [ ] **Automated tests in CI:** add the 53 end-to-end checks used for PR #1 as a Playwright suite, running on each PR against a throwaway database.
- [ ] **Performance:** check Core Web Vitals on a mid-range Android phone over 3G/4G, since that's typical for the target audience.

## 7. Roadmap (P2)

- [ ] **Upgrade to Next.js 15** (OpenNext's main target) and next-auth v5 (Auth.js).
- [ ] **Payments:** the Free / Pro / Elite plans through Paystack checkout, including the `Subscription` model, webhooks (with Cloudflare queue retries) and paid-only features.
- [ ] **Company-sponsored projects:** company signup, project posting, and a dashboard for their teams.
- [ ] **Feedback and recognition:** peer and 360 feedback, and certificates or badges (the database tables already exist).
- [ ] **Team chat or activity feed:** in-app messages or notifications, possibly with Durable Objects for real time.
- [ ] **Content pages:** write the Blog, Docs, Guides and Support pages, which are placeholders today.
- [ ] **Language support:** Swahili translation, if that fits the audience.

---

### Rough monthly running costs at launch

| Item | Typical cost |
| --- | --- |
| Cloudflare Workers Paid (needed for bundle size) | ~$5 |
| Hyperdrive, Turnstile, Web Analytics, Email Routing | included / free |
| Supabase | Free tier to start; Pro (~$25) for daily backups and no auto-pause |
| Transactional email | free tier to start (Resend / Postmark) |
| Domain | ~$10–15 a year |

Prices change, so check each provider before budgeting.
