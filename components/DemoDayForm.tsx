"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ErrorBox, SubmitButton, TextArea, TextInput, useApi } from "./forms/fields";

export function DemoDayForm() {
  const router = useRouter();
  const { call, loading, error } = useApi();
  const [v, setV] = useState({ title: "", startsAt: "", streamUrl: "", description: "" });
  const set = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setV({ ...v, [e.target.name]: e.target.value });
  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        // datetime-local is in the admin's own timezone; send it as an absolute time.
        if (await call("/api/demo-days", "POST", { ...v, startsAt: new Date(v.startsAt).toISOString() })) {
          setV({ title: "", startsAt: "", streamUrl: "", description: "" });
          router.refresh();
        }
      }}
    >
      <ErrorBox message={error} />
      <div className="grid sm:grid-cols-2 gap-4">
        <TextInput label="Title" name="title" required minLength={3} value={v.title} onChange={set} placeholder="Demo day · Cohort 1" />
        <TextInput label="Starts at (your local time)" name="startsAt" type="datetime-local" required value={v.startsAt} onChange={set} />
      </div>
      <TextInput label="Livestream link" name="streamUrl" type="url" value={v.streamUrl} onChange={set} placeholder="YouTube, Google Meet or X Spaces link" />
      <TextArea label="Description" name="description" rows={3} value={v.description} onChange={set} />
      <SubmitButton loading={loading}>Schedule demo day</SubmitButton>
    </form>
  );
}
