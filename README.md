# 🌊 Upepo Teams

**From Certified to Career-Ready**

Upepo Teams is a structured team collaboration platform that bridges the gap between learning and professional practice. Join teams, work on real-world projects with mentorship, build portfolios, and launch your career or start your own venture. Whether your goal is employment or entrepreneurship, Upepo Teams empowers you to succeed.

## 🎯 Vision

Break the "Certification Cliff" - where people have certificates but no real-world experience to show employers. Upepo Teams provides:

- ✅ Real projects (not tutorials)
- ✅ Team collaboration (not solo learning)  
- ✅ Expert mentorship (not YouTube videos)
- ✅ Portfolio evidence (not just certificates)
- ✅ Professional networks (not isolation)

## 🚀 Key Features

### ⭐ What makes Upepo Teams different

- **Verified work records.** Link a portfolio project to your team and it shows your role, your weekly
  check-ins, a sign-off from the mentor who worked with your team, and feedback from the organisation
  behind the brief. Shareable public page at `/u/<handle>`, plus a printable certificate once the team finishes.
- **WhatsApp check-ins and reminders.** Members can reply to a reminder with their weekly check-in
  (English or Swahili labels). Session reminders go out 24 hours and 1 hour before.
- **Real briefs and demo day.** Organisations post briefs at `/briefs`; teams present at `/demo-day`.
- **Team health early warning.** A traffic light from check-ins, missed weeks and participation.
  Mentors and leads are alerted when a team turns red.
- **Balanced team suggestions.** Members see teams that are missing their skills; leads see which gap
  each applicant fills.
- **Low-data mode.** Hides photos and animations; on automatically when the browser asks to save data.
- **AI check-in summaries for mentors.** A team's mentors can get a short Claude-written summary of the
  last two weeks of check-ins. Off until the team lead turns it on for their team, and until
  `ANTHROPIC_API_KEY` is set.

### ✅ Fully Implemented

#### 👥 Team Formation & Matching
- ✅ Browse active teams with filters and search
- ✅ Create your own team with detailed forms
- ✅ Team detail pages with progress tracking, member profiles, and activity feed
- ✅ Team charter and role definitions
- ✅ Apply to join open team roles
- ✅ Team health status tracking (Green/Yellow/Red)
- ✅ 5-stage project lifecycle visualization

#### 🎯 Project Marketplace
- ✅ Four project types: Community, Company, Open Source, Social Impact
- ✅ Browse projects with difficulty levels, tech stacks, and requirements
- ✅ Detailed project pages with full specifications
- ✅ 10-week timeline breakdown with deliverables
- ✅ Learning resources and prerequisites
- ✅ Team structure and open role listings
- ✅ Mentor assignment and profiles

#### 🎓 Mentorship System
- ✅ Browse mentor profiles with expertise areas and ratings
- ✅ Mentor cards on team and project pages
- ✅ Mentor bio, experience, and availability display
- ✅ Mentorship requests (mentor accepts or declines)
- ✅ Session booking: pick a date and time slot in your own timezone; clashes are blocked
- ✅ Mentor confirms or declines, adds a meeting link, and marks the session completed; mentee leaves feedback
- ✅ 1-on-1, code review, career and team sessions

#### 💼 Portfolio Builder
- ✅ Professional portfolio page with hero section
- ✅ Project case studies with Problem → Solution → Impact format
- ✅ Technology stack visualization
- ✅ Personal contributions and achievements
- ✅ Skills with progress bars and categories
- ✅ Certificates and badges display
- ✅ Shareable portfolio links
- ✅ Stats dashboard (projects completed, teams joined, skills learned)

#### 📈 Growth & Reflection Tools
- ✅ Weekly check-in component (fully functional modal)
- ✅ Team health status selector (Green/Yellow/Red)
- ✅ Accomplishments and goals tracking
- ✅ Blockers identification
- ✅ Mentor support requests
- ✅ Team dynamics feedback
- ✅ Personal reflection journal (private)
- ✅ Progress tracking through project stages

