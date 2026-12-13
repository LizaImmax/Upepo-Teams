"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Card } from "./PageShell";
import { ErrorBox, FormSection, SubmitButton, TextArea, TextInput, useApi } from "./forms/fields";

export type ProfileValues = {
  name: string | null;
  headline: string | null;
  bio: string | null;
  location: string | null;
  timezone: string | null;
  linkedIn: string | null;
  github: string | null;
  skills: string[];
  interests: string[];
  handle: string | null;
  phone: string | null;
  whatsappOptIn: boolean;
  hoursPerWeek: number | null;
  lookingForJob: boolean;
};

export function ProfileForm({ initial, isMentor, suggestedHandle, whatsappLive }: { initial: ProfileValues; isMentor: boolean; suggestedHandle: string; whatsappLive: boolean }) {
  const router = useRouter();
  const { update } = useSession();
  const { call, loading, error } = useApi();
  const [saved, setSaved] = useState(false);
  const [v, setV] = useState({
    name: initial.name ?? "",
    headline: initial.headline ?? "",
    bio: initial.bio ?? "",
    location: initial.location ?? "",
    timezone: initial.timezone ?? "",
    linkedIn: initial.linkedIn ?? "",
    github: initial.github ?? "",
    skills: initial.skills.join(", "),
    interests: initial.interests.join(", "),
    handle: initial.handle ?? "",
    phone: initial.phone ?? "",
    whatsappOptIn: initial.whatsappOptIn,
    hoursPerWeek: initial.hoursPerWeek?.toString() ?? "",
    lookingForJob: initial.lookingForJob,
  });
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setSaved(false);
    setV((p) => ({ ...p, [e.target.name]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));
  };

  return (
    <Card className="p-6 sm:p-8">
      <form
        className="space-y-8"
        onSubmit={async (e) => {
          e.preventDefault();
          const res = await call("/api/me", "PUT", { ...v, hoursPerWeek: v.hoursPerWeek === "" ? null : Number(v.hoursPerWeek) });
          if (res) {
            setSaved(true);
            await update(); // refresh the name shown in the navbar
            router.refresh();
          }
        }}
      >
        <ErrorBox message={error} />
        {saved && <p role="status" className="p-3 rounded-lg bg-green-50 text-green-800 text-sm font-medium">Profile saved.</p>}
        <FormSection title="About you">
          <TextInput label="Full name" name="name" required minLength={2} value={v.name} onChange={set} />
          <TextInput label="Headline" name="headline" value={v.headline} onChange={set} placeholder={isMentor ? "e.g. Senior Cloud Engineer · 10 yrs in DevOps" : "e.g. Junior full-stack developer"} hint={isMentor ? "Shown on your mentor card." : undefined} />
          <TextArea label="Bio" name="bio" rows={4} value={v.bio} onChange={set} placeholder={isMentor ? "Your background and how you like to help mentees." : "Your background, what you're learning, and what you want to build."} />
          <TextInput label={isMentor ? "Areas you can help with" : "Skills"} name="skills" value={v.skills} onChange={set} hint="Comma-separated" />
          {!isMentor && (
            <TextInput label="Want to learn" name="interests" value={v.interests} onChange={set} placeholder="e.g. React Native, product design, AWS" hint="Comma-separated. Used to suggest teams that fit you." />
          )}
        </FormSection>
        <FormSection title="Public profile">
          <TextInput
            label="Profile address"
            name="handle"
            value={v.handle}
            onChange={set}
            placeholder={suggestedHandle || "your-name"}
            pattern="[a-zA-Z0-9][a-zA-Z0-9-]{1,28}[a-zA-Z0-9]"
            hint={v.handle ? `Your public page: /u/${v.handle.toLowerCase()}` : "Pick one to get a shareable page with your verified team work. Leave empty to keep your profile private."}
          />
        </FormSection>
        <FormSection title="WhatsApp">
          <TextInput label="Mobile number" name="phone" type="tel" value={v.phone} onChange={set} placeholder="+254 712 345 678" hint="Only used for the messages you turn on below. Never shown on your profile." />
          <label className="flex items-start gap-3 text-sm text-slate-700">
            <input type="checkbox" name="whatsappOptIn" checked={v.whatsappOptIn} onChange={set} className="w-4 h-4 mt-0.5 rounded border-slate-300" />
            <span>
              Send me check-in and session reminders on WhatsApp, and let me reply with my weekly check-in.
              {!whatsappLive && <span className="block text-slate-500 mt-1">WhatsApp messages aren&apos;t switched on for Upepo Teams yet. We&apos;ll start sending once they are.</span>}
            </span>
          </label>
        </FormSection>
        <FormSection title="Availability & location">
          <div className="grid sm:grid-cols-3 gap-4">
            <TextInput label="Location" name="location" value={v.location} onChange={set} placeholder="Nairobi, Kenya" />
            <TextInput label="Timezone" name="timezone" value={v.timezone} onChange={set} placeholder="UTC+3" />
            <TextInput label="Hours per week" name="hoursPerWeek" type="number" min={0} max={80} value={v.hoursPerWeek} onChange={set} />
          </div>
          {!isMentor && (
            <label className="flex items-center gap-3 text-sm text-slate-700">
              <input type="checkbox" name="lookingForJob" checked={v.lookingForJob} onChange={set} className="w-4 h-4 rounded border-slate-300" />
              I&apos;m open to job opportunities
            </label>
          )}
        </FormSection>
        <FormSection title="Links">
          <div className="grid sm:grid-cols-2 gap-4">
            <TextInput label="LinkedIn" name="linkedIn" type="url" value={v.linkedIn} onChange={set} placeholder="https://linkedin.com/in/…" />
            <TextInput label="GitHub" name="github" type="url" value={v.github} onChange={set} placeholder="https://github.com/…" />
          </div>
        </FormSection>
        <SubmitButton loading={loading}>Save profile</SubmitButton>
      </form>
    </Card>
  );
}
