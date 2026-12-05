'use client'

import BottomCTA from './BottomCTA'
import ExecutiveQuote from './ExecutiveQuote'
import FeaturesInfiniteReach from './FeaturesInfiniteReach'
import FeaturesInstantAds from './FeaturesInstantAds'
import FeaturesOneTool from './FeaturesOneTool'
import Footer from './Footer'
import Hero from './Hero'
import InteractiveTabs from './InteractiveTabs'
import Navbar from './Navbar'
import PricingFAQ from './PricingFAQ'
import ProcessFlow from './ProcessFlow'
import { ScrollRevealController } from '@/shared/ui/motion/scroll-reveal-controller'

export default function MarketingLandingPage({ initialAuthenticated = false }: { initialAuthenticated?: boolean } = {}) {
  return (
    <main className="min-h-screen bg-[var(--color-paper)] text-[var(--color-ink)] selection:bg-[var(--color-accent-wash)] selection:text-[var(--color-accent-deep)]">
      <ScrollRevealController />
      <Navbar initialAuthenticated={initialAuthenticated} />

      <div>
        <Hero isAuthenticated={initialAuthenticated} />
        <FeaturesOneTool />
        <FeaturesInstantAds />
        <FeaturesInfiniteReach />
        <ProcessFlow />
        <InteractiveTabs />
        <ExecutiveQuote />
        <PricingFAQ />
        <BottomCTA isAuthenticated={initialAuthenticated} />
        <Footer />
      </div>
    </main>
  )
}