-- Supabase SQL Migration for Upepo Teams
-- Copy and paste this entire script into Supabase SQL Editor

-- Create Enums with error handling
DO $$
BEGIN
  CREATE TYPE "UserRole" AS ENUM ('MEMBER', 'MENTOR', 'ADMIN', 'COMPANY');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$
BEGIN
  CREATE TYPE "UserTier" AS ENUM ('FREE', 'PRO');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$
BEGIN
  CREATE TYPE "TeamStatus" AS ENUM ('FORMING', 'ACTIVE', 'COMPLETED', 'ARCHIVED');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$
BEGIN
  CREATE TYPE "ProjectType" AS ENUM ('COMMUNITY_PROPOSED', 'COMPANY_SPONSORED', 'OPEN_SOURCE', 'SOCIAL_IMPACT');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$
BEGIN
  CREATE TYPE "ProjectDifficulty" AS ENUM ('BEGINNER', 'INTERMEDIATE', 'ADVANCED');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$
BEGIN
  CREATE TYPE "ProjectStage" AS ENUM ('LEARNING_INTEGRATION', 'PLANNING', 'EXECUTION', 'REFLECTION', 'SHOWCASE');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$
BEGIN
  CREATE TYPE "MembershipStatus" AS ENUM ('PENDING', 'ACTIVE', 'COMPLETED', 'LEFT');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- User Table
CREATE TABLE IF NOT EXISTS "User" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  email TEXT UNIQUE NOT NULL,
  name TEXT,
  image TEXT,
  password TEXT,
  role "UserRole" DEFAULT 'MEMBER',
  tier "UserTier" DEFAULT 'FREE',
  bio TEXT,
  location TEXT,
  "linkedIn" TEXT,
  github TEXT,
  twitter TEXT,
  skills TEXT[] DEFAULT '{}',
  interests TEXT[] DEFAULT '{}',
  certifications TEXT[] DEFAULT '{}',
  "hoursPerWeek" INTEGER,
  timezone TEXT,
  "careerStage" TEXT,
  "lookingForJob" BOOLEAN DEFAULT false,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS "User_email_idx" ON "User"(email);

-- Project Table
CREATE TABLE IF NOT EXISTS "Project" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  type "ProjectType" NOT NULL,
  difficulty "ProjectDifficulty" NOT NULL,
  stage "ProjectStage" DEFAULT 'LEARNING_INTEGRATION',
  "techStack" TEXT[] DEFAULT '{}',
  "skillsToLearn" TEXT[] DEFAULT '{}',
  "estimatedWeeks" INTEGER DEFAULT 10,
  "maxTeams" INTEGER DEFAULT 1,
  "companyName" TEXT,
  "companyLogo" TEXT,
  "sponsorshipAmount" NUMERIC,
  "successMetrics" TEXT,
  "isActive" BOOLEAN DEFAULT true,
  "creatorId" TEXT NOT NULL,
  "portfolioId" TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("creatorId") REFERENCES "User"(id)
);
CREATE INDEX IF NOT EXISTS "Project_type_idx" ON "Project"(type);
CREATE INDEX IF NOT EXISTS "Project_difficulty_idx" ON "Project"(difficulty);
CREATE INDEX IF NOT EXISTS "Project_isActive_idx" ON "Project"("isActive");

-- Team Table
CREATE TABLE IF NOT EXISTS "Team" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  charter TEXT,
  status "TeamStatus" DEFAULT 'FORMING',
  "maxMembers" INTEGER DEFAULT 6,
  "requiredSkills" TEXT[] DEFAULT '{}',
  "preferredTimezone" TEXT,
  "projectId" TEXT,
  "creatorId" TEXT NOT NULL,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("projectId") REFERENCES "Project"(id),
  FOREIGN KEY ("creatorId") REFERENCES "User"(id)
);
CREATE INDEX IF NOT EXISTS "Team_status_idx" ON "Team"(status);
CREATE INDEX IF NOT EXISTS "Team_projectId_idx" ON "Team"("projectId");

-- TeamMember Table
CREATE TABLE IF NOT EXISTS "TeamMember" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "teamId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  role TEXT NOT NULL,
  status "MembershipStatus" DEFAULT 'PENDING',
  "joinedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "leftAt" TIMESTAMP,
  UNIQUE("teamId", "userId"),
  FOREIGN KEY ("teamId") REFERENCES "Team"(id) ON DELETE CASCADE,
  FOREIGN KEY ("userId") REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "TeamMember_teamId_idx" ON "TeamMember"("teamId");
