import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { Plus, Minus, RotateCcw, FileCheck2, Upload, Cpu, Crosshair, MessageSquareText, Newspaper, ShieldAlert, GraduationCap, Globe2, BadgeCheck } from 'lucide-react'
import { Button, Reveal, SimBadge, SplitHeading } from '../common/ui'
import CompareSlider from '../evidence/CompareSlider'
import RegionOverlay from '../evidence/RegionOverlay'
import { DEMO_REGIONS } from '../../data/demo'
import { portraitUrl } from '../../utils/portrait'
import { makeForensicView } from '../../utils/forensic'
import { cn } from '../../utils/helpers'
import { FrameStrip } from './Visuals'

gsap.registerPlugin(ScrollTrigger)

export const STEPS = [
  { n: '01', t: 'Upload', icon: Upload, d: 'Add an image (JPG, PNG, WEBP) or a short video (MP4, MOV). The file is inspected for format, dimensions, duration and available metadata.' },
  { n: '02', t: 'Analyze', icon: Cpu, d: 'The file passes through a sequence of analysis stages: preprocessing, generation analysis, manipulation analysis, face replacement analysis and anomaly mapping.' },
  { n: '03', t: 'Detect', icon: Crosshair, d: 'Each detection module reports its own finding and how confident it is in that finding, and marks the image regions that drove the result.' },
  { n: '04', t: 'Explain', icon: MessageSquareText, d: 'Evidence is shown, not hidden: heatmaps, region annotations and plain-language reasons, together with the known limits of each technique.' },
  { n: '05', t: 'Report', icon: FileCheck2, d: 'Every investigation receives a unique ID and a formal report that can be printed or downloaded as a PDF.' },
]

