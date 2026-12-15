import { SplitHeading } from '../components/common/ui'
import Workflow from '../components/public/Workflow'
import ClosingCTA from '../components/public/ClosingCTA'

export default function HowItWorks() {
  return (
    <>
      <section className="mx-auto max-w-[1200px] px-5 pb-20 pt-36 sm:px-8 md:pt-44">
        <div className="mb-6 font-mono text-[11px] tracking-[0.22em] text-accent/90">HOW IT WORKS</div>
        <SplitHeading text={'Five steps from file to evidence.'} className="font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[1.04] tracking-tight silver-text" />
      </section>
      <Workflow heading={false} />
      <ClosingCTA />
    </>
  )
}
