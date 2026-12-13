/**
 * Help centre articles (/docs/[slug]). Written for the features the app has
 * today; update them when features change.
 */
export type HelpArticle = {
  slug: string;
  title: string;
  summary: string;
  group: "Getting started" | "Teams" | "Mentorship" | "Your record" | "Account";
  guide?: boolean; // also listed on /guides
  sections: { heading: string; body: string[] }[];
};

export const HELP: HelpArticle[] = [
  {
    slug: "getting-started",
    title: "Getting started",
    summary: "Create an account, fill in your profile and join your first team.",
    group: "Getting started",
    guide: true,
    sections: [
      { heading: "1. Create your account", body: ["Sign up with your email, or with GitHub or Google if they're shown. Confirm your email from the link we send, so we can remind you about sessions and help you if you forget your password."] },
      { heading: "2. Fill in your profile", body: ["Go to Settings → Profile. Add your skills, the hours you can give each week and your time zone. Teams use these to decide who fits, and we use them to suggest teams to you."] },
      { heading: "3. Find a team", body: ["Open Teams. At the top you'll see teams suggested for you: ones that need a skill you have and work in a time zone near yours. Open a team, read its charter and apply with a short note on what you'd bring.", "No team that fits? Create one from a project idea or a brief, and recruit."] },
      { heading: "4. Show up every week", body: ["Each week every member posts a short check-in: what you did, what's next and anything blocking you. It takes two minutes and builds your verified record."] },
    ],
  },
  {
    slug: "how-teams-work",
    title: "How teams work",
    summary: "Team roles, the project journey, and what's expected of members.",
    group: "Teams",
    guide: true,
    sections: [
      { heading: "Team size and roles", body: ["Teams have up to the number of members the lead sets (usually 4–6). Each member has a role, such as Team Lead, Designer or Backend. The lead reviews applications and keeps the team moving."] },
      { heading: "The project journey", body: ["Projects run for the weeks set on the project (often 8–10): forming, planning, building, testing and showcasing. The team page shows which stage you're in."] },
      { heading: "Team activity", body: ["Use the activity feed on the team page for quick updates and questions. Only your team and its mentors see it. Joins, check-ins and mentor sign-offs appear there too."] },
      { heading: "Leaving a team", body: ["Life happens. If you need to leave, use Leave team on the team page and tell your teammates. Leaving doesn't delete the check-ins you already made."] },
    ],
  },
  {
    slug: "weekly-check-ins",
    title: "Weekly check-ins and team health",
    summary: "What to write in a check-in, and how the traffic-light health works.",
    group: "Teams",
    guide: true,
    sections: [
      { heading: "Writing a good check-in", body: ["Be specific: “Built the login screen and wrote tests” beats “worked on frontend”. Say what's blocking you, even if it feels small. Your mentor reads these."] },
      { heading: "By WhatsApp", body: ["Add your number in Settings → Profile and switch on WhatsApp. On check-in day you'll get a reminder; reply with Done, Next and Blockers on separate lines. Swahili labels work too. Send STOP any time to switch it off."] },
      { heading: "Team health", body: ["The team page shows green, amber or red based on recent check-ins: how many members checked in, how people rate team dynamics and mentor support, and any blockers. If a team turns red, its mentor and lead get an alert so they can help early."] },
    ],
  },
  {
    slug: "mentorship",
    title: "Finding a mentor and booking sessions",
    summary: "Request a mentor, book sessions in their available hours, and add them to your calendar.",
    group: "Mentorship",
    guide: true,
    sections: [
      { heading: "Request a mentor", body: ["Open Mentors, pick someone whose skills match what you need and send a short intro: what you're working on and what you want help with. Mentors who are full say “Not taking new mentees”."] },
      { heading: "Book a session", body: ["Once a mentor accepts, use Book a session on their profile. You'll only see times inside their usual hours that aren't already taken, shown in your own time zone. The mentor confirms each request."] },
      { heading: "Add it to your calendar", body: ["On Mentorship & sessions, use Add to calendar to download a calendar file for Google Calendar, Outlook or your phone. We also remind you 24 hours and 1 hour before."] },
      { heading: "For mentors", body: ["Set your weekly hours and the most mentees you'll take in Settings → Availability. When you're full, new requests pause automatically."] },
    ],
  },
  {
    slug: "verified-records",
    title: "Verified records, feedback and certificates",
    summary: "How your work becomes proof employers can check.",
    group: "Your record",
    guide: true,
    sections: [
      { heading: "Your public profile", body: ["Choose a handle in Settings → Profile to get a public page at /u/your-handle. It shows your finished projects, your weekly check-in streak and who verified your work. Nothing is public until you choose a handle."] },
      { heading: "Mentor sign-off", body: ["A mentor who worked with your team can confirm your role and add a short statement. Projects with a sign-off show a “Verified by mentor” badge."] },
      { heading: "Feedback from your team (360°)", body: ["Teammates can tell you what you do well and one thing to work on, and can choose to stay anonymous. Mentors' feedback is always signed. Read it all under My feedback; only you can see it."] },
      { heading: "Certificates", body: ["When a team finishes a project and a mentor has verified your work, you can print a certificate from your portfolio project."] },
    ],
  },
  {
    slug: "briefs-and-demo-day",
    title: "Briefs from organisations and demo day",
    summary: "Work on a real problem and present it to an audience.",
    group: "Teams",
    sections: [
      { heading: "Briefs", body: ["Startups, NGOs and small businesses post 4–6 week briefs under Briefs. Start a team on a brief, or join one that's recruiting. The organisation can leave feedback that goes on your members' records."] },
      { heading: "Demo day", body: ["Team leads can sign the team up for the next demo day with a short summary and a demo link. It's a chance to show what you built to mentors, organisations and employers."] },
    ],
  },
  {
    slug: "low-data",
    title: "Using Upepo Teams on mobile data",
    summary: "Low-data mode and other ways to save bundles.",
    group: "Account",
    sections: [
      { heading: "Low-data mode", body: ["Turn on Low-data mode at the bottom of any page. It hides decorative images and animations. If your browser's Data Saver is on, it switches on by itself."] },
      { heading: "WhatsApp", body: ["Check-ins and reminders by WhatsApp use very little data. Add your number in Settings → Profile."] },
    ],
  },
  {
    slug: "account-and-privacy",
    title: "Your account, privacy and safety",
    summary: "Download your data, delete your account and report a problem.",
    group: "Account",
    sections: [
      { heading: "Download or delete your data", body: ["Settings → Your data downloads everything we hold about you. Settings → Delete account removes your profile and personal data."] },
      { heading: "Reporting a problem", body: ["Use Report on a profile, team, project or post. Reports are private and an admin reviews each one. Read our Code of Conduct for what's not allowed."] },
      { heading: "Forgot your password?", body: ["Use Forgot password on the sign-in page to get a reset link by email."] },
    ],
  },
];

export const helpBySlug = (slug: string) => HELP.find((a) => a.slug === slug);