CREATE INDEX IF NOT EXISTS "TeamMember_userId_idx" ON "TeamMember"("userId");

-- TeamApplication Table
CREATE TABLE IF NOT EXISTS "TeamApplication" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "teamId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  message TEXT NOT NULL,
  "proposedRole" TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("userId") REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "TeamApplication_teamId_idx" ON "TeamApplication"("teamId");
CREATE INDEX IF NOT EXISTS "TeamApplication_userId_idx" ON "TeamApplication"("userId");

-- MentorSession Table
CREATE TABLE IF NOT EXISTS "MentorSession" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "mentorId" TEXT NOT NULL,
  "menteeId" TEXT,
  "teamId" TEXT,
  "scheduledAt" TIMESTAMP NOT NULL,
  duration INTEGER DEFAULT 60,
  type TEXT NOT NULL,
  status TEXT DEFAULT 'scheduled',
  notes TEXT,
  feedback TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("mentorId") REFERENCES "User"(id),
  FOREIGN KEY ("menteeId") REFERENCES "User"(id),
  FOREIGN KEY ("teamId") REFERENCES "Team"(id)
);
CREATE INDEX IF NOT EXISTS "MentorSession_mentorId_idx" ON "MentorSession"("mentorId");
CREATE INDEX IF NOT EXISTS "MentorSession_menteeId_idx" ON "MentorSession"("menteeId");
CREATE INDEX IF NOT EXISTS "MentorSession_teamId_idx" ON "MentorSession"("teamId");
CREATE INDEX IF NOT EXISTS "MentorSession_scheduledAt_idx" ON "MentorSession"("scheduledAt");

-- PortfolioProject Table
CREATE TABLE IF NOT EXISTS "PortfolioProject" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  problem TEXT,
  solution TEXT,
  results TEXT,
  "myRole" TEXT,
  images TEXT[] DEFAULT '{}',
  "demoUrl" TEXT,
  "githubUrl" TEXT,
  "techStack" TEXT[] DEFAULT '{}',
  skills TEXT[] DEFAULT '{}',
  metrics JSONB,
  "teamSize" INTEGER,
  duration TEXT,
  "isPublic" BOOLEAN DEFAULT true,
  featured BOOLEAN DEFAULT false,
  "completedAt" TIMESTAMP,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("userId") REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "PortfolioProject_userId_idx" ON "PortfolioProject"("userId");
CREATE INDEX IF NOT EXISTS "PortfolioProject_isPublic_idx" ON "PortfolioProject"("isPublic");

-- Reflection Table
CREATE TABLE IF NOT EXISTS "Reflection" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL,
  week INTEGER NOT NULL,
  accomplishments TEXT,
  challenges TEXT,
  learnings TEXT,
  "nextSteps" TEXT,
  "skillsGained" TEXT[] DEFAULT '{}',
  "confidenceLevel" INTEGER,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("userId") REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "Reflection_userId_idx" ON "Reflection"("userId");

-- TeamCheckIn Table
CREATE TABLE IF NOT EXISTS "TeamCheckIn" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "teamId" TEXT NOT NULL,
  week INTEGER NOT NULL,
  accomplished TEXT NOT NULL,
  "nextGoals" TEXT NOT NULL,
  blockers TEXT,
  "healthStatus" TEXT DEFAULT 'green',
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("teamId") REFERENCES "Team"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "TeamCheckIn_teamId_idx" ON "TeamCheckIn"("teamId");

-- Feedback Table
CREATE TABLE IF NOT EXISTS "Feedback" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "fromUserId" TEXT NOT NULL,
  "toUserId" TEXT NOT NULL,
  type TEXT NOT NULL,
  strengths TEXT NOT NULL,
  "growthAreas" TEXT,
  examples TEXT,
  "isAnonymous" BOOLEAN DEFAULT false,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("fromUserId") REFERENCES "User"(id),
  FOREIGN KEY ("toUserId") REFERENCES "User"(id)
);
CREATE INDEX IF NOT EXISTS "Feedback_fromUserId_idx" ON "Feedback"("fromUserId");
CREATE INDEX IF NOT EXISTS "Feedback_toUserId_idx" ON "Feedback"("toUserId");

