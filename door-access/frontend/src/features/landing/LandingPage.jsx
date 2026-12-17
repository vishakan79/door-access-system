/**
 * Public landing page.
 * Features: sticky shrinking header with reading progress, parallax hero with word-by-word headline,
 * feature grid, employee record fields, scroll-drawn "how it works" steps, team band, footer.
 * Smooth inertia scrolling (Lenis) is enabled only on this page.
 */
import { useNavigate } from 'react-router-dom'
import { SmoothScroll } from '@/components/motion/SmoothScroll'
import { useAuth } from '@/context/AuthContext'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { FeatureGrid, Footer, HowItWorks, RecordFields, TeamBand, TrustStrip } from './components/Sections'

export default function LandingPage() {
  const nav = useNavigate()
  const { status } = useAuth()
  const signedIn = status === 'signed-in'
  const enter = () => nav(signedIn ? '/app/dashboard' : '/login')
  return (
    <SmoothScroll>
      <a className="skip" href="#features">
        Skip to content
      </a>
      <Navbar onEnter={enter} signedIn={signedIn} />
      <main>
        <Hero onEnter={enter} />
        <TrustStrip />
        <FeatureGrid />
        <RecordFields />
        <HowItWorks />
        <TeamBand onEnter={enter} />
      </main>
      <Footer onEnter={enter} />
    </SmoothScroll>
  )
}
