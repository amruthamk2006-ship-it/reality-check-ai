import { SplitHeading } from '../components/common/ui'
import { FinalCTA, Workflow } from '../components/landing/Showcase'

export default function HowItWorks() {
  return (
    <>
      <section className="mx-auto max-w-[1320px] px-5 pt-36 md:px-10 md:pt-44">
        <div className="eyebrow mb-6">How it works</div>
        <SplitHeading text={'Five steps from file to evidence.'} className="h-display text-[clamp(2rem,4.4vw,3.4rem)]" />
      </section>
      <Workflow heading={false} />
      <FinalCTA />
    </>
  )
}
