import Navbar from '../components/Navbar.jsx'
import Hero from '../components/Hero.jsx'
import Features from '../components/Features.jsx'
import Analytics from '../components/Analytics.jsx'
import HowItWorks from '../components/HowItWorks.jsx'
import CTA from '../components/CTA.jsx'
import Footer from '../components/Footer.jsx'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-base">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Analytics />
        <HowItWorks />
        <CTA />
      </main>
      <Footer />
    </div>
  )
}
