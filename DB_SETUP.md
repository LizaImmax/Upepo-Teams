# Local PostgreSQL Setup Guide

## Step 1: Install PostgreSQL

### Windows
1. Download from: https://www.postgresql.org/download/windows/
2. Run the installer
3. Remember the **password** you set for the `postgres` user (you'll need it)
4. Keep port as **5432** (default)
5. Complete installation

Verify installation:
```powershell
psql --version
```

---

## Step 2: Create Database

Open PowerShell and connect to PostgreSQL:

```powershell
# Connect as postgres user
psql -U postgres

# In the PostgreSQL prompt, create database:
CREATE DATABASE upepo_teams;

# Verify it was created:
\l

# Exit
\q
```

---

## Step 3: Update `.env.local`

Replace the placeholder with your actual connection string:

```env
# OLD (placeholder)
DATABASE_URL="postgresql://user:password@localhost:5432/upepo_teams"

# NEW (your actual credentials)
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/upepo_teams"
```

Replace `YOUR_PASSWORD` with the password you set during PostgreSQL installation.

---

## Step 4: Run Migrations

In your project directory:

```powershell
npm run db:migrate
```

This will:
- Create all tables from the Prisma schema
- Set up relationships and indexes
- Show migration status

---

## Step 5: Seed Test Data

```powershell
npm run db:seed
```

This creates a test user:
- **Email**: test@example.com
- **Password**: password123

---

## Step 6: Verify Database

```powershell
# Open Prisma Studio (visual database explorer)
npm run db:studio

# Or connect directly:
psql -U postgres -d upepo_teams
```

---

## Step 7: Start Development Server

```powershell
npm run dev
```

Visit `http://localhost:3000` and sign in with:
- Email: `test@example.com`
- Password: `password123`

---

## Troubleshooting

**"psql: command not found"**
- PostgreSQL not in PATH
- Restart PowerShell/terminal after installation
- Or use full path: `C:\Program Files\PostgreSQL\15\bin\psql`

**"password authentication failed"**
- Wrong password for postgres user
- Reset it: https://www.postgresql.org/docs/current/app-psql.html

**"database upepo_teams does not exist"**
- Re-run: `CREATE DATABASE upepo_teams;` in psql

**Migrations fail**
- Ensure database exists and is empty
- Check DATABASE_URL is correct
- Drop and recreate if needed: `DROP DATABASE upepo_teams;`

---

## Next: Cloud Deployment

Once local testing works, migrate to cloud:
1. **Supabase** (PostgreSQL as a service)
2. **Railway** (easy, cheap)
3. **Render** (good free tier)
4. **AWS RDS** (more complex)
5. **Vercel with Neon** (serverless PostgreSQL)

Just update `DATABASE_URL` in production environment variables.