-- TeamInvite Table
CREATE TABLE IF NOT EXISTS "TeamInvite" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "teamId" TEXT NOT NULL,
  "inviteeId" TEXT NOT NULL,
  "inviterId" TEXT NOT NULL,
  status TEXT DEFAULT 'pending',
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("teamId") REFERENCES "Team"(id) ON DELETE CASCADE,
  FOREIGN KEY ("inviteeId") REFERENCES "User"(id) ON DELETE CASCADE,
  FOREIGN KEY ("inviterId") REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "TeamInvite_teamId_idx" ON "TeamInvite"("teamId");
CREATE INDEX IF NOT EXISTS "TeamInvite_inviteeId_idx" ON "TeamInvite"("inviteeId");
CREATE INDEX IF NOT EXISTS "TeamInvite_inviterId_idx" ON "TeamInvite"("inviterId");

-- ProjectMember Table
CREATE TABLE IF NOT EXISTS "ProjectMember" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "projectId" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  role TEXT,
  "joinedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE("projectId", "userId"),
  FOREIGN KEY ("projectId") REFERENCES "Project"(id) ON DELETE CASCADE,
  FOREIGN KEY ("userId") REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "ProjectMember_projectId_idx" ON "ProjectMember"("projectId");
CREATE INDEX IF NOT EXISTS "ProjectMember_userId_idx" ON "ProjectMember"("userId");

-- Mentorship Table
CREATE TABLE IF NOT EXISTS "Mentorship" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "mentorId" TEXT NOT NULL,
  "menteeId" TEXT NOT NULL,
  status TEXT DEFAULT 'requested',
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("mentorId") REFERENCES "User"(id) ON DELETE CASCADE,
  FOREIGN KEY ("menteeId") REFERENCES "User"(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS "Mentorship_mentorId_idx" ON "Mentorship"("mentorId");
CREATE INDEX IF NOT EXISTS "Mentorship_menteeId_idx" ON "Mentorship"("menteeId");

-- Portfolio Table
CREATE TABLE IF NOT EXISTS "Portfolio" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT,
  "teamId" TEXT,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("userId") REFERENCES "User"(id) ON DELETE CASCADE,
  FOREIGN KEY ("teamId") REFERENCES "Team"(id) ON DELETE CASCADE
);

-- Add portfolioId foreign key to Project table
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE table_name='Project' AND constraint_name='Project_portfolioId_fkey'
  ) THEN
    ALTER TABLE "Project" ADD CONSTRAINT "Project_portfolioId_fkey" 
    FOREIGN KEY ("portfolioId") REFERENCES "Portfolio"(id) ON DELETE SET NULL;
  END IF;
END $$;

-- Subscription Table
CREATE TABLE IF NOT EXISTS "Subscription" (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  "userId" TEXT NOT NULL,
  "paystack_subscription_code" TEXT NOT NULL,
  status TEXT NOT NULL,
  expiry TIMESTAMP NOT NULL,
  plan TEXT NOT NULL,
  "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("userId") REFERENCES "User"(id) ON DELETE CASCADE
);

-- Create a function to update updatedAt timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW."updatedAt" = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updatedAt
DO $$
BEGIN
  IF NOT EXISTS(SELECT 1 FROM information_schema.triggers 
    WHERE trigger_name = 'update_user_updated_at') THEN
    CREATE TRIGGER update_User_updated_at BEFORE UPDATE ON "User"
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS(SELECT 1 FROM information_schema.triggers 
    WHERE trigger_name = 'update_project_updated_at') THEN
    CREATE TRIGGER update_Project_updated_at BEFORE UPDATE ON "Project"
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS(SELECT 1 FROM information_schema.triggers 
    WHERE trigger_name = 'update_team_updated_at') THEN
    CREATE TRIGGER update_Team_updated_at BEFORE UPDATE ON "Team"
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS(SELECT 1 FROM information_schema.triggers 
    WHERE trigger_name = 'update_portfolioproject_updated_at') THEN
    CREATE TRIGGER update_PortfolioProject_updated_at BEFORE UPDATE ON "PortfolioProject"
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;

-- Migration complete
-- You can now test by creating a user in the User table