#### 🎨 Marketing & Information
- ✅ Landing page with hero, features, pricing, testimonials
- ✅ About page with mission, values, story, and impact
- ✅ Complete navigation with all key pages
- ✅ Brand voice transformation (warm, empowering, collaborative)
- ✅ Responsive design with Tailwind CSS
- ✅ Custom Upepo brand colors

### 🚧 Pending Implementation

- **Authentication**: NextAuth.js with OAuth providers (GitHub, Google)
- **Database Connection**: PostgreSQL with Prisma ORM (schema complete, needs live database)
- **API Routes**: CRUD operations for teams, projects, mentors, portfolio, check-ins
- **Real-time Features**: Team chat, notifications, live presence indicators
- **Email System**: Weekly digests, milestone notifications, mentor reminders
- **Payment Integration**: Pro tier subscription with Stripe ($29-49/month)
- **Job Board**: Career opportunities and company partnerships
- **Advanced Matching**: Algorithm-based team and mentor matching
- **Testing**: Unit tests, integration tests, E2E tests
- Personal reflection journal

## 🛠️ Tech Stack

- **Frontend**: Next.js 14 (React, TypeScript)
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js
- **Deployment**: Vercel (frontend), Railway/Render (database)

## 📦 Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/upepo-teams.git
   cd upepo-teams
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Update `.env` with your values:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/upepo_teams"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-secret-key-here"
   ```

4. **Set up the database**
   ```bash
   npm run db:push
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📂 Project Structure

```
upepo-teams/
├── app/                    # Next.js app directory
│   ├── page.tsx           # Landing page
│   ├── layout.tsx         # Root layout
│   ├── globals.css        # Global styles
│   ├── teams/             # Teams pages
│   │   ├── page.tsx       # Browse teams
│   │   └── create/        # Create team
│   ├── projects/          # Projects pages
│   ├── mentors/           # Mentorship pages
│   └── dashboard/         # User dashboard
├── components/            # Reusable components
├── lib/                   # Utility functions
│   ├── prisma.ts         # Prisma client
│   └── utils.ts          # Helper functions
├── prisma/               # Database schema
│   └── schema.prisma     # Prisma schema
└── public/               # Static assets
```

## 🎯 The 10-Week Journey

1. **Week 1**: Team Formation
   - Join or create a team
   - Meet your mentor
   - Define roles and charter

2. **Week 2**: Learning & Planning
   - Fill knowledge gaps
   - Architecture design
   - Sprint planning

3. **Weeks 3-8**: Build & Execute
   - Weekly sprints
   - Daily standups (async/sync)
   - Code reviews
   - Regular mentor check-ins

4. **Week 9**: Reflect & Document
   - Team retrospective
   - Build portfolio case study
   - Peer feedback

5. **Week 10**: Showcase & Launch
   - Public demo
   - Share portfolio
   - Join alumni network

## 💰 Pricing

### Free Tier
- Join 1 team per year
- Access community projects
- Basic portfolio
- Group mentorship

### Pro Tier ($39/month)
- Join unlimited teams
- All project types
- 1-on-1 mentor sessions
- Advanced portfolio features
- Priority project selection
- Resume & interview coaching
- Job board access

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for details.

## 📊 Success Metrics

- 70% job placement within 6 months
- 85% project completion rate
- 4.5+ member satisfaction rating
- 30% average salary increase

## 📝 Database Schema

Key models:
- **User**: Members, mentors, companies
- **Team**: Team information and status
- **Project**: Project marketplace listings
- **TeamMember**: Team membership and roles
- **MentorSession**: Mentorship sessions
- **PortfolioProject**: Portfolio case studies
- **Reflection**: Growth tracking
- **Feedback**: Peer reviews

See [prisma/schema.prisma](prisma/schema.prisma) for full schema.

