import { useEffect, useRef, useState } from 'react'
import { animate, motion, useInView, useReducedMotion } from 'framer-motion'
import { IMAGE_TYPES, VIDEO_TYPES, LIMITS } from '../../utils/media'
import { MODULES, STAGES } from '../../data/demo'

function Counter({ to }) {
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const seen = useInView(ref, { once: true, margin: '-10% 0px' })
  const [v, setV] = useState(reduce ? to : 0)
  useEffect(() => {
    if (!seen || reduce) return undefined
    const a = animate(0, to, { duration: 1.4, ease: [0.16, 1, 0.3, 1], onUpdate: (x) => setV(Math.round(x)) })
    return () => a.stop()
  }, [seen, reduce, to])
  return <span ref={ref}>{v}</span>
}

// Every figure below is read from the project itself, so it cannot drift from what is supported.
const imageExts = Object.values(IMAGE_TYPES).flat().filter((e) => e !== '.jpeg').map((e) => e.slice(1).toUpperCase())
const videoExts = Object.values(VIDEO_TYPES).flat().map((e) => e.slice(1).toUpperCase())

const STATS = [
  { n: imageExts.length, l: 'Image formats', s: imageExts.join(' · ') },
  { n: videoExts.length, l: 'Video formats', s: videoExts.join(' · ') },
  { n: MODULES.length, l: 'Detection modules', s: 'Each with stated limits' },
  { n: STAGES.length, l: 'Analysis stages', s: 'Shown as they run' },
]

const IMPLEMENTED = [
  'Upload with format and size checks',
  'Metadata, dimension and video-frame inspection',
  'Staged analysis progress',
  'Evidence viewer with before-and-after comparison',
  'Investigation history, stored in your browser',
  'Printable and PDF reports',
]

export default function ProjectFacts() {
  const reduce = useReducedMotion()
  return (
    <section className="border-t border-line bg-ink px-5 py-28 sm:px-8 md:py-40">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-16 max-w-2xl">
          <div className="mb-6 font-mono text-[11px] tracking-[0.22em] text-accent/90">PROJECT CAPABILITIES</div>
          <h2 className="font-display text-[clamp(2rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-tight silver-text">What this build supports.</h2>
          <p className="mt-6 text-base leading-relaxed text-mute">Plain facts about the project, with no accuracy claims or usage numbers.</p>
        </div>

        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line lg:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.l} className="bg-ink p-6 sm:p-9">
              <div className="font-display text-[clamp(3rem,6vw,5rem)] font-semibold leading-none tracking-tight"><span className="silver-text"><Counter to={s.n} /></span></div>
              <div className="mt-5 text-sm font-medium text-fg">{s.l}</div>
              <div className="mt-1.5 font-mono text-[10.5px] tracking-wide text-mute">{s.s}</div>
            </div>
          ))}
        </div>
        <p className="mt-5 font-mono text-[11px] text-mute">Upload limits: images up to {LIMITS.imageMB} MB, videos up to {LIMITS.videoMB} MB.</p>

        <div className="mt-20 grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <h3 className="font-display text-2xl tracking-tight text-fg">Implemented in this build</h3>
          <ul className="grid gap-x-10 border-t border-line sm:grid-cols-2">
            {IMPLEMENTED.map((x, i) => (
              <motion.li key={x} initial={reduce ? false : { opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-5% 0px' }} transition={{ duration: 0.6, delay: (i % 2) * 0.08 }}
                className="flex items-start gap-3 border-b border-line py-4 text-[14.5px] text-fg/85">
                <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />{x}
              </motion.li>
            ))}
          </ul>
        </div>
        <p className="mt-8 max-w-2xl text-[13px] leading-relaxed text-mute">Detection scores in demo mode come from a local simulator and are marked as simulated. Trained models are planned and are not part of this build.</p>
      </div>
    </section>
  )
}
