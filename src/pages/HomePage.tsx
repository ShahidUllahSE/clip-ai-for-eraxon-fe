import { useRef } from 'react'
import {
  DemoSection,
  FaqSection,
  FinalCtaSection,
  HighlightsSection,
  HomeHero,
  HowItWorksSection,
  PolishSection,
  PricingSection,
  ProblemSection,
  ShowcaseSection,
  useLandingMotion,
} from '@/features/home'

export function HomePage() {
  const root = useRef<HTMLDivElement>(null)
  useLandingMotion(root)

  return (
    <div ref={root}>
      <HomeHero />
      <DemoSection />
      <ProblemSection />
      <HowItWorksSection />
      <ShowcaseSection />
      <PolishSection />
      <HighlightsSection />
      <PricingSection />
      <FaqSection />
      <FinalCtaSection />
    </div>
  )
}