## 🔐 Environment Variables

Required environment variables:

```env
# Database
DATABASE_URL="postgresql://..."

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# Optional OAuth
# (the sign-in buttons only appear when both values of a pair are set)
GITHUB_ID=""
GITHUB_SECRET=""
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

Optional, for reminders and WhatsApp (see `.env.example` for details):

```env
CRON_SECRET=""              # protects /api/cron/reminders
WHATSAPP_TOKEN=""           # WhatsApp Cloud API; nothing is sent until set
WHATSAPP_PHONE_NUMBER_ID=""
WHATSAPP_VERIFY_TOKEN=""    # for the webhook at /api/whatsapp/webhook
WHATSAPP_APP_SECRET=""      # checks that webhook calls really come from Meta
WHATSAPP_TEMPLATE=""        # approved template with one {{1}} variable
ANTHROPIC_API_KEY=""        # AI check-in summaries (teams must also opt in)
```

Optional, for email, bot checks and rate limits:

```env
RESEND_API_KEY=""                  # Resend; email features switch on when this and EMAIL_FROM are set
EMAIL_FROM="Upepo Teams <teams@yourdomain>"
EMAIL_REPLY_TO=""
TURNSTILE_SECRET_KEY=""            # Cloudflare Turnstile on sign-up; off until both keys are set
NEXT_PUBLIC_TURNSTILE_SITE_KEY=""  # built into the page: set it before building
CLIENT_IP_HEADER="x-real-ip,x-forwarded-for"  # Cloudflare: "cf-connecting-ip"
```

> ⚠️ `NEXTAUTH_SECRET` is **required in production**. Without it every `/api/auth/*` route returns 500,
> sign-in breaks, and every signed-in page redirects to an error page.

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables (at minimum `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`)
4. Apply the schema to the production database (see **Database updates** below).
   The build only runs `prisma generate`; it does not change the database.
5. Deploy!

### Database updates

**Existing production database (the live Supabase one).** Run these in the Supabase SQL editor,
in order, *before* deploying the code that needs them:

1. `supabase-migration-2-booking.sql`
2. `supabase-migration-3-standout.sql`
3. `supabase-migration-4-launch.sql`
4. `supabase-migration-5-lock-down.sql` (turns on row level security so Supabase's public API
   can't read the tables; the app connects as the database owner and is not affected. Safe to re-run.)

Then mark the versioned baseline as applied, once, so future changes can use Prisma Migrate:

```bash
DATABASE_URL=... npx prisma migrate resolve --applied 0_init
```

**New database.** `DATABASE_URL=... npm run db:deploy` creates everything from `prisma/migrations`,
then run `supabase-migration-5-lock-down.sql` if it's on Supabase.

**Future schema changes.** Edit `prisma/schema.prisma`, run `npm run db:migrate` locally to create a
migration, commit it, and run `npm run db:deploy` against production. CI fails if the schema and
the migrations drift apart.

### Cloudflare Workers

The app also runs on Cloudflare Workers through [OpenNext](https://opennext.js.org/cloudflare).
Use the **Workers Paid** plan: the free plan allows 10 ms of CPU per request, too little for
server-rendered pages with Prisma. (The compressed bundle is about 2.4 MB.)

1. Database: set the Supabase connection string as a secret, `npx wrangler secret put DATABASE_URL`.
   For connection pooling (recommended once there's traffic), create a Hyperdrive config instead
   (Supabase: direct or session-pooler string, port 5432) and add the `hyperdrive` block shown in
   `wrangler.jsonc` with its id:
   ```bash
   npx wrangler hyperdrive create upepo-db --connection-string="postgresql://..."
   ```
   Don't leave a placeholder id in `wrangler.jsonc`: Cloudflare rejects the whole deploy.
2. `NEXTAUTH_URL` in `wrangler.jsonc` is the workers.dev address; change it to your domain and add the domain as a Custom Domain
   for the Worker in the Cloudflare dashboard (or a `routes` entry in `wrangler.jsonc`).
3. Add secrets (each one with `npx wrangler secret put NAME`; the list is in `.dev.vars.example`).
   At least `NEXTAUTH_SECRET` and `CRON_SECRET`.
4. Build and deploy. `NEXT_PUBLIC_TURNSTILE_SITE_KEY` must be in the build environment.
   With Workers Builds (Cloudflare connected to GitHub), set the build command to
   `npm run cf:build` and the deploy command to `npx wrangler deploy`.
   ```bash
   npm run cf:build
   npm run cf:deploy
   ```
5. Update the OAuth callback URLs (GitHub, Google) to the new domain.

The hourly Cron Trigger in `wrangler.jsonc` calls the reminders job; `worker.ts` holds the handler.
The app's rate limiter keeps counts in memory, and on Workers each instance has its own memory, so
also add a Cloudflare **Rate limiting rule** (Security, WAF) on `/api/auth/*` and `/api/signup`.

To try the Workers build locally, add the `hyperdrive` block, copy `.dev.vars.example` to
`.dev.vars`, then run the command below. (Local Workers can't open connections to private addresses
such as 127.0.0.1 directly, so locally the database has to go through Hyperdrive, which needs a
password in the connection string.)

```bash
CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE="postgresql://user:password@127.0.0.1:5432/upepo" npm run cf:preview
```

Trigger the cron locally with `curl "http://127.0.0.1:8787/cdn-cgi/local/scheduled?cron=0+*+*+*+*"`.

### Reminders and WhatsApp

- **Reminders job:** call `GET /api/cron/reminders` every hour with the header
  `Authorization: Bearer $CRON_SECRET`. It sends session reminders, weekly check-in reminders and
  team health alerts. Every message has a dedupe key, so running it more often never double-sends.
  On Cloudflare Workers the Cron Trigger in `wrangler.jsonc` already does this.
- **WhatsApp:** create a WhatsApp Business app in Meta for Developers, set the webhook callback to
  `https://<your-domain>/api/whatsapp/webhook` with your `WHATSAPP_VERIFY_TOKEN`, subscribe to
  `messages`, and get a message template approved (one body variable). Members add their number and
  turn WhatsApp on under Profile settings. Replying STOP turns it off.

### Making someone a mentor or admin

Mentors are users with the `MENTOR` role. An admin can change roles from `/admin`.
To create the first admin, run this in the Supabase SQL editor:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
```

### Demo data

`npm run db:seed` loads fictional demo accounts, teams, projects and a booked session.
Every demo account uses the password `password123`. The seed refuses to run when
`NODE_ENV=production`, so it isn't run against a live database by accident.

### Manual Deployment

```bash
npm run build
npm start
```

## 📚 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm test` - Unit tests for team health, matching and WhatsApp parsing
- `npm run db:push` - Push schema to database
- `npm run db:studio` - Open Prisma Studio
- `npm run db:migrate` - Create migration
- `npm run db:seed` - Load demo data (local and preview only)
- `npm run db:deploy` - Apply committed migrations to a database
- `npm run e2e` - End-to-end suites (see [e2e/README.md](e2e/README.md))
- `npm run cf:build` / `npm run cf:preview` / `npm run cf:deploy` - Cloudflare Workers build, local run and deploy

## 🎨 Brand

- **Colors**: Upepo Blue (#0EA5E9), Upepo Teal (#14B8A6)
- **Tagline**: "From Certified to Career-Ready"
- **Philosophy**: "Experience is the best teacher, but you don't have to learn alone"

## 📧 Contact

- Website: [upepoteams.io](https://upepoteams.io)
- Email: upepoecosystem@gmail.com
- Twitter: [@upepoteams](https://twitter.com/upepoteams)

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

---

**Built with 💙 by the Upepo community**

*Breaking the certification cliff, one team at a time.*
