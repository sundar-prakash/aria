import type { Metadata } from 'next'
import Link from 'next/link'
import { ROUTES } from '@/constants/routes'

export const metadata: Metadata = {
  title: 'ARIA — AI Interview Coach | Practice Interviews with AI',
  description:
    'ARIA is your AI-powered interview coach. Upload your resume, practice with realistic AI interviews, get scored feedback, and land your dream job.',
  keywords: ['AI interview practice', 'resume ATS checker', 'mock interview', 'interview coach AI'],
  openGraph: {
    title: 'ARIA — Practice Job Interviews with AI',
    description: 'AI-powered interview coaching, ATS resume analysis, and honest feedback.',
    type: 'website',
  },
  robots: { index: true, follow: true },
}

export const revalidate = 3600

const FEATURES = [
  {
    icon: '📄',
    title: 'ATS Resume Analysis',
    description: 'Upload your PDF resume and get instant ATS compatibility scores, keyword analysis, and actionable improvement suggestions.',
  },
  {
    icon: '🎙️',
    title: 'Voice-Only Interviews',
    description: 'ARIA asks questions aloud and listens to your spoken answers — exactly like a real interview, no typing.',
  },
  {
    icon: '🛡️',
    title: 'Anti-Cheat Monitoring',
    description: 'Fullscreen enforcement, tab-switch detection, and face monitoring make your practice sessions genuine.',
  },
  {
    icon: '📹',
    title: 'Session Recording',
    description: 'Every interview is recorded (screen + webcam). Review your performance, posture, and delivery.',
  },
  {
    icon: '🤖',
    title: 'Honest AI Feedback',
    description: "ARIA doesn't inflate scores. You get an honest, detailed report with specific things to improve.",
  },
  {
    icon: '🔑',
    title: 'Bring Your Own Key',
    description: 'Use your own Gemini API key — you control costs, usage, and privacy. No subscription required.',
  },
] as const

const HOW_IT_WORKS = [
  { step: 1, title: 'Upload Your Resume', desc: 'ARIA parses and scores your resume for ATS compatibility instantly.' },
  { step: 2, title: 'Set Up Your Profile', desc: 'Tell ARIA your target role, experience level, and career status.' },
  { step: 3, title: 'Practice Interviews', desc: 'Choose your interview type, difficulty, and answer ARIA\'s questions by speaking.' },
  { step: 4, title: 'Review & Improve', desc: 'Get detailed scores, watch your recording, and track progress over time.' },
] as const

const FAQS = [
  {
    q: 'What is BYOK (Bring Your Own Key)?',
    a: 'ARIA uses your personal Google Gemini API key to generate questions and analyze your answers. You get free/paid access based on your Gemini quota, and we never charge subscription fees for AI usage.',
  },
  {
    q: 'Is my resume data safe?',
    a: 'Your resume is stored in a private Supabase bucket — not publicly accessible. Your Gemini API key is encrypted with AES-256-GCM before storage. We never share your data.',
  },
  {
    q: 'How many interviews can I do?',
    a: "As many as your Gemini API quota allows. Gemini's free tier offers generous limits for casual practice.",
  },
  {
    q: 'Does it work for any job role?',
    a: 'Yes — ARIA generates questions tailored to your specific role, experience level, and interview type (technical, behavioral, system design, etc.).',
  },
] as const

/**
 * Landing page — fully SSR with ISR revalidation every hour.
 */
