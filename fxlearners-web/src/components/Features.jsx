import { Journal, Layers, Chart, Upload, FileExport, Plug } from './icons.jsx'

const features = [
  {
    icon: Journal,
    title: 'Trade Journal',
    desc: 'Create, edit, search and review every trade with entry, exit, stops, strategy and notes.',
  },
  {
    icon: Layers,
    title: 'Multi-Account',
    desc: 'Track personal and prop-firm accounts side by side, each with its own performance view.',
  },
  {
    icon: Chart,
    title: 'Analytics Dashboard',
    desc: 'Win rate, net P&L, best/worst trades and monthly performance — computed automatically.',
  },
  {
    icon: Upload,
    title: 'CSV Import',
    desc: 'Bring your history in from a spreadsheet or broker export in seconds, safely validated.',
  },
  {
    icon: FileExport,
    title: 'Export Anywhere',
    desc: 'One-click export to CSV, Excel (.xlsx) and XML for taxes, backups or deeper analysis.',
  },
  {
    icon: Plug,
    title: 'MT5-Ready',
    desc: 'Built for a future MetaTrader 5 sync so your fills flow in without manual entry.',
  },
]

function FeatureCard({ icon: Icon, title, desc }) {
  return (
    <div className="group rounded-2xl border border-border bg-surface p-6 transition hover:-translate-y-1 hover:border-primary/50 hover:shadow-card">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary transition group-hover:bg-primary group-hover:text-white">
        <Icon width={22} height={22} />
      </div>
      <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{desc}</p>
    </div>
  )
}

export default function Features() {
  return (
    <section id="features" className="border-t border-border/60 py-20 lg:py-28">
      <div className="container-app">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            Everything you need
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            A journal built for how traders actually work
          </h2>
          <p className="mt-4 text-muted">
            No clutter, no distractions — just the tools that turn scattered trades into a
            repeatable process.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <FeatureCard key={f.title} {...f} />
          ))}
        </div>
      </div>
    </section>
  )
}
