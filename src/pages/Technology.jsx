import { Button, SplitHeading } from '../components/common/ui'
import MethodsList from '../components/landing/MethodsList'
import TechConcepts from '../components/public/TechConcepts'
import ClosingCTA from '../components/public/ClosingCTA'

export default function Technology() {
  return (
    <>
      <section className="mx-auto max-w-[1200px] px-5 pb-20 pt-36 sm:px-8 md:pt-44">
        <div className="mb-6 font-mono text-[11px] tracking-[0.22em] text-accent/90">TECHNOLOGY & DETECTION METHODS</div>
        <SplitHeading text={'Not a verdict. An explanation.'} className="font-display text-[clamp(2.2rem,5vw,4rem)] font-semibold leading-[1.04] tracking-tight silver-text" />
        <p className="mt-10 max-w-xl text-[17px] leading-[1.7] text-mute">RealityCheck AI combines several independent checks. Each one reports its finding, how certain it is, and where its judgement stops being reliable.</p>
      </section>

      <TechConcepts heading={false} />

      <section className="border-t border-line bg-[#0D1117] px-5 py-28 sm:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="mb-4 font-mono text-[11px] tracking-[0.22em] text-accent/90">DETECTION MODULES</div>
          <h2 className="mb-12 font-display text-3xl font-semibold tracking-tight silver-text md:text-5xl">Five checks. Each with stated limits.</h2>
          <MethodsList />
          <div className="mt-12 rounded-xl border border-warn/25 bg-warn/[0.05] p-7 text-sm leading-relaxed text-warn/90">
            <strong className="font-medium">What is implemented today.</strong> This build is the frontend: upload, media inspection (format, dimensions, duration, EXIF, video frames), a simulated analysis pipeline and the reporting interface. Detection scores shown in demo mode are produced by a local simulator. The interface is wired to a FastAPI backend for real models.
          </div>
          <div className="mt-8"><Button to="/app/methods" variant="secondary" arrow>Open in workspace</Button></div>
        </div>
      </section>
      <ClosingCTA />
    </>
  )
}
