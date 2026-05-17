import Link from "next/link";
import { ArrowRight, Users, Target, Award, Briefcase } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Navigation */}
      <nav className="border-b bg-softCream/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <img src="/logo.png" alt="Upepo Teams Logo" className="w-10 h-10 object-contain" />
              <span className="text-xl font-bold text-darkGray">Upepo Teams</span>
            </div>
            <div className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-darkGray font-medium">
                Home
              </Link>
              <Link href="/about" className="text-darkGray hover:text-energeticOrange transition">
                About
              </Link>
              <Link href="/teams" className="text-darkGray hover:text-energeticOrange transition">
                Teams
              </Link>
              <Link href="/projects" className="text-darkGray hover:text-energeticOrange transition">
                Projects
              </Link>
              <Link href="/mentors" className="text-darkGray hover:text-energeticOrange transition">
                Mentors
              </Link>
              <Link href="/portfolio" className="text-darkGray hover:text-energeticOrange transition">
                Portfolio
              </Link>
              <Link href="/dashboard" className="text-darkGray hover:text-energeticOrange transition">
                Dashboard
              </Link>
              <Link href="/auth/signin" className="text-darkGray hover:text-energeticOrange transition">
                Sign In
              </Link>
              <Link 
                href="/auth/signup" 
                className="bg-energeticOrange text-white px-6 py-2 rounded-lg hover:bg-trustworthyBlue transition"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-20 pb-32 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6">
              Build Real Products with
              <span className="bg-gradient-to-r from-upepo-blue to-upepo-teal bg-clip-text text-transparent">
                {" "}Your Team
              </span>
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed">
              Stop learning in isolation. Join a team of collaborators, ship real projects, and build a portfolio 
              that gets you hired. Mentors guide you. Your teammates push you. You grow together.
            </p>
            <div className="flex gap-4 justify-center">
              <Link 
                href="/teams"
                className="inline-flex items-center gap-2 bg-upepo-blue text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-upepo-blue/90 transition"
              >
                Find a Team
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link 
                href="/teams/create"
                className="inline-flex items-center gap-2 bg-white text-slate-900 px-8 py-4 rounded-lg text-lg font-semibold border-2 border-slate-200 hover:border-slate-300 transition"
              >
                Create a Team
              </Link>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            {[
              { label: "Active Teams", value: "200+" },
              { label: "Projects Completed", value: "500+" },
              { label: "Expert Mentors", value: "150+" },
              { label: "Job Placements", value: "70%" },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-bold text-upepo-blue mb-1">{stat.value}</div>
                <div className="text-sm text-slate-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* The Problem Section */}
      <section className="py-20 bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Alone You Learn. Together You Build.
            </h2>
            <p className="text-xl text-slate-300 mb-12">
              Learning is just the beginning. Real growth happens when you collaborate with a team, 
              tackle real projects, and ship something that matters. Your teammates and mentors will 
              support you every step of the way.
            </p>
            <div className="grid md:grid-cols-3 gap-6 text-left">
              {[
                { icon: "🎯", title: "Find Your Team", desc: "Connect with passionate collaborators who bring different skills and perspectives to build something great together." },
                { icon: "🚀", title: "Build Real Projects", desc: "Work on products that matter. Ship features. Deploy code. See your impact in the real world." },
                { icon: "✨", title: "Grow Together", desc: "Mentors guide your team. You learn from each other. You celebrate wins together. Stronger as one." },
              ].map((item) => (
                <div key={item.title} className="bg-white/10 backdrop-blur-sm rounded-lg p-6">
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <p className="text-slate-300 text-sm">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              How Team Collaboration Works
            </h2>
            <p className="text-xl text-slate-600">
              From forming your team to shipping your first real product
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-8">
            {[
              {
                week: "Week 1",
                title: "Assemble Your Crew",
                desc: "Form your team. Meet your teammates. Find your mentor. Define who does what.",
              },
              {
                week: "Week 2",
                title: "Plan Together",
                desc: "Align as a team. Design the architecture. Set up your workflow. Get your mentor's input.",
              },
              {
                week: "Weeks 3-8",
                title: "Ship Together",
                desc: "Sprints. Standups. Code reviews. Help each other solve problems. Ship features.",
              },
              {
                week: "Week 9",
                title: "Learn from Wins & Mistakes",
                desc: "Team retrospective. Document what you built. Get feedback from peers. Celebrate wins.",
              },
              {
                week: "Week 10",
                title: "Ship & Tell the Story",
                desc: "Public demo of what you built. Portfolio case study. Network with other teams.",
              },
            ].map((phase, idx) => (
              <div key={idx} className="relative">
                {idx < 4 && (
                  <div className="hidden lg:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-upepo-blue to-upepo-teal -z-10" />
                )}
                <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200 h-full">
                  <div className="w-12 h-12 bg-gradient-to-br from-upepo-blue to-upepo-teal rounded-lg flex items-center justify-center text-white font-bold mb-4">
                    {idx + 1}
                  </div>
                  <div className="text-sm text-upepo-blue font-semibold mb-2">{phase.week}</div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{phase.title}</h3>
                  <p className="text-slate-600 text-sm">{phase.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-slate-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Everything You Need to Collaborate & Ship
            </h2>
            <p className="text-xl text-slate-600">
              Team formation, real projects, expert guidance, and a portfolio that proves it all
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: <Users className="w-8 h-8" />,
                title: "Form & Join Teams",
                desc: "Build teams around shared projects. Real-time collaboration, team chat, shared workspaces. Find your crew and start working together immediately.",
              },
              {
                icon: <Target className="w-8 h-8" />,
                title: "Built-In Collaboration Tools",
                desc: "Project management, code reviews, pair programming setup, task tracking, and team roles. Everything you need to work as one unit.",
              },
              {
                icon: <Award className="w-8 h-8" />,
                title: "Mentor-Guided Teams",
                desc: "Your mentor guides YOUR TEAM's decisions, architecture, and strategy. They unblock problems. But the work and delivery is on you and your crew.",
              },
              {
                icon: <Briefcase className="w-8 h-8" />,
                title: "Ship Real Products & Own It",
                desc: "Deploy together. Own the outcome. Build a portfolio that proves you shipped with a team. That's what separates you from solo learners.",
              },
            ].map((feature) => (
              <div key={feature.title} className="bg-white rounded-xl p-8 shadow-sm border border-slate-200">
                <div className="w-16 h-16 bg-upepo-blue/10 rounded-lg flex items-center justify-center text-upepo-blue mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Choose Your Path
            </h2>
            <p className="text-xl text-slate-600">
              Start for free, upgrade when you're ready
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {/* Free Tier */}
            <div className="bg-white rounded-xl p-8 shadow-lg border-2 border-slate-200">
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Free</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold">$0</span>
                <span className="text-slate-600">/month</span>
              </div>
              <ul className="space-y-4 mb-8">
                {[
                  "Join 1 team per year (1 project)",
                  "Team size: up to 5 members",
                  "Basic collaboration tools",
                  "Access community projects",
                  "Basic portfolio showcase",
                  "Group mentorship sessions",
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span className="text-upepo-blue">✓</span>
                    <span className="text-slate-600">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link 
                href="/auth/signup"
                className="block w-full text-center bg-slate-100 text-slate-900 px-6 py-3 rounded-lg font-semibold hover:bg-slate-200 transition"
              >
                Get Started
              </Link>
            </div>

            {/* Pro Tier */}
            <div className="bg-gradient-to-br from-upepo-blue to-upepo-teal rounded-xl p-8 shadow-xl text-white relative">
              <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold">
                POPULAR
              </div>
              <h3 className="text-2xl font-bold mb-2">Pro</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold">$35</span>
                <span className="text-white/80">/month</span>
              </div>
              <ul className="space-y-4 mb-8">
                {[
                  "Join unlimited teams",
                  "Unlimited team size",
                  "Advanced collaboration tools",
                  "Real-time project management",
                  "Team chat & integrations",
                  "Priority mentor guidance",
                  "Enhanced portfolio features",
                  "All free features",
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span>✓</span>
                    <span className="text-white/90">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link 
                href="/auth/signup?tier=pro"
                className="block w-full text-center bg-white text-upepo-blue px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition"
              >
                Upgrade to Pro
              </Link>
            </div>

            {/* Elite Tier */}
            <div className="bg-gradient-to-br from-energeticOrange to-accentPurple rounded-xl p-8 shadow-xl text-white relative">
              <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-sm font-semibold">
                ELITE
              </div>
              <h3 className="text-2xl font-bold mb-2">Elite</h3>
              <div className="mb-6">
                <span className="text-4xl font-bold">$50</span>
                <span className="text-white/80">/month</span>
              </div>
              <ul className="space-y-4 mb-8">
                {[
                  "Everything in Pro",
                  "Unlimited teams & team size",
                  "Premium collaboration features",
                  "1-on-1 team mentorship",
                  "Advanced project management",
                  "Private team workspaces",
                  "Personalized career coaching",
                  "Resume & interview coaching",
                  "Job board access",
                  "Exclusive networking events",
                  "Early access to features",
                  "Elite team badge",
                ].map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span>✓</span>
                    <span className="text-white/90">{feature}</span>
                  </li>
                ))}
              </ul>
              <Link 
                href="/auth/signup?tier=elite"
                className="block w-full text-center bg-white text-energeticOrange px-6 py-3 rounded-lg font-semibold hover:bg-white/90 transition"
              >
                Go Elite
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-slate-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Success Stories from Our Community
            </h2>
            <p className="text-xl text-slate-600">
              Real people, real results, real careers transformed
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah Chen",
                role: "Software Engineer at Google",
                image: "📱",
                quote: "Upepo Teams helped me go from bootcamp graduate to Google engineer. The real-world projects were exactly what I needed to stand out. My team and mentor believed in me when I doubted myself.",
              },
              {
                name: "Marcus Johnson",
                role: "Startup Co-founder",
                image: "🚀",
                quote: "I built my first product idea into reality through Upepo. The team collaboration and mentor guidance turned my side project into a revenue-generating startup. Now we're raising our Series A.",
              },
              {
                name: "Priya Patel",
                role: "Product Manager at Stripe",
                image: "💼",
                quote: "The portfolio I built through Upepo Teams was my ticket to tech. Three projects. Three different industries. One comprehensive portfolio that opened doors everywhere I applied.",
              },
            ].map((testimonial) => (
              <div key={testimonial.name} className="bg-white rounded-xl p-8 shadow-sm border border-slate-200">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-upepo-blue to-upepo-teal rounded-full flex items-center justify-center text-2xl">
                    {testimonial.image}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{testimonial.name}</h4>
                    <p className="text-sm text-slate-600">{testimonial.role}</p>
                  </div>
                </div>
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <span key={i} className="text-energeticOrange">★</span>
                  ))}
                </div>
                <p className="text-slate-600 italic">"{testimonial.quote}"</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-xl text-slate-600">
              Have questions? We've got answers
            </p>
          </div>

          <div className="space-y-6">
            {[
              {
                question: "Do I need experience to join?",
                answer: "No experience required! We have projects at all levels: beginner, intermediate, and advanced. You'll learn by doing, and our mentors will guide you every step of the way.",
              },
              {
                question: "How much time does this take?",
                answer: "Most projects run for 8-10 weeks. We recommend committing 10-15 hours per week, though you can adjust based on your schedule. Async-friendly teams are available for different timezones.",
              },
              {
                question: "Can I see example portfolios?",
                answer: "Absolutely! Check out our portfolio showcase to see real projects built by our community members. You'll get ideas for your own portfolio.",
              },
              {
                question: "How do mentors work?",
                answer: "Mentors are experienced professionals who guide your team throughout the project. They review code, help with architecture decisions, and share career insights. Group mentorship is included free, 1-on-1 sessions are for Pro and Elite members.",
              },
              {
                question: "What happens after my project ends?",
                answer: "Your work doesn't end at the finish line. You'll showcase your project to the community, add it to your portfolio, and stay connected with your teammates. Many continue collaborating after the official project ends.",
              },
              {
                question: "Is there a job placement guarantee?",
                answer: "We don't guarantee jobs, but 70% of our Elite members get offers within 6 months. We provide resume coaching, interview prep, and access to our job board. The real value comes from building a strong portfolio and professional network.",
              },
            ].map((faq, idx) => (
              <details key={idx} className="group cursor-pointer">
                <summary className="flex items-center justify-between p-6 bg-slate-50 rounded-lg hover:bg-slate-100 transition">
                  <h3 className="font-semibold text-slate-900 text-lg">{faq.question}</h3>
                  <span className="text-2xl text-upepo-blue group-open:rotate-45 transition">+</span>
                </summary>
                <p className="p-6 text-slate-600 bg-white border-t border-slate-200 rounded-b-lg">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-upepo-blue to-upepo-teal">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Build Something Real with Your Team?
          </h2>
          <p className="text-xl text-white/90 mb-8">
            Form your crew, tackle a real project, ship features, and build a portfolio that proves you can collaborate and deliver
          </p>
          <Link 
            href="/auth/signup"
            className="inline-flex items-center gap-2 bg-white text-upepo-blue px-8 py-4 rounded-lg text-lg font-semibold hover:bg-white/90 transition"
          >
            Create or Join a Team
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

    </div>
  );
}
