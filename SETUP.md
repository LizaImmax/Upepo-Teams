# Setup Instructions for Upepo Teams

## 1. Database Setup (Required for Sign In & Protected Pages)

### Option A: Use Local PostgreSQL
```bash
# Install PostgreSQL if you haven't already
# https://www.postgresql.org/download/

# Create a new database
createdb upepo_teams

# Update .env.local with your database URL
DATABASE_URL="postgresql://username:password@localhost:5432/upepo_teams"

# Run migrations
npm run db:migrate

# Seed test data
npm run db:seed
```

### Test User Credentials (After Seeding)
```
Email: test@example.com
Password: password123
```

---

## 2. OAuth Setup (Optional - for GitHub & Google Sign In)

### GitHub OAuth
1. Go to https://github.com/settings/developers
2. Create a new OAuth App
3. Set Authorization callback URL to: `http://localhost:3000/api/auth/callback/github`
4. Copy Client ID and Client Secret
5. Update `.env.local`:
```
GITHUB_ID="your-client-id"
GITHUB_SECRET="your-client-secret"
```

### Google OAuth
1. Go to https://console.cloud.google.com/
2. Create a new project
3. Create OAuth 2.0 credentials (Desktop app)
4. Add Authorized redirect URI: `http://localhost:3000/api/auth/callback/google`
5. Update `.env.local`:
```
GOOGLE_CLIENT_ID="your-client-id"
GOOGLE_CLIENT_SECRET="your-client-secret"
```

---

## 3. Run the Application

```bash
# Start development server
npm run dev

# Open browser
# http://localhost:3000

# Sign in with:
# Email: test@example.com
# Password: password123
```

---

## 4. Access Protected Routes

Once signed in, you can access:
- `/dashboard` - User dashboard
- `/portfolio` - Portfolio showcase  
- `/teams` - Team management
- `/admin` - Admin panel
- `/users` - User directory
- `/projects` - Project marketplace

---

## Troubleshooting

**"Prisma Client: Invalid DATABASE_URL"**
- Ensure PostgreSQL is running
- Check that DATABASE_URL in .env.local matches your database

**"Sign in fails"**
- Database must be running and migrated
- Run `npm run db:seed` to create test user

**"OAuth returns 404"**
- Credentials are still placeholders
- Configure GitHub/Google OAuth as shown in step 2
- Or skip OAuth and use email/password login for now

**"Protected pages return 404"**
- Sign in first with test account
- Middleware will redirect unauthenticated users to `/auth/signin`

