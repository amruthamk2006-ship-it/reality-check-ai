import Hero from '../components/landing/Hero'
import Statement from '../components/public/Statement'
import Capabilities from '../components/public/Capabilities'
import Visualization from '../components/public/Visualization'
import Workflow from '../components/public/Workflow'
import TechConcepts from '../components/public/TechConcepts'
import AboutSection from '../components/public/AboutSection'
import ProjectFacts from '../components/public/ProjectFacts'
import ClosingCTA from '../components/public/ClosingCTA'

export default function Home() {
  return (
    <>
      <Hero />
      <Statement />
      <Capabilities />
      <Visualization />
      <Workflow />
      <TechConcepts />
      <AboutSection />
      <ProjectFacts />
      <ClosingCTA />
    </>
  )
}
