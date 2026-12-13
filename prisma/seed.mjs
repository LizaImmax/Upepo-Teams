// Demo data for local development and previews.
// Usage: npm run db:seed   (refuses to run with NODE_ENV=production unless ALLOW_DEMO_SEED=1)
import pkg from "@prisma/client";
import bcrypt from "bcryptjs";

const { PrismaClient } = pkg;
const prisma = new PrismaClient();

if (process.env.NODE_ENV === "production" && process.env.ALLOW_DEMO_SEED !== "1") {
  console.error("Refusing to seed demo accounts in production. Set ALLOW_DEMO_SEED=1 to override.");
  process.exit(1);
}

const PASSWORD = "password123";
const day = 864e5;

async function user(email, data) {
  const password = await bcrypt.hash(PASSWORD, 10);
  return prisma.user.upsert({ where: { email }, update: {}, create: { email, password, ...data } });
}

async function main() {
  console.log("Seeding demo data…");

  const admin = await user("admin@example.com", { name: "Upepo Admin", role: "ADMIN" });

  const amani = await user("amani.mentor@example.com", {
    name: "Amani Odhiambo",
    role: "MENTOR",
    headline: "Cloud & DevOps engineer · 9 years",
    bio: "I help new engineers get comfortable with cloud infrastructure, CI/CD and on-call. Career-changer myself.",
    skills: ["AWS", "Terraform", "Docker", "CI/CD", "Python"],
    location: "Nairobi, Kenya",
    timezone: "UTC+3",
  });
  const lindiwe = await user("lindiwe.mentor@example.com", {
    name: "Lindiwe Dlamini",
    role: "MENTOR",
    headline: "Full-stack tech lead",
    bio: "React, Node and system design. I love reviewing code and helping teams ship their first production app.",
    skills: ["React", "Node.js", "TypeScript", "PostgreSQL", "System Design"],
    location: "Johannesburg, South Africa",
    timezone: "UTC+2",
  });
  await user("tunde.mentor@example.com", {
    name: "Tunde Bakare",
    role: "MENTOR",
    headline: "Product designer & UX researcher",
    bio: "I mentor teams on user research, accessible design, and turning feedback into product decisions.",
    skills: ["UI/UX", "Figma", "Accessibility", "User Research"],
    location: "Lagos, Nigeria",
    timezone: "UTC+1",
  });

  const test = await user("test@example.com", { name: "Test User", skills: ["JavaScript", "React"], headline: "Bootcamp graduate" });
  const zawadi = await user("zawadi@example.com", { name: "Zawadi Mwangi", skills: ["Python", "Django", "SQL"], headline: "Backend developer", lookingForJob: true });
  const kofi = await user("kofi@example.com", { name: "Kofi Mensah", skills: ["Figma", "React", "Tailwind"], headline: "Designer learning frontend" });

  const existing = await prisma.project.count();
  if (existing === 0) {
    const health = await prisma.project.create({
      data: {
        title: "Community Health Worker Scheduling App",
        description: "Help a community clinic coordinate home visits by community health workers. Build a mobile-friendly web app for scheduling visits, recording outcomes, and flagging follow-ups.",
        type: "SOCIAL_IMPACT",
        difficulty: "BEGINNER",
        techStack: ["Next.js", "PostgreSQL", "Tailwind"],
        skillsToLearn: ["CRUD apps", "Auth", "Working with real users"],
        successMetrics: "Pilot used by at least 5 health workers for two weeks",
        creatorId: admin.id,
      },
    });
    const deploy = await prisma.project.create({
      data: {
        title: "Multi-Cloud Deployment CLI",
        description: "A command-line tool that deploys a containerised app to two cloud providers from a single config file, with sensible defaults for small teams.",
        type: "OPEN_SOURCE",
        difficulty: "INTERMEDIATE",
        techStack: ["Python", "Docker", "Terraform"],
        skillsToLearn: ["Infrastructure as code", "Packaging", "Testing"],
        estimatedWeeks: 10,
        creatorId: amani.id,
      },
    });
    await prisma.project.create({
      data: {
        title: "Inventory Tracker for a Small Retailer",
        description: "Replace a spreadsheet-based stock process with a simple inventory system: stock levels, low-stock alerts and weekly sales reports.",
        type: "COMPANY_SPONSORED",
        difficulty: "INTERMEDIATE",
        companyName: "Demo Retail Co.",
        techStack: ["React", "Node.js", "PostgreSQL"],
        skillsToLearn: ["Data modelling", "Reporting", "Stakeholder demos"],
        creatorId: admin.id,
      },
    });
    await prisma.project.create({
      data: {
        title: "Accessible Event Listings Site",
        description: "Build a fast, accessible site where local organisers post community events, with screen-reader friendly filters and an RSS feed.",
        type: "COMMUNITY_PROPOSED",
        difficulty: "BEGINNER",
        techStack: ["Next.js", "Tailwind"],
        skillsToLearn: ["Accessibility", "SEO", "Static generation"],
        estimatedWeeks: 8,
        creatorId: kofi.id,
      },
    });

    await prisma.team.create({
      data: {
        name: "Clinic Connect",
        description: "We're building the scheduling app for community health workers, starting with visit planning and follow-up reminders.",
        charter: "Show up to Tuesday standups, ask for help early, and review each other's PRs within a day.",
        status: "ACTIVE",
        maxMembers: 5,
        requiredSkills: ["React", "PostgreSQL", "UI/UX"],
        preferredTimezone: "UTC+3 (East Africa)",
        projectId: health.id,
        creatorId: zawadi.id,
        createdAt: new Date(Date.now() - 24 * day),
        members: {
          create: [
            { userId: zawadi.id, role: "Team Lead", status: "ACTIVE" },
            { userId: kofi.id, role: "Designer", status: "ACTIVE" },
          ],
        },
      },
    });
    await prisma.team.create({
      data: {
        name: "Deploy Squad",
        description: "Open-source CLI for multi-cloud deploys. Looking for people who want hands-on infrastructure experience.",
        status: "FORMING",
        maxMembers: 6,
        requiredSkills: ["Python", "Docker", "Terraform"],
        preferredTimezone: "Any timezone (async-friendly)",
        projectId: deploy.id,
        creatorId: kofi.id,
        members: { create: [{ userId: kofi.id, role: "Team Lead", status: "ACTIVE" }] },
      },
    });

    // test@example.com is matched with Lindiwe and has a session requested, so the booking flow can be tried end to end.
    await prisma.mentorship.create({ data: { mentorId: lindiwe.id, menteeId: test.id, status: "matched", message: "Hi! I'd love help preparing my first production React app." } });
    await prisma.mentorship.create({ data: { mentorId: amani.id, menteeId: zawadi.id, status: "requested", message: "Our team is deploying for the first time. Could you guide us?" } });
    const start = new Date(Date.now() + 3 * day);
    start.setUTCHours(14, 0, 0, 0);
    await prisma.mentorSession.create({
      data: { mentorId: lindiwe.id, menteeId: test.id, scheduledAt: start, duration: 60, type: "code-review", topic: "Review my portfolio site before I share it", status: "requested" },
    });

    await prisma.portfolioProject.create({
      data: {
        userId: zawadi.id,
        title: "Clinic Connect: visit scheduling",
        description: "Scheduling app used by community health workers to plan home visits.",
        problem: "Visits were coordinated over chat groups, so follow-ups were often missed.",
        solution: "Built a scheduling and follow-up flow with daily visit lists and reminders.",
        results: "Pilot with 6 health workers; missed follow-ups dropped noticeably in the first month.",
        myRole: "Team lead & backend developer",
        techStack: ["Next.js", "PostgreSQL"],
        skills: ["Leadership", "API design"],
        featured: true,
      },
    });
  }

  console.log("✅ Demo data ready. Every demo account uses the password:", PASSWORD);
  console.log("   admin@example.com (admin), lindiwe.mentor@example.com (mentor), test@example.com (member)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
