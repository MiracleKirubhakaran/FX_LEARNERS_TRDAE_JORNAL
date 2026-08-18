import { Link } from 'react-router-dom'
import DashboardPreview from './DashboardPreview.jsx'
import { ArrowRight, Check } from './icons.jsx'

const trust = ['No credit card', 'CSV / Excel / XML export', 'MT5-ready']

export default function Hero() {
  return (
    <section id="top" className="relative overflow-hidden">
      {/* ambient gradient */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-[-10%] h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
      </div>

      <div className="container-app grid items-center gap-12 py-20 lg:grid-cols-2 lg:py-28">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-profit" />
            Your trading edge, quantified
          </span>

          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            Journal every trade.
            <br />
            <span className="bg-gradient-to-r from-primary to-profit bg-clip-text text-transparent">
              Master your edge.
            </span>
          </h1>

          <p className="mt-5 max-w-xl text-lg text-muted">
            FX Learners is a modern trading journal for serious traders. Log trades across
            multiple accounts, track performance with real analytics, and export everything —
            all in one clean, fast workspace.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/register" className="btn-primary">
              Start journaling <ArrowRight width={18} height={18} />
            </Link>
            <Link to="/login" className="btn-ghost">
              Log in
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2">
            {trust.map((t) => (
              <li key={t} className="flex items-center gap-2 text-sm text-muted">
                <Check width={16} height={16} className="text-profit" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="animate-fade-up [animation-delay:120ms]">
          <DashboardPreview />
        </div>
      </div>
    </section>
  )
}
