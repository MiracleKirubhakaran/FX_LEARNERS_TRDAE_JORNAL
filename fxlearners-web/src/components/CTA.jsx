import { ArrowRight } from './icons.jsx'

export default function CTA() {
  return (
    <section className="py-20 lg:py-28">
      <div className="container-app">
        <div className="relative overflow-hidden rounded-3xl border border-border bg-surface px-8 py-16 text-center shadow-card">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-br from-primary/15 via-transparent to-profit/10" />
          <h2 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
            Ready to trade with a plan, not a hunch?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted">
            Start your trading journal today. Build the discipline that separates consistent
            traders from the rest.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button className="btn-primary">
              Get started free <ArrowRight width={18} height={18} />
            </button>
            <button className="btn-ghost">Talk to us</button>
          </div>
        </div>
      </div>
    </section>
  )
}