export function Workflow({ heading = true }) {
  const [active, setActive] = useState(0)
  const line = useRef(null)
  const wrap = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(line.current, { scaleX: 0 }, { scaleX: 1, ease: 'none', transformOrigin: 'left center', scrollTrigger: { trigger: wrap.current, start: 'top 75%', end: 'bottom 55%', scrub: 0.6 } })
    }, wrap)
    return () => ctx.revert()
  }, [])
  const S = STEPS[active]
  return (
    <section ref={wrap} className="py-28 md:py-40">
      <div className="mx-auto max-w-[1320px] px-5 md:px-10">
        {heading && <>
          <div className="eyebrow mb-6">How it works</div>
          <SplitHeading as="h2" inView text={'From file to forensic report.'} className="h-display mb-20 text-[clamp(1.8rem,3.4vw,2.6rem)]" />
        </>}
        <div className="relative">
          <div className="absolute left-0 right-0 top-[27px] hidden h-px bg-line md:block"><div ref={line} className="h-full bg-accent" /></div>
          <div className="relative grid gap-3 md:grid-cols-5">
            {STEPS.map((s, i) => (
              <button key={s.n} onClick={() => setActive(i)} aria-pressed={active === i} className="group flex items-center gap-4 text-left md:block">
                <span className={cn('grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full border bg-ink font-mono text-[12px] transition-all duration-500', active === i ? 'border-accent text-accent' : i < active ? 'border-mute text-fg' : 'border-line text-mute group-hover:border-mute')}>{s.n}</span>
                <span className={cn('block font-display text-xl tracking-wide transition-colors md:mt-5', active === i ? 'text-fg' : 'text-mute group-hover:text-fg')}>{s.t}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="mt-14 min-h-[130px] border-t border-line pt-10">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4 }} className="grid items-start gap-6 md:grid-cols-[auto_1fr] md:gap-12">
              <S.icon size={30} strokeWidth={1.2} className="text-accent" />
              <p className="max-w-2xl font-display text-lg leading-snug tracking-tight text-fg/90">{S.d}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

export function ForensicDemo() {
  const [imgs, setImgs] = useState(null)
  const [active, setActive] = useState('R1')
  const [zoom, setZoom] = useState(1)
  const [origin, setOrigin] = useState('50% 50%')
  useEffect(() => { const o = portraitUrl(); makeForensicView(o, DEMO_REGIONS, 960).then((f) => setImgs({ o, f })).catch(() => setImgs({ o, f: o })) }, [])
  const r = DEMO_REGIONS.find((x) => x.id === active)
  const pick = (id) => { setActive(id); const g = DEMO_REGIONS.find((x) => x.id === id); setOrigin(`${(g.x + g.w / 2) * 100}% ${(g.y + g.h / 2) * 100}%`) }
  return (
    <section className="border-y border-line bg-base py-28 md:py-40">
      <div className="mx-auto grid max-w-[1320px] gap-14 px-5 md:px-10 lg:grid-cols-[1fr_1.05fr] lg:gap-20">
        <div className="flex flex-col justify-center">
          <div className="mb-6 flex items-center gap-4"><span className="eyebrow">Forensic demonstration</span><SimBadge>Illustrative</SimBadge></div>
          <SplitHeading as="h2" inView text={'See what the analysis sees.'} className="h-display text-[clamp(1.8rem,3.4vw,2.6rem)]" />
          <p className="mt-7 max-w-md text-[16px] leading-[1.7] text-mute">Drag the divider to move between the original and a forensic rendering. Select a region to read why it was flagged. This composition is a staged example, not output from a trained model.</p>
          <div className="mt-9 min-h-[148px] rounded-xl border border-line bg-card p-5">
            <AnimatePresence mode="wait">
              <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                <div className="mb-2 flex items-center gap-3"><span className="rounded bg-elev px-2 py-0.5 font-mono text-[11px] text-accent">{r.id}</span><span className="font-display text-lg">{r.label}</span></div>
                <div className="mb-2 font-mono text-[11px] tracking-widest text-mute">{r.type} · {r.severity} severity</div>
                <p className="text-sm leading-relaxed text-mute">{r.explanation}</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {DEMO_REGIONS.map((g) => <button key={g.id} onClick={() => pick(g.id)} className={cn('rounded-full border px-4 py-1.5 font-mono text-[11px] transition', active === g.id ? 'border-accent text-accent' : 'border-line text-mute hover:text-fg')}>{g.id}</button>)}
          </div>
        </div>

        <Reveal className="relative">
          <div className="overflow-hidden rounded-xl border border-line bg-ink">
            <div className="overflow-hidden" >
              <div style={{ transform: `scale(${zoom})`, transformOrigin: origin, transition: 'transform .6s cubic-bezier(.16,1,.3,1)' }}>
                {imgs ? (
                  <CompareSlider before={imgs.o} after={imgs.f} beforeLabel="Original" afterLabel="Forensic view" ratio="4 / 5" className="rounded-none">
                    <RegionOverlay regions={DEMO_REGIONS} activeId={active} onSelect={pick} />
                  </CompareSlider>
                ) : <div className="aspect-[4/5] animate-pulse bg-elev" />}
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-line px-4 py-3">
              <span className="font-mono text-[10px] tracking-widest text-mute">Illustrative · zoom {zoom.toFixed(1)}×</span>
              <div className="flex gap-1">
                {[[Minus, () => setZoom((z) => Math.max(1, +(z - 0.5).toFixed(1))), 'Zoom out'], [Plus, () => setZoom((z) => Math.min(3, +(z + 0.5).toFixed(1))), 'Zoom in'], [RotateCcw, () => { setZoom(1); setOrigin('50% 50%') }, 'Reset zoom']].map(([I, fn, l]) => (
                  <button key={l} onClick={fn} aria-label={l} className="grid h-8 w-8 place-items-center rounded-md text-mute transition hover:bg-white/5 hover:text-fg"><I size={15} /></button>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export const TECH = [
  { t: 'Artificial Intelligence', d: 'Learned classifiers estimate whether visual characteristics resemble synthetic or authentic media, and report how sure they are.', status: 'Planned model integration' },
  { t: 'Computer Vision', d: 'Face and region localisation, landmark geometry and boundary analysis tell the system where to look and what changed.', status: 'Planned model integration' },
  { t: 'Deep Learning', d: 'Convolutional and transformer-based networks trained on real and manipulated media would power the generation and face-swap detectors.', status: 'Planned model integration' },
  { t: 'Image Processing', d: 'Error-level analysis, noise residuals, frequency transforms and metadata parsing expose editing traces without any learned model.', status: 'Metadata parsing live in this build' },
  { t: 'Video Frame Analysis', d: 'Videos are sampled into frames so each can be inspected and compared over time for temporal inconsistencies.', status: 'Frame extraction live in this build' },
]

export function TechSection() {
  const [open, setOpen] = useState(0)
  return (
    <section className="py-28 md:py-40">
      <div className="mx-auto grid max-w-[1320px] gap-14 px-5 md:px-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <div className="eyebrow mb-6">Technology</div>
          <SplitHeading as="h2" inView text={'The methods behind the evidence.'} className="h-display text-[clamp(1.8rem,3.4vw,2.6rem)]" />
          <p className="mt-7 max-w-sm text-sm leading-relaxed text-mute">This repository contains the frontend only. The status beside each method states exactly what is implemented today.</p>
          <Button to="/technology" variant="secondary" className="mt-8" arrow>Full technology overview</Button>
        </div>
        <div className="border-t border-line">
          {TECH.map((x, i) => (
            <div key={x.t} className="border-b border-line">
              <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="group flex w-full items-center justify-between gap-6 py-6 text-left">
                <span className="flex items-baseline gap-5"><span className="font-mono text-[11px] text-mute">0{i + 1}</span><span className={cn('font-display text-2xl tracking-tight transition-colors md:text-3xl', open === i ? 'text-fg' : 'text-mute group-hover:text-fg')}>{x.t}</span></span>
                <span className="text-mute">{open === i ? <Minus size={18} /> : <Plus size={18} />}</span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                    <div className="grid gap-4 pb-8 pl-0 md:pl-12">
                      <p className="max-w-xl text-[15.5px] leading-[1.7] text-mute">{x.d}</p>
                      <span className="w-fit rounded-full border border-line px-3 py-1 font-mono text-[10px] tracking-widest text-accent">{x.status}</span>
                      {x.t === 'Video Frame Analysis' && <FrameStrip />}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export const USES = [
  [BadgeCheck, 'Digital media verification', 'Check whether a file shows signs of generation or editing before it is relied upon.'],
  [Newspaper, 'Journalism & fact-checking', 'Give newsrooms a documented starting point when authenticating user-submitted media.'],
  [ShieldAlert, 'Cybersecurity investigation', 'Support triage of suspicious media involved in fraud, impersonation or disinformation.'],
  [GraduationCap, 'Academic research', 'Study manipulation techniques and how explainable evidence can be presented.'],
  [Globe2, 'Online content verification', 'Help communities assess viral images and clips with visible reasoning.'],
]

export function UseCases() {
  return (
    <section className="border-t border-line bg-base py-28 md:py-36">
      <div className="mx-auto max-w-[1320px] px-5 md:px-10">
        <div className="eyebrow mb-6">Use cases</div>
        <SplitHeading as="h2" inView text="Where trust matters." className="h-display mb-16 text-[clamp(1.8rem,3.4vw,2.6rem)]" />
        <div className="grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-6">
          {USES.map(([I, t, d], i) => (
            <Reveal key={t} delay={i * 0.06} className={cn('group bg-base p-8 transition-colors hover:bg-card', i < 2 ? 'md:col-span-3' : 'md:col-span-2')}>
              <I size={22} strokeWidth={1.3} className="mb-10 text-mute transition-colors duration-500 group-hover:text-accent" />
              <h3 className="font-display text-xl tracking-tight">{t}</h3>
              <p className="mt-3 text-sm leading-relaxed text-mute">{d}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FinalCTA() {
  return (
    <section className="relative isolate overflow-hidden py-32 md:py-48">
      <div className="pointer-events-none absolute inset-0 -z-10" style={{ background: 'none' }} />
      <div className="mx-auto max-w-[1320px] px-5 text-center md:px-10">
        <SplitHeading as="h2" inView text={'Question what you see. Investigate what you find.'} className="h-display mx-auto text-[clamp(1.8rem,3.4vw,2.6rem)]" />
        <Reveal delay={0.2} className="mt-12 flex flex-col items-center gap-5">
          <Button to="/app/upload" size="lg" arrow>Start investigation</Button>
          <span className="text-xs text-mute">No sign-up. Demo files never leave your browser.</span>
        </Reveal>
      </div>
    </section>
  )
}
