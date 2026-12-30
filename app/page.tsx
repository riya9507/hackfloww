import Link from 'next/link'
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  HeartHandshake,
  Rocket,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Users,
  Zap,
} from 'lucide-react'
import { FeaturedEvents } from '@/components/FeaturedEvents'

const steps = [
  {
    number: '01',
    title: 'Discover',
    description: 'Browse curated hackathons and filter by mode, theme or registration status.',
    icon: Sparkles,
  },
  {
    number: '02',
    title: 'Register',
    description: 'Save your spot with a two-minute form. Duplicate registrations are blocked automatically.',
    icon: CalendarCheck,
  },
  {
    number: '03',
    title: 'Build your team',
    description: 'Create a squad, share your private invite code and manage members from one dashboard.',
    icon: Users,
  },
]

const features = [
  {
    title: 'A dashboard that stays out of your way',
    description:
      'See every registration, team and deadline at a glance. No spreadsheets, no lost confirmation emails.',
    icon: Rocket,
  },
  {
    title: 'Team controls that make sense',
    description:
      'Leaders can edit details, remove members, rotate invite codes and transfer leadership. Members can leave anytime.',
    icon: HeartHandshake,
  },
  {
    title: 'Security built in from day one',
    description:
      'Supabase Auth sessions, protected routes, row-level security and server-side authorization on every team action.',
    icon: ShieldCheck,
  },
]

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="hero-badge">
              <Sparkles size={14} /> The hackathon operating system
            </span>
            <h1>
              Find your next hackathon. <span>Build your dream team.</span>
            </h1>
            <p className="hero-lead">
              HackFlow brings discovery, registration and team management into one calm, beautiful
              workspace — so you spend less time on forms and more time building.
            </p>
            <div className="hero-actions">
              <Link href="/events" className="btn btn-primary btn-lg">
                Explore hackathons <ArrowRight size={18} />
              </Link>
              <Link href="/signup" className="btn btn-secondary btn-lg">
                Create free account
              </Link>
            </div>
            <div className="hero-proof">
              <span>
                <CheckCircle2 size={15} /> Free to join
              </span>
              <span>
                <CheckCircle2 size={15} /> No credit card
              </span>
              <span>
                <CheckCircle2 size={15} /> Secure participant accounts
              </span>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-card hero-card-main">
              <div className="hero-card-head">
                <span className="badge badge-primary">AI &amp; Agents</span>
                <span className="badge badge-success">Open</span>
              </div>
              <h3>AI Agents Sprint</h3>
              <p>Build autonomous agents that actually ship.</p>
              <div className="hero-card-meta">
                <span>
                  <CalendarCheck size={14} /> 48-hour sprint
                </span>
                <span>
                  <Users size={14} /> 2–4 members
                </span>
              </div>
              <div className="hero-card-progress">
                <span style={{ width: '64%' }} />
              </div>
              <div className="hero-card-foot">
                <span>192 registered</span>
                <span>108 spots left</span>
              </div>
            </div>

            <div className="hero-card hero-card-float hero-card-team">
              <span className="avatar avatar-sm">AS</span>
              <div>
                <strong>Night Owls</strong>
                <span>3/4 members · Team</span>
              </div>
              <CheckCircle2 size={18} />
            </div>

            <div className="hero-card hero-card-float hero-card-confirm">
              <span className="success-icon small">
                <CheckCircle2 size={18} />
              </span>
              <div>
                <strong>Registration confirmed</strong>
                <span>You’re in. See you at kickoff.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="stats-strip">
        <div className="container stats-strip-inner">
          <div>
            <strong>6+</strong>
            <span>curated hackathons</span>
          </div>
          <div>
            <strong>2–5</strong>
            <span>members per team</span>
          </div>
          <div>
            <strong>1</strong>
            <span>workspace for everything</span>
          </div>
          <div>
            <strong>100%</strong>
            <span>free for participants</span>
          </div>
        </div>
      </section>

      <FeaturedEvents />

      <section className="section section-soft" id="how-it-works">
        <div className="container">
          <div className="section-head centered">
            <div>
              <span className="eyebrow">How it works</span>
              <h2>From “interested” to “we shipped it” in three steps</h2>
              <p>No complicated onboarding. Just pick an event, register and start building your team.</p>
            </div>
          </div>
          <div className="steps-grid">
            {steps.map((step) => {
              const Icon = step.icon
              return (
                <article className="step-card" key={step.number}>
                  <div className="step-top">
                    <span className="step-number">{step.number}</span>
                    <span className="feature-icon">
                      <Icon size={20} />
                    </span>
                  </div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Built for participants</span>
              <h2>Everything you need between registration and demo day</h2>
            </div>
            <Link href="/signup" className="btn btn-secondary btn-sm">
              <UserPlus size={15} /> Get started free
            </Link>
          </div>
          <div className="features-grid">
            {features.map((feature) => {
              const Icon = feature.icon
              return (
                <article className="feature-card" key={feature.title}>
                  <span className="feature-icon">
                    <Icon size={21} />
                  </span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              )
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="cta-band">
            <div>
              <span className="eyebrow light">Your next build starts here</span>
              <h2>Ready to find your team?</h2>
              <p>Create a free account, register for a hackathon and start building in minutes.</p>
            </div>
            <div className="cta-actions">
              <Link href="/signup" className="btn btn-light btn-lg">
                <Zap size={18} /> Create free account
              </Link>
              <Link href="/events" className="btn btn-outline-light btn-lg">
                Browse events <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}