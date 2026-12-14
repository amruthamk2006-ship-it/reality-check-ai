import { Reveal, SplitHeading } from '../components/common/ui'
import { FinalCTA, UseCases } from '../components/landing/Showcase'

const PRINCIPLES = [
  ['Explain, don’t just label', 'A bare “fake” stamp asks to be trusted. We show the regions, the cue and the reasoning so a person can judge.'],
  ['Confidence is not probability', 'A module’s confidence describes how sure it is of its own finding. It is never the chance that the media is fake.'],
  ['Honest about limits', 'Every technique fails somewhere. Limits are listed next to findings and repeated in the report.'],
  ['Demo is labelled as demo', 'Until real models are connected, results are simulated and marked as such on every screen and export.'],
]

export default function About() {
  return (
    <>
      <section className="mx-auto max-w-[1320px] px-5 pt-36 md:px-10 md:pt-44">
        <div className="eyebrow mb-6">About</div>
        <SplitHeading text={'Beyond the image. Behind the truth.'} className="h-display text-[clamp(2rem,4.4vw,3.4rem)]" />
        <div className="mt-14 grid gap-10 md:grid-cols-2">
          <Reveal className="text-[17px] leading-[1.75] text-mute">RealityCheck AI is a college mini-project exploring explainable digital media forensics. Users upload an image or video and the system examines it for AI-generated content, manipulation, face replacement, suspicious editing and visual inconsistencies.</Reveal>
          <Reveal delay={0.1} className="text-[17px] leading-[1.75] text-mute">The goal is not another real-or-fake classifier. It is a workspace where each finding arrives with evidence, an explanation and a clear statement of what the method cannot tell you.</Reveal>
        </div>
      </section>
      <section className="mx-auto max-w-[1320px] px-5 py-28 md:px-10">
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-2">
          {PRINCIPLES.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.06} className="bg-card p-9">
              <div className="mb-10 font-mono text-[11px] text-accent">0{i + 1}</div>
              <h3 className="font-display text-2xl tracking-tight">{t}</h3>
              <p className="mt-3 max-w-md text-[15px] leading-relaxed text-mute">{d}</p>
            </Reveal>
          ))}
        </div>
      </section>
      <UseCases />
      <FinalCTA />
    </>
  )
}
