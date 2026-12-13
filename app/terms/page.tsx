import Link from "next/link";
import { LegalPage, Section, CONTACT_EMAIL } from "@/components/legal/LegalPage";

export const metadata = { title: "Terms of Service · Upepo Teams", description: "The rules for using Upepo Teams." };

// DRAFT: needs legal review, the registered company name, and the paid plan terms
// (pricing, billing, cancellation, refunds) once payments go live.
export default function Page() {
  const mail = <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;
  return (
    <LegalPage title="Terms of Service">
      <Section title="Agreeing to these terms">
        <p>
          By creating an account or using Upepo Teams you agree to these terms, our <Link href="/privacy">Privacy Policy</Link> and
          our <Link href="/conduct">Code of Conduct</Link>. You must be 18 or over.
        </p>
      </Section>

      <Section title="Your account">
        <ul>
          <li>Give accurate information and keep your password safe. You&apos;re responsible for what happens under your account.</li>
          <li>One person, one account. Don&apos;t pretend to be someone else.</li>
          <li>You can delete your account at any time from <Link href="/settings">Settings</Link>.</li>
        </ul>
      </Section>

      <Section id="ownership" title="Who owns what your team builds">
        <p>
          You and your teammates own what you create together. Unless your team agrees otherwise in writing, each member may show
          the project in their own portfolio. You give Upepo a free, non-exclusive licence to show your team&apos;s name, project
          description and screenshots on Upepo sites and social media. You can ask us to stop at any time.
        </p>
        <p>
          For briefs posted by an organisation, the organisation&apos;s brief says what rights, if any, it asks for. Read it before
          your team signs up.
        </p>
      </Section>

      <Section title="Mentors">
        <p>
          Mentors give guidance in good faith. Their advice isn&apos;t professional, legal or financial advice. Mentor sign-offs
          describe what the mentor saw; Upepo doesn&apos;t guarantee them.
        </p>
      </Section>

      <Section title="No job guarantee">
        <p>Upepo Teams helps you build experience and a portfolio. We don&apos;t promise jobs, income or investment.</p>
      </Section>

      <Section title="Paid plans">
        <p>
          Paid plans aren&apos;t on sale yet. Before they are, we&apos;ll publish the price, what&apos;s included, how billing works, and
          how to cancel and get a refund.
        </p>
      </Section>

      <Section title="Content you post">
        <p>
          You&apos;re responsible for what you post. Don&apos;t post anything illegal, anything you don&apos;t have the right to share,
          or anything that breaks the <Link href="/conduct">Code of Conduct</Link>. We may remove content and suspend accounts that
          break these terms.
        </p>
      </Section>

      <Section title="Our liability">
        <p>
          We provide the service as it is and work hard to keep it running, but we can&apos;t promise it will always be available
          or error-free. As far as the law allows, we aren&apos;t liable for indirect losses, and our total liability is limited to
          what you paid us in the past 12 months. Nothing here limits rights you have under Kenyan consumer law.
        </p>
      </Section>

      <Section title="Changes and contact">
        <p>
          We&apos;ll tell you before important changes take effect. These terms are governed by the laws of Kenya. Questions: {mail}.
        </p>
      </Section>
    </LegalPage>
  );
}
