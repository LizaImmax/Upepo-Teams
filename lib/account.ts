import { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

/** Everything we hold about a person, for the "Download your data" button (Data Protection Act, s.26). */
export async function exportAccount(userId: string) {
  const person = { select: { name: true } };
  const [user, memberships, checkIns, reflections, portfolio, mentorshipsAsMentee, mentorshipsAsMentor, sessions, feedbackReceived, feedbackGiven, endorsementsReceived, endorsementsGiven, applications, posts, notifications, reports] =
    await Promise.all([
      prisma.user.findUniqueOrThrow({
        where: { id: userId },
        select: {
          id: true, name: true, email: true, emailVerified: true, image: true, role: true, tier: true, bio: true, headline: true, location: true,
          linkedIn: true, github: true, twitter: true, skills: true, interests: true, certifications: true, hoursPerWeek: true, timezone: true,
          careerStage: true, lookingForJob: true, handle: true, phone: true, whatsappOptIn: true, emailNotifications: true, availability: true,
          maxMentees: true, createdAt: true, updatedAt: true,
          accounts: { select: { provider: true } },
        },
      }),
      prisma.teamMember.findMany({ where: { userId }, include: { team: { select: { id: true, name: true } } } }),
      prisma.teamCheckIn.findMany({ where: { authorId: userId }, include: { team: { select: { name: true } } } }),
      prisma.reflection.findMany({ where: { userId } }),
      prisma.portfolioProject.findMany({ where: { userId } }),
      prisma.mentorship.findMany({ where: { menteeId: userId }, include: { mentor: person } }),
      prisma.mentorship.findMany({ where: { mentorId: userId }, include: { mentee: person } }),
      prisma.mentorSession.findMany({ where: { OR: [{ mentorId: userId }, { menteeId: userId }] }, include: { mentor: person, mentee: person } }),
      prisma.feedback.findMany({ where: { toUserId: userId }, include: { fromUser: person, team: { select: { name: true } } } }),
      prisma.feedback.findMany({ where: { fromUserId: userId }, include: { toUser: person, team: { select: { name: true } } } }),
      prisma.endorsement.findMany({ where: { subjectId: userId }, include: { author: person, team: { select: { name: true } } } }),
      prisma.endorsement.findMany({ where: { authorId: userId }, include: { subject: person, team: { select: { name: true } } } }),
      prisma.teamApplication.findMany({ where: { userId }, include: { team: { select: { name: true } } } }),
      prisma.teamPost.findMany({ where: { authorId: userId }, include: { team: { select: { name: true } } } }),
      prisma.notification.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 500 }),
      prisma.report.findMany({ where: { reporterId: userId }, select: { targetType: true, targetId: true, reason: true, details: true, status: true, createdAt: true } }),
    ]);

  return {
    exportedAt: new Date().toISOString(),
    note: "This is the personal data Upepo Teams holds about you. Anonymous feedback is shown without the author's name.",
    profile: { ...user, signInMethods: user.accounts.map((a) => a.provider), accounts: undefined },
    teams: memberships,
    checkIns,
    reflections,
    portfolio,
    mentorships: { asMentee: mentorshipsAsMentee, asMentor: mentorshipsAsMentor },
    sessions,
    feedback: {
      received: feedbackReceived.map((f) => ({ ...f, fromUserId: f.isAnonymous ? null : f.fromUserId, fromUser: f.isAnonymous ? null : f.fromUser })),
      given: feedbackGiven,
    },
    endorsements: { received: endorsementsReceived, given: endorsementsGiven },
    applications,
    teamPosts: posts,
    notifications,
    reportsYouMade: reports,
  };
}

/**
 * Deletes an account. Personal data is removed; the user row stays as an
 * anonymous "Deleted member" so teammates' check-ins, sign-offs and team
 * histories still make sense.
 */
export async function deleteAccount(userId: string) {
  const user = await prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { email: true } });
  const now = new Date();
  await prisma.$transaction([
    prisma.account.deleteMany({ where: { userId } }),
    prisma.session.deleteMany({ where: { userId } }),
    prisma.verificationToken.deleteMany({ where: { identifier: { endsWith: `:${user.email}` } } }),
    prisma.notification.deleteMany({ where: { userId } }),
    prisma.portfolioProject.deleteMany({ where: { userId } }),
    prisma.portfolio.deleteMany({ where: { userId } }),
    prisma.reflection.deleteMany({ where: { userId } }),
    prisma.teamApplication.deleteMany({ where: { userId } }),
    prisma.teamInvite.deleteMany({ where: { OR: [{ inviteeId: userId }, { inviterId: userId }] } }),
    prisma.teamPost.deleteMany({ where: { authorId: userId } }),
    prisma.feedback.deleteMany({ where: { toUserId: userId } }),
    prisma.endorsement.deleteMany({ where: { subjectId: userId } }),
    prisma.subscription.deleteMany({ where: { userId } }),
    prisma.mentorship.deleteMany({ where: { OR: [{ menteeId: userId }, { mentorId: userId }], status: "requested" } }),
    prisma.mentorship.updateMany({ where: { OR: [{ menteeId: userId }, { mentorId: userId }], status: "matched" }, data: { status: "completed" } }),
    prisma.mentorSession.updateMany({
      where: { OR: [{ mentorId: userId }, { menteeId: userId }], status: { in: ["requested", "scheduled"] }, scheduledAt: { gt: now } },
      data: { status: "cancelled" },
    }),
    prisma.teamMember.updateMany({ where: { userId, status: { in: ["ACTIVE", "PENDING"] } }, data: { status: "LEFT", leftAt: now } }),
    prisma.user.update({
      where: { id: userId },
      data: {
        name: "Deleted member",
        email: `deleted-${userId}@deleted.invalid`,
        emailVerified: null,
        image: null,
        password: null,
        role: "MEMBER",
        bio: null, headline: null, location: null, linkedIn: null, github: null, twitter: null,
        skills: [], interests: [], certifications: [],
        hoursPerWeek: null, timezone: null, careerStage: null, lookingForJob: false,
        handle: null, phone: null, whatsappOptIn: false, emailNotifications: false,
        availability: Prisma.DbNull, maxMentees: null,
        deletedAt: now,
      },
    }),
  ]);
}
