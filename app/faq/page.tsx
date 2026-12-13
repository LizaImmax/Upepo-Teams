
export const metadata = { title: "FAQ · Upepo Teams" };
export default function FAQPage() {
  return (
    <div className="min-h-screen bg-white py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-5xl font-bold text-slate-900 mb-8 text-center">Frequently Asked Questions</h1>
        <div className="space-y-8">
          <div>
            <h2 className="text-xl font-semibold text-upepo-blue mb-2">What is Upepo Teams?</h2>
            <p className="text-slate-700">Upepo Teams is a platform for collaborative, real-world project experience. Join teams, work on projects, build your portfolio, and get mentorship to launch your career or start your own venture.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-upepo-blue mb-2">Who can join?</h2>
            <p className="text-slate-700">Anyone looking to gain practical experience, grow their network, or build something meaningful. Whether you're a student, career changer, or aspiring founder, you're welcome here.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-upepo-blue mb-2">How much does it cost?</h2>
            <p className="text-slate-700">Joining teams, check-ins, group mentorship and your verified profile are free. Paid plans with 1-on-1 coaching are planned; we'll publish prices and terms before they go on sale.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-upepo-blue mb-2">How do I get started?</h2>
            <p className="text-slate-700">Sign up, fill in your skills, then browse teams or projects and join or create your own. The <a href="/docs/getting-started" className="text-upepo-blue underline">getting started guide</a> walks you through it.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-upepo-blue mb-2">Is there a job guarantee?</h2>
            <p className="text-slate-700">No. We help you build real experience and a mentor-verified portfolio that employers can check, but we don&apos;t promise jobs.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-upepo-blue mb-2">Who owns what my team builds?</h2>
            <p className="text-slate-700">You and your teammates do. See <a href="/terms#ownership" className="text-upepo-blue underline">Terms</a> for the details.</p>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-upepo-blue mb-2">I have another question</h2>
            <p className="text-slate-700">Try the <a href="/docs" className="text-upepo-blue underline">help centre</a> or <a href="/support" className="text-upepo-blue underline">contact support</a>.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
