import { SplitHeading } from '../components/common/ui'
import AboutSection from '../components/public/AboutSection'
import ProjectFacts from '../components/public/ProjectFacts'
import ClosingCTA from '../components/public/ClosingCTA'

export default function About() {
  return (
    <>
      <section className="mx-auto max-w-[1200px] px-5 pb-20 pt-36 sm:px-8 md:pt-44">
        <div className="mb-6 font-mono text-[11px] tracking-[0.22em] text-accent/90">ABOUT</div>
        <SplitHeading text={'Beyond the image. Behind the truth.'} className="font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[1.04] tracking-tight silver-text" />
        <p className="mt-10 max-w-xl text-[17px] leading-[1.7] text-mute">RealityCheck AI is a college mini-project in explainable digital media forensics: a workspace where every finding comes with its evidence and its limits.</p>
      </section>
      <AboutSection heading={false} />
      <ProjectFacts />
      <ClosingCTA />
    </>
  )
}
