import { Logo } from './icons.jsx'

const columns = [
  { title: 'Product', links: ['Features', 'Analytics', 'Export', 'Roadmap'] },
  { title: 'Company', links: ['About', 'Blog', 'Careers', 'Contact'] },
  { title: 'Resources', links: ['Docs', 'Guides', 'Support', 'Status'] },
]

export default function Footer() {
  return (
    <footer className="border-t border-border/60 bg-surface/40">
      <div className="container-app py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2.5">
              <Logo className="rounded-lg" />
              <span className="text-lg font-bold tracking-tight">
                FX <span className="text-primary">Learners</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm text-muted">
              A modern trading journal to log trades, track your edge, and analyze performance.
            </p>
          </div>

          {columns.map((c) => (
            <div key={c.title}>
              <h4 className="text-sm font-semibold text-ink">{c.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l}>
                    <a href="#" className="text-sm text-muted transition hover:text-ink">
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/60 pt-6 sm:flex-row">
          <p className="text-sm text-muted">© 2026 FX Learners. All rights reserved.</p>
          <p className="text-xs text-muted">Demo UI · No backend connected</p>
        </div>
      </div>
    </footer>
  )
}
