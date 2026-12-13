# End-to-end checks

Browser and API checks run against a real app and a throwaway database.

| Suite | What it covers |
|---|---|
| `core.js` | public pages, signup, teams, mentorship, session booking, admin |
| `standout.js` | health, matching, endorsements, public profiles, briefs, demo day, WhatsApp, notifications, low-data mode |
| `summary.js` | AI summaries, against `mock-services.js` (no real API calls) |
| `launch.js` | legal pages, rate limits, security headers, health check, reports, account export and deletion, availability, calendar files, peer feedback, activity feed |

Run locally (needs Playwright with Chromium, and `psql`):

```bash
npm run db:push && npm run db:seed
```

```bash
node e2e/mock-services.js &
```

```bash
ANTHROPIC_API_KEY=sk-ant-test-not-real ANTHROPIC_BASE_URL=http://localhost:4010 CRON_SECRET=cronsecret WHATSAPP_APP_SECRET=testsecret WHATSAPP_VERIFY_TOKEN=verifyme RATE_LIMIT_MULTIPLIER=100 RESEND_API_KEY=re_test EMAIL_FROM="Upepo Teams <teams@example.com>" EMAIL_API_URL=http://localhost:4010/emails npm run build && npm start
```

```bash
E2E_PSQL="-h localhost -U postgres -d upepo" npm run e2e
```

Never point these at production: they create and delete data.
