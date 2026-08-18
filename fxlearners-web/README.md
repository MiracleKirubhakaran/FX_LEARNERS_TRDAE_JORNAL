# FX Learners — Web (Landing Page Demo)

UI-only React landing page for the FX Learners trading journal. **No backend required.**

Stack: React 18 · Vite · Tailwind CSS. Charts are hand-built SVG (no chart library), so
install is minimal.

## Run
```bash
npm install
npm run dev
```
Opens automatically at http://localhost:5173

## Build
```bash
npm run build
npm run preview
```

## Structure
```
src/
├── App.jsx                 # page composition
├── index.css               # Tailwind + theme component classes
└── components/
    ├── icons.jsx           # inline SVG icons + logo
    ├── Navbar.jsx
    ├── Hero.jsx
    ├── DashboardPreview.jsx # faux dashboard card (equity curve SVG)
    ├── Features.jsx
    ├── Analytics.jsx        # monthly performance SVG bars
    ├── HowItWorks.jsx
    ├── CTA.jsx
    └── Footer.jsx
```

Theme tokens (dark) live in `tailwind.config.js`: `base`, `surface`, `border`, `primary`,
`profit`, `loss`, `ink`, `muted`.

> This is a static marketing page. Buttons are non-functional placeholders — auth, routing
> and live data arrive with the app screens in later milestones.
