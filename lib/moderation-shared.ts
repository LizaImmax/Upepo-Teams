import { z } from "zod";

// Shared with client components: no database imports here.
export const REPORT_TARGETS = ["user", "team", "brief", "session", "endorsement", "post"] as const;
export type ReportTarget = (typeof REPORT_TARGETS)[number];

export const REPORT_REASONS = {
  harassment: "Harassment or bullying",
  spam: "Spam",
  scam: "Scam or fake job offer",
  inappropriate: "Offensive or inappropriate",
  impersonation: "Pretending to be someone else",
  other: "Something else",
} as const;

export const reportSchema = z.object({
  targetType: z.enum(REPORT_TARGETS),
  targetId: z.string().min(1).max(64),
  reason: z.enum(Object.keys(REPORT_REASONS) as [keyof typeof REPORT_REASONS, ...(keyof typeof REPORT_REASONS)[]]),
  details: z.string().trim().max(2000).optional().nullable(),
});

