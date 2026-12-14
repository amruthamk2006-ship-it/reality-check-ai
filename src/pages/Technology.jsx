import { Button, Reveal, SplitHeading } from '../components/common/ui'
import MethodsList from '../components/landing/MethodsList'
import { TECH, FinalCTA } from '../components/landing/Showcase'

export default function Technology() {
  return (
    <>
      <section className="mx-auto max-w-[1320px] px-5 pb-24 pt-36 md:px-10 md:pt-44">
        <div className="eyebrow mb-6">Technology & detection methods</div>
        <SplitHeading text={'Not a verdict. An explanation.'} className="h-display text-[clamp(2rem,4.4vw,3.4rem)]" />
        <p className="mt-10 max-w-xl text-[17px] leading-[1.7] text-mute">RealityCheck AI combines several independent checks. Each one reports its finding, how certain it is, and where its judgement stops being reliable.</p>
      </section>

      <section className="border-y border-line bg-base py-24">
        <div className="mx-auto grid max-w-[1320px] gap-px bg-line px-0 md:grid-cols-2 xl:grid-cols-5 [&>*:last-child]:md:col-span-2 xl:[&>*:last-child]:col-span-1">
          {TECH.map((x, i) => (
            <Reveal key={x.t} delay={i * 0.06} className="bg-base p-7">
              <div className="mb-8 font-mono text-[11px] text-accent">0{i + 1}</div>
              <h3 className="font-display text-xl tracking-tight">{x.t}</h3>
              <p className="mt-3 text-[13.5px] leading-relaxed text-mute">{x.d}</p>
              <div className="mt-5 font-mono text-[10px] tracking-widest text-mute/80">{x.status}</div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-28 md:px-10">
        <div className="eyebrow mb-4">Detection modules</div>
        <h2 className="font-display mb-12 text-3xl font-medium tracking-tight md:text-5xl">Five checks. Each with stated limits.</h2>
        <MethodsList />
        <div className="mt-12 rounded-xl border border-warn/25 bg-warn/[0.05] p-7 text-sm leading-relaxed text-warn/90">
          <strong className="font-medium">What is implemented today.</strong> This build is the frontend: upload, media inspection (format, dimensions, duration, EXIF, video frames), a simulated analysis pipeline and the reporting interface. Detection scores shown in demo mode are produced by a local simulator. The interface is wired to a FastAPI backend for real models.
        </div>
        <div className="mt-8"><Button to="/app/methods" variant="secondary" arrow>Open in workspace</Button></div>
      </section>
      <FinalCTA />
    </>
  )
}
