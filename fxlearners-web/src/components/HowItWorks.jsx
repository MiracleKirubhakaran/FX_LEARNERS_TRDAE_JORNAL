const steps = [
  {
    n: '01',
    title: 'Add your accounts',
    desc: 'Set up personal or prop-firm accounts, each tracked independently.',
  },
  {
    n: '02',
    title: 'Log your trades',
    desc: 'Enter trades manually or import a CSV. P&L is calculated for you.',
  },
  {
    n: '03',
    title: 'Analyze & export',
    desc: 'Review your dashboard, find your edge, and export to CSV, Excel or XML.',
  },
]

export default function HowItWorks() {
  return (
    <section id="how" className="border-t border-border/60 py-20 lg:py-28">
      <div className="container-app">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            How it works
          </p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Up and running in three steps
          </h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map((s) => (
            <div key={s.n} className="relative rounded-2xl border border-border bg-surface p-6">
              <span className="text-4xl font-extrabold text-primary/30">{s.n}</span>
              <h3 className="mt-3 text-lg font-semibold text-ink">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
