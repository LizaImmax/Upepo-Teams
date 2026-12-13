import { LegalPage, Section, CONTACT_EMAIL } from "@/components/legal/LegalPage";

export const metadata = { title: "Code of Conduct · Upepo Teams", description: "How we work together on Upepo Teams." };

export default function Page() {
  return (
    <LegalPage title="Code of Conduct">
      <Section title="What we expect">
        <ul>
          <li>Be respectful and kind, especially when giving feedback.</li>
          <li>Show up: do what you told your team you&apos;d do, or tell them early if you can&apos;t.</li>
          <li>Give credit honestly. Only claim work you did.</li>
          <li>Respect people&apos;s time zones, privacy and boundaries.</li>
        </ul>
      </Section>
      <Section title="Not allowed">
        <ul>
          <li>Harassment, discrimination, threats or sexual advances.</li>
          <li>Spam, scams, fake job offers or asking members for money.</li>
          <li>Sharing someone&apos;s personal information without permission.</li>
          <li>Copying other people&apos;s work and presenting it as your own.</li>
        </ul>
      </Section>
      <Section title="Reporting">
        <p>
          Use the <strong>Report</strong> link on a profile, team, brief or session, or email{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Reports are private. An admin reviews every report and may
          warn, hide content, or suspend an account.
        </p>
      </Section>
    </LegalPage>
  );
}
