# Supabase PostgreSQL Setup Guide

## Step 1: Create Supabase Account & Project

1. Go to **https://supabase.com**
2. Click **"Sign Up"** 
3. Sign up with GitHub (easiest) or email
4. Create a new organization (or use default)
5. Click **"New Project"**

## Step 2: Configure New Project

**Project Settings:**
- **Name**: `upepo-teams` (or your preference)
- **Database Password**: Create a strong password (you'll need this)
- **Region**: Choose closest to your users (e.g., `us-east-1` for USA)
- **Pricing Plan**: Select "Free" tier for testing

**Click "Create new project"** — this takes 1-2 minutes

## Step 3: Get Connection String

Once project is created:

1. Go to **Project Settings** (gear icon bottom left)
2. Click **"Database"** tab
3. Find **"Connection string"** section
4. Copy the **"URI"** connection string
5. It will look like:
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
   ```

## Step 4: Update `.env.local`

Replace your local DATABASE_URL with the Supabase one:

```bash
# OLD (local PostgreSQL)
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/upepo_teams"

# NEW (Supabase cloud)
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres"
```

⚠️ **Important**: 
- The default Supabase database is named `postgres` (not `upepo_teams`)
- Keep the `[YOUR-PASSWORD]` — it's the one you set during project creation
- Don't commit this to Git — it's sensitive!

## Step 5: Run Migrations

Now connect to the cloud database and create tables:

```powershell
# From your project root
npm run db:migrate
```

This will:
- Create all tables from Prisma schema
- Set up relationships and indexes
- Run in the Supabase cloud database

## Step 6: Seed Test Data

```powershell
npm run db:seed
```

Creates test user:
- **Email**: test@example.com
- **Password**: password123

## Step 7: Test Locally

```powershell
npm run dev
```

Visit `http://localhost:3000` and sign in with test credentials. You should now access:
- `/teams`
- `/portfolio`
- `/dashboard`
- `/admin`

All will work because they're connected to Supabase!

## Step 8: Deploy to Vercel

Once tested locally:

1. **Add environment variable to Vercel**:
   - Go to Vercel Dashboard
   - Select your project
   - Go to **Settings** → **Environment Variables**
   - Add:
     ```
     DATABASE_URL = postgresql://postgres:[YOUR-PASSWORD]@db.xxxxx.supabase.co:5432/postgres
     ```

2. **Set up OAuth credentials** (optional but recommended):
   - GitHub OAuth: https://github.com/settings/developers
   - Google OAuth: https://console.cloud.google.com/
   - Add these to Vercel environment variables too

3. **Deploy**:
   ```powershell
   git push origin main
   ```
   Vercel will auto-rebuild and use your Supabase database!

---

## Troubleshooting

**"Error: connect ECONNREFUSED"**
- DATABASE_URL is wrong
- Check that the full string is copied correctly
- Verify password matches

**"Relation 'User' does not exist"**
- Migrations haven't run
- Run: `npm run db:migrate`

**"Password authentication failed"**
- Wrong password in connection string
- Go back to Supabase Settings → Database
- Copy the correct password

**"Network error: EACCES"**
- Firewall blocking connection
- Supabase allows all IPs by default
- Restart npm run dev

---

## Manage Database via Supabase UI

After setup, you can view/edit data:

1. In Supabase dashboard, click **"SQL Editor"** (left sidebar)
2. Or click **"Table Editor"** to browse tables
3. View users, teams, projects, etc. in real-time
4. Run custom SQL queries

---

## Backup Strategy

Supabase includes automated backups on paid plans. For free tier:
- Export data regularly via `pg_dump` if needed
- Or upgrade to Pro ($25/month) for daily backups

---

## Next Steps

✅ Local testing with Supabase
✅ Sign in at `/auth/signin` 
✅ Create/join teams at `/teams`
✅ Deploy to Vercel (auto-connects to Supabase)
✅ Configure OAuth for production
✅ Monitor in Supabase dashboard
