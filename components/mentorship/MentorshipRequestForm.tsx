"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card } from "../PageShell";
import { ErrorBox, SubmitButton, TextArea, useApi } from "../forms/fields";

export function MentorshipRequestForm({ mentorId }: { mentorId: string }) {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [message, setMessage] = useState("");

  return (
    <Card className="p-6 sm:p-8">
      <form
        className="space-y-6"
        onSubmit={async (e) => {
          e.preventDefault();
          if (await call("/api/mentorship", "POST", { mentorId, message })) {
            router.push(`/mentors/${mentorId}`);
            router.refresh();
          }
        }}
      >
        <ErrorBox message={error} />
        <TextArea
          label="Introduce yourself"
          name="message"
          rows={6}
          maxLength={2000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Who you are, what you're working on, and what you'd like help with. Goals and timelines help the mentor say yes."
        />
        <div className="p-4 bg-blue-50 border border-blue-100 rounded-lg text-sm text-blue-900">
          <p className="font-medium mb-1">By requesting mentorship you agree to:</p>
          <ul className="list-disc ml-5 space-y-0.5">
            <li>Keep the relationship professional and respectful</li>
            <li>Come prepared to sessions and respect your mentor&apos;s time</li>
            <li>Share feedback so the program keeps improving</li>
          </ul>
        </div>
        <SubmitButton loading={loading} loadingText="Sending…">Send request</SubmitButton>
      </form>
    </Card>
  );
}
