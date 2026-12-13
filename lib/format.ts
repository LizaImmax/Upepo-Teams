import type { Tone } from "@/components/ui/Badge";

export const projectTypeLabel: Record<string, { label: string; tone: Tone }> = {
  COMMUNITY_PROPOSED: { label: "Community", tone: "blue" },
  COMPANY_SPONSORED: { label: "Company sponsored", tone: "purple" },
  OPEN_SOURCE: { label: "Open source", tone: "green" },
  SOCIAL_IMPACT: { label: "Social impact", tone: "orange" },
};

export const difficultyLabel: Record<string, { label: string; tone: Tone }> = {
  BEGINNER: { label: "Beginner", tone: "green" },
  INTERMEDIATE: { label: "Intermediate", tone: "yellow" },
  ADVANCED: { label: "Advanced", tone: "red" },
};

export const teamStatusLabel: Record<string, { label: string; tone: Tone }> = {
  FORMING: { label: "Recruiting", tone: "blue" },
  ACTIVE: { label: "Active", tone: "green" },
  COMPLETED: { label: "Completed", tone: "purple" },
  ARCHIVED: { label: "Archived", tone: "gray" },
};

export const stageLabel: Record<string, string> = {
  LEARNING_INTEGRATION: "Learning",
  PLANNING: "Planning",
  EXECUTION: "Execution",
  REFLECTION: "Reflection",
  SHOWCASE: "Showcase",
};

export const sessionStatusLabel: Record<string, { label: string; tone: Tone }> = {
  requested: { label: "Awaiting mentor", tone: "yellow" },
  scheduled: { label: "Confirmed", tone: "green" },
  completed: { label: "Completed", tone: "purple" },
  cancelled: { label: "Cancelled", tone: "gray" },
  declined: { label: "Declined", tone: "red" },
};

export const mentorshipStatusLabel: Record<string, { label: string; tone: Tone }> = {
  requested: { label: "Pending", tone: "yellow" },
  matched: { label: "Active", tone: "green" },
  declined: { label: "Declined", tone: "red" },
  completed: { label: "Completed", tone: "purple" },
};

export function formatDateTime(d: Date | string) {
  return new Date(d).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatDate(d: Date | string) {
  return new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}