export default function LandingPage(): React.JSX.Element {
  return (
    <>
      {/* JSON-LD structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebApplication',
            name: 'ARIA',
            description: 'AI-powered interview coaching platform',
            applicationCategory: 'BusinessApplication',
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
          }),
        }}
      />

      <div className="min-h-screen bg-background">
        {/* Navbar */}
        <header className="sticky top-0 z-50 border-b border-white/5 backdrop-blur-xl bg-background/80">
          <nav
            className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between"
            aria-label="Primary navigation"
          >
            <Link href={ROUTES.HOME} aria-label="ARIA home">
              <span className="text-2xl font-bold gradient-text">ARIA</span>
            </Link>
            <div className="flex items-center gap-3">
              <Link
                href={ROUTES.LOGIN}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors px-4 py-2"
              >
                Sign in
              </Link>
              <Link
                href={ROUTES.SIGNUP}
                className="text-sm font-semibold text-white px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all shadow-lg shadow-purple-500/20"
              >
                Get started free
              </Link>
            </div>
          </nav>
        </header>

        <main>
          {/* Hero */}
          <section
            className="relative overflow-hidden pt-24 pb-32 px-4 text-center"
            aria-labelledby="hero-heading"
          >
            {/* Glow */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'radial-gradient(ellipse 80% 60% at 50% -5%, hsl(262 80% 20% / 0.6), transparent 70%)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute top-1/3 left-1/4 w-64 h-64 rounded-full opacity-10 blur-3xl animate-pulse-slow"
              style={{ background: 'hsl(186 85% 48%)' }}
            />
            <div
              aria-hidden="true"
              className="absolute top-1/4 right-1/4 w-64 h-64 rounded-full opacity-10 blur-3xl animate-pulse-slow"
              style={{ background: 'hsl(320 70% 58%)', animationDelay: '1.5s' }}
            />

            <div className="relative z-10 max-w-4xl mx-auto">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/30 bg-primary/10 text-primary text-sm font-medium mb-8">
                <span aria-hidden="true">✨</span>
                AI-powered · Voice-first · Honest feedback
              </div>
              <h1
                id="hero-heading"
                className="text-5xl sm:text-6xl lg:text-7xl font-bold text-foreground leading-tight mb-6"
              >
                Practice Job Interviews
                <br />
                <span className="gradient-text">with AI.</span>{' '}
                <span className="text-foreground">Get Hired Faster.</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
                ARIA analyzes your resume, runs realistic{' '}
                <strong className="text-foreground">voice interviews</strong>, and gives you honest feedback
                — all powered by your own Gemini API key.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
                <Link
                  href={ROUTES.SIGNUP}
                  className="px-8 py-4 rounded-xl font-bold text-base text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all shadow-2xl shadow-purple-500/30 animate-glow"
                >
                  Start practicing free →
                </Link>
                <Link
                  href="#how-it-works"
                  className="px-8 py-4 rounded-xl font-medium text-base text-foreground border border-white/10 hover:bg-white/5 transition-all"
                >
                  See how it works
                </Link>
              </div>

              {/* Social proof */}
              <p className="mt-8 text-sm text-muted-foreground">
                No subscription required · Bring your own Gemini key · Free to start
              </p>
            </div>
          </section>

          {/* How It Works */}
          <section
            id="how-it-works"
            className="py-24 px-4"
            aria-labelledby="how-it-works-heading"
          >
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2
                  id="how-it-works-heading"
                  className="text-3xl sm:text-4xl font-bold text-foreground mb-4"
                >
                  How ARIA works
                </h2>
                <p className="text-muted-foreground max-w-xl mx-auto">
                  From resume upload to interview report in minutes.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {HOW_IT_WORKS.map((item) => (
                  <div key={item.step} className="glass-card p-6 relative">
                    <div
                      className="w-10 h-10 rounded-xl bg-primary/20 text-primary font-bold text-sm flex items-center justify-center mb-4"
                      aria-hidden="true"
                    >
                      {item.step}
                    </div>
                    <h3 className="text-base font-semibold text-foreground mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Features */}
          <section
            className="py-24 px-4 bg-white/[0.02] border-y border-white/5"
            aria-labelledby="features-heading"
          >
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-16">
                <h2
                  id="features-heading"
                  className="text-3xl sm:text-4xl font-bold text-foreground mb-4"
                >
                  Everything you need to ace interviews
                </h2>
                <p className="text-muted-foreground max-w-xl mx-auto">
                  Purpose-built for serious job seekers who want real, structured practice.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {FEATURES.map((feat) => (
                  <div
                    key={feat.title}
                    className="glass-card p-6 hover:bg-white/[0.06] transition-all group"
                  >
                    <div className="text-3xl mb-4" aria-hidden="true">{feat.icon}</div>
                    <h3 className="text-base font-semibold text-foreground mb-2 group-hover:text-primary transition-colors">
                      {feat.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{feat.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* FAQ */}
          <section className="py-24 px-4" aria-labelledby="faq-heading">
            <div className="max-w-3xl mx-auto">
              <div className="text-center mb-16">
                <h2 id="faq-heading" className="text-3xl font-bold text-foreground mb-4">
                  Frequently asked questions
                </h2>
              </div>
              <dl className="space-y-4">
                {FAQS.map((faq) => (
                  <div key={faq.q} className="glass-card p-6">
                    <dt className="text-base font-semibold text-foreground mb-2">{faq.q}</dt>
                    <dd className="text-sm text-muted-foreground leading-relaxed">{faq.a}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {/* CTA */}
          <section className="py-24 px-4" aria-labelledby="cta-heading">
            <div className="max-w-3xl mx-auto text-center glass-card p-12 bg-gradient-to-br from-purple-500/10 to-cyan-500/10 border border-purple-500/20">
              <h2 id="cta-heading" className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
                Ready to level up your interview skills?
              </h2>
              <p className="text-muted-foreground mb-8">
                Join thousands of candidates practicing smarter with ARIA.
              </p>
              <Link
                href={ROUTES.SIGNUP}
                className="inline-flex items-center gap-2 px-8 py-4 rounded-xl font-bold text-base text-white bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 transition-all shadow-2xl shadow-purple-500/30"
              >
                Get started free →
              </Link>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/5 py-8 px-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <span className="text-lg font-bold gradient-text">ARIA</span>
            <nav aria-label="Footer navigation" className="flex items-center gap-6 text-sm text-muted-foreground">
              <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
              <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
              <Link href="mailto:support@aria.ai" className="hover:text-foreground transition-colors">Contact</Link>
            </nav>
            <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} ARIA. All rights reserved.</p>
          </div>
        </footer>
      </div>
    </>
  )
}
