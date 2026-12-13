import { z } from "zod";

/** Accepts an array of strings or a comma-separated string; trims and drops blanks. */
export const stringList = z
  .union([z.array(z.string()), z.string()])
  .transform((v) => (Array.isArray(v) ? v : v.split(",")).map((s) => s.trim()).filter(Boolean))
  .pipe(z.array(z.string().max(60)).max(30));

const optionalUrl = z
  .string()
  .trim()
  .url("must be a valid URL")
  .max(500)
  .nullish()
  .or(z.literal("").transform(() => null));

export const teamCreateSchema = z.object({
  name: z.string().trim().min(3, "must be at least 3 characters").max(80),
  description: z.string().trim().min(10, "must be at least 10 characters").max(2000),
  charter: z.string().trim().max(4000).nullish(),
  maxMembers: z.coerce.number().int().min(2).max(12).default(6),
  requiredSkills: stringList.optional(),
  preferredTimezone: z.string().trim().max(60).nullish(),
  projectId: z.string().trim().min(1).nullish(),
});
export const teamUpdateSchema = teamCreateSchema.partial().extend({
  status: z.enum(["FORMING", "ACTIVE", "COMPLETED", "ARCHIVED"]).optional(),
  aiSummaries: z.boolean().optional(),
});

export const projectTypes = ["COMMUNITY_PROPOSED", "COMPANY_SPONSORED", "OPEN_SOURCE", "SOCIAL_IMPACT"] as const;
export const difficulties = ["BEGINNER", "INTERMEDIATE", "ADVANCED"] as const;

export const projectCreateSchema = z.object({
  title: z.string().trim().min(5, "must be at least 5 characters").max(120),
  description: z.string().trim().min(20, "must be at least 20 characters").max(5000),
  type: z.enum(projectTypes),
  difficulty: z.enum(difficulties),
  techStack: stringList.optional(),
  skillsToLearn: stringList.optional(),
  estimatedWeeks: z.coerce.number().int().min(1).max(52).default(10),
  companyName: z.string().trim().max(120).nullish(),
  successMetrics: z.string().trim().max(2000).nullish(),
});
export const projectUpdateSchema = projectCreateSchema.partial().extend({
  isActive: z.boolean().optional(),
  stage: z.enum(["LEARNING_INTEGRATION", "PLANNING", "EXECUTION", "REFLECTION", "SHOWCASE"]).optional(),
});

export const portfolioCreateSchema = z.object({
  title: z.string().trim().min(3).max(120),
  description: z.string().trim().min(10).max(5000),
  problem: z.string().trim().max(3000).nullish(),
  solution: z.string().trim().max(3000).nullish(),
  results: z.string().trim().max(3000).nullish(),
  myRole: z.string().trim().max(200).nullish(),
  demoUrl: optionalUrl,
  githubUrl: optionalUrl,
  imageUrl: optionalUrl,
  techStack: stringList.optional(),
  skills: stringList.optional(),
  isPublic: z.boolean().optional(),
  teamId: z.string().min(1).nullish().or(z.literal("").transform(() => null)),
});
export const portfolioUpdateSchema = portfolioCreateSchema.partial();

export const mentorshipRequestSchema = z.object({
  mentorId: z.string().min(1),
  message: z.string().trim().max(2000).nullish(),
});
export const mentorshipUpdateSchema = z.object({
  status: z.enum(["matched", "declined", "completed"]),
});

export const sessionTypes = ["1-on-1", "code-review", "career", "team"] as const;

export const sessionCreateSchema = z.object({
  mentorId: z.string().min(1),
  scheduledAt: z.coerce.date(),
  duration: z.coerce.number().int().refine((d) => [30, 45, 60, 90].includes(d), "must be 30, 45, 60 or 90"),
  type: z.enum(sessionTypes).default("1-on-1"),
  topic: z.string().trim().min(3, "tell your mentor what you'd like to cover").max(200),
  notes: z.string().trim().max(2000).nullish(),
  teamId: z.string().min(1).nullish(),
});
export const sessionUpdateSchema = z.object({
  status: z.enum(["scheduled", "declined", "cancelled", "completed"]).optional(),
  meetingUrl: optionalUrl,
  feedback: z.string().trim().max(2000).nullish(),
});

export const memberAddSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  role: z.string().trim().min(2).max(60).default("Member"),
});
