import Link from "next/link";
import { LegalPage, Section, CONTACT_EMAIL } from "@/components/legal/LegalPage";

export const metadata = { title: "Privacy Policy · Upepo Teams", description: "What Upepo Teams collects, why, who we share it with and your rights." };

// DRAFT: needs review by a lawyer familiar with Kenya's Data Protection Act, 2019,
// and the registered company name filled in, before launch.
export default function Page() {
  const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  return (
    <LegalPage title="Privacy Policy">
      <Section title="Who we are">
        <p>
          Upepo Teams is part of the Upepo ecosystem. We run this site and decide how your personal data is used, which makes us
          the data controller under Kenya&apos;s Data Protection Act, 2019. Contact us about privacy at {mail}.
        </p>
      </Section>

      <Section title="What we collect">
        <ul>
          <li><strong>Account details:</strong> your name, email address and password (stored only as a one-way hash). If you sign in with GitHub or Google, we receive your name, email and profile picture from them.</li>
          <li><strong>Profile:</strong> anything you add, such as headline, bio, location, skills, interests, time zone, availability, links and your public handle.</li>
          <li><strong>Phone number:</strong> only if you add one for WhatsApp messages.</li>
          <li><strong>Team activity:</strong> teams you create or join, applications, weekly check-ins, reflections, feedback, endorsements, portfolio projects and demo day entries.</li>
          <li><strong>Mentoring:</strong> mentorship requests, session bookings, agendas and notes.</li>
          <li><strong>Technical data:</strong> your IP address and browser details, used for security such as limiting sign-in attempts. We don&apos;t use advertising cookies or trackers.</li>
        </ul>
      </Section>

      <Section title="Why we use it">
        <ul>
          <li>To run your account and the service you signed up for (our contract with you).</li>
          <li>To match people to teams and mentors, show team health to mentors and send reminders (our legitimate interest in making teams work).</li>
          <li>To send WhatsApp messages and create AI summaries, only when you or your team switch these on (your consent, which you can withdraw at any time).</li>
          <li>To keep the service secure and prevent abuse (legitimate interest), and to meet legal obligations.</li>
        </ul>
      </Section>

      <Section id="public" title="What is public">
        <p>
          Your profile page at <code>/u/your-handle</code> is public only once you choose a handle. It shows your name, headline,
          bio, skills, finished projects and the endorsements on them. Team names, descriptions and briefs are visible to anyone
          browsing the site. Everything else, including your email, phone number, check-ins and session notes, is visible only to
          you and the people who need it (your teammates, your team&apos;s mentor, or the mentor you book).
        </p>
      </Section>

      <Section id="processors" title="Who we share it with">
        <p>We don&apos;t sell personal data. We use these service providers, who process data only on our instructions:</p>
        <ul>
          <li><strong>Supabase</strong>: database hosting.</li>
          <li><strong>Vercel or Cloudflare</strong>: website hosting and security.</li>
          <li><strong>Our email provider</strong>: account and notification emails.</li>
          <li><strong>Meta (WhatsApp)</strong>: WhatsApp messages, if you add your number and opt in.</li>
          <li><strong>Anthropic</strong>: AI summaries of a team&apos;s check-ins for its mentor, only for teams whose lead has switched this on. We send first names and check-in answers, not email addresses or phone numbers. Anthropic does not use this data to train its models.</li>
          <li><strong>GitHub and Google</strong>: only if you choose to sign in with them.</li>
        </ul>
        <p>Some of these providers store data outside Kenya. Where they do, we rely on the safeguards the Data Protection Act requires.</p>
      </Section>

      <Section title="How long we keep it">
        <p>
          We keep your data while your account is open. When you delete your account we delete your profile and personal data
          within 30 days. Some records stay so teammates&apos; verified histories still make sense, with your name removed.
          Security logs are kept for up to 90 days.
        </p>
      </Section>

      <Section id="rights" title="Your rights">
        <p>Under the Data Protection Act you can:</p>
        <ul>
          <li>see the data we hold about you, and download a copy from <Link href="/settings">Settings</Link>;</li>
          <li>correct it, from your profile;</li>
          <li>delete your account from <Link href="/settings">Settings</Link>;</li>
          <li>object to or restrict how we use it, and withdraw consent for WhatsApp or AI summaries at any time.</li>
        </ul>
        <p>
          Email {mail} for anything else. If you aren&apos;t happy with our answer, you can complain to the Office of the Data
          Protection Commissioner (odpc.go.ke).
        </p>
      </Section>

      <Section title="Children">
        <p>Upepo Teams is for people aged 18 and over. We don&apos;t knowingly collect data from children.</p>
      </Section>

      <Section title="Changes">
        <p>If we make important changes we&apos;ll tell you by email or on the site before they take effect.</p>
      </Section>
    </LegalPage>
  );
}
