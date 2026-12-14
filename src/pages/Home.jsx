import Hero from '../components/landing/Hero'
import { Problem } from '../components/landing/Intro'
import Features from '../components/landing/Features'
import { FinalCTA, ForensicDemo, UseCases, Workflow } from '../components/landing/Showcase'

export default function Home() {
  return (
    <>
      <Hero />
      <Problem />
      <Features />
      <Workflow />
      <ForensicDemo />
      <UseCases />
      <FinalCTA />
    </>
  )
}
