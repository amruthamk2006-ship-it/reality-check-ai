import { useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { UploadCloud, ScanSearch, Fingerprint, ScanEye, FileCheck } from 'lucide-react'
import { PHOTOS } from '../../utils/portrait'
import { cn } from '../../utils/helpers'

export const FLOW = [
  { n: '01', t: 'UPLOAD', icon: UploadCloud, d: 'Add a photo or a short video. The file is checked for type, size and readable details such as dimensions and camera data.' },
  { n: '02', t: 'ANALYZE', icon: ScanSearch, d: 'The file moves through a fixed series of checks, one stage at a time, with progress you can watch.' },
  { n: '03', t: 'DETECT', icon: Fingerprint, d: 'Five detection modules each report their own finding and how sure they are, and mark the areas that influenced it.' },
  { n: '04', t: 'EXPLAIN', icon: ScanEye, d: 'Findings come with evidence: highlighted regions, a before-and-after view, and plain reasons, along with what each check cannot tell you.' },
  { n: '05', t: 'REPORT', icon: FileCheck, d: 'Each investigation gets its own ID and a report you can print or save as a PDF.' },
]

gsap.registerPlugin(ScrollTrigger)
const SCROLL_PER_STAGE = 0.8 // viewport heights of scroll per stage while pinned
const EASE = [0.16, 1, 0.3, 1]
const CY = '#75E5F2', LINE = '#252E39', MUTE = '#9AA6B2', FG = '#F5F7FA', SURF = '#11161D'

/* ───────── stage animations: schematic, never a live analysis ───────── */
const Svg = ({ children }) => <svg viewBox="0 0 320 180" className="h-full w-full" fill="none" aria-hidden>{children}</svg>
const mono = { fontFamily: 'ui-monospace, Menlo, Consolas, monospace' }

function UploadArt() {
  return (
    <Svg>
      <rect x="96" y="30" width="128" height="92" rx="6" stroke={LINE} strokeDasharray="4 4" />
      <motion.g initial={{ y: -80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.9, ease: EASE }}>
        <path d="M134 44h34l14 14v50a4 4 0 0 1-4 4h-44a4 4 0 0 1-4-4V48a4 4 0 0 1 4-4Z" fill={SURF} stroke={MUTE} />
        <path d="M168 44v14h14" stroke={MUTE} />
        <path d="M140 92l10-12 8 8 6-6 10 10" stroke={CY} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="148" cy="68" r="3" fill={CY} fillOpacity=".7" />
      </motion.g>
      <text x="96" y="140" fill={MUTE} fontSize="8" style={mono}>sample-image.jpg</text>
      <rect x="96" y="148" width="128" height="3" rx="1.5" fill={LINE} />
      <motion.rect x="96" y="148" height="3" rx="1.5" fill={CY} initial={{ width: 0 }} animate={{ width: 128 }} transition={{ duration: 1.8, delay: 0.6, ease: 'easeInOut' }} />
    </Svg>
  )
}

function AnalyzeArt() {
  return (
    <Svg>
      <rect x="100" y="22" width="120" height="136" rx="5" fill={SURF} stroke={LINE} />
      {Array.from({ length: 9 }, (_, i) => <rect key={i} x="114" y={38 + i * 13} width={i % 3 === 2 ? 56 : 92} height="4" rx="2" fill={FG} fillOpacity=".12" />)}
      <rect x="114" y="38" width="30" height="22" rx="2" fill={FG} fillOpacity=".08" />
      <defs><linearGradient id="wf-scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={CY} stopOpacity="0" /><stop offset="1" stopColor={CY} stopOpacity=".28" /></linearGradient></defs>
      <motion.g initial={{ y: 0 }} animate={{ y: [0, 118, 0] }} transition={{ duration: 2.4, ease: 'easeInOut', repeat: Infinity }}>
        <rect x="100" y="22" width="120" height="22" fill="url(#wf-scan)" />
        <rect x="96" y="43" width="128" height="1.5" fill={CY} />
      </motion.g>
    </Svg>
  )
}

const RINGS = Array.from({ length: 7 }, (_, i) => {
  const rx = 12 + i * 8, ry = rx * 1.22
  const a0 = (200 + i * 23) * (Math.PI / 180), a1 = (200 + i * 23 + 250 - i * 6) * (Math.PI / 180)
  const p = (a) => `${(160 + rx * Math.cos(a)).toFixed(1)} ${(88 + ry * Math.sin(a)).toFixed(1)}`
  return `M${p(a0)} A${rx} ${ry} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${p(a1)}`
})

function DetectArt() {
  return (
    <Svg>
      <clipPath id="wf-fp"><rect x="100" y="20" width="120" height="136" /></clipPath>
      {RINGS.map((d, i) => <motion.path key={i} d={d} stroke={i % 3 === 0 ? CY : MUTE} strokeOpacity={i % 3 === 0 ? 0.95 : 0.6} strokeWidth="1.4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.9, delay: i * 0.12, ease: EASE }} />)}
      <g clipPath="url(#wf-fp)"><motion.rect x="100" width="120" height="1.5" fill={CY} initial={{ y: 22, opacity: 0 }} animate={{ y: [22, 150, 22], opacity: [0, 1, 0] }} transition={{ duration: 2.2, delay: 0.7, ease: 'easeInOut' }} /></g>
      {['Generated', 'Edited', 'Face', 'Edit trace', 'Light'].map((l, i) => (
        <motion.g key={l} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 + i * 0.25 }}>
          <circle cx={60 + i * 50} cy="170" r="2.2" fill={CY} />
        </motion.g>
      ))}
    </Svg>
  )
}

const REGIONS = [
  { x: 52, y: 70, w: 40, h: 46, label: 'Texture', ly: 46 },
  { x: 112, y: 54, w: 46, h: 36, label: 'Edges', ly: 92 },
  { x: 150, y: 100, w: 44, h: 40, label: 'Lighting', ly: 138 },
]

function ExplainArt() {
  return (
    <Svg>
      <clipPath id="wf-img"><rect x="24" y="24" width="190" height="132" rx="4" /></clipPath>
      <image href={PHOTOS.street} x="24" y="24" width="190" height="132" preserveAspectRatio="xMidYMid slice" clipPath="url(#wf-img)" opacity=".5" style={{ filter: 'saturate(.5)' }} />
      <rect x="24" y="24" width="190" height="132" rx="4" stroke={LINE} />
      {REGIONS.map((r, i) => (
        <g key={r.label}>
          <motion.rect x={r.x} y={r.y} width={r.w} height={r.h} stroke={CY} strokeWidth="1.2" fill={CY} fillOpacity=".08" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.3 + i * 0.6 }} />
          <motion.path d={`M${r.x + r.w} ${r.y + r.h / 2} H226 L238 ${r.ly}`} stroke={CY} strokeOpacity=".7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.6 + i * 0.6, ease: EASE }} />
          <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1 + i * 0.6 }}>
            <circle cx="241" cy={r.ly} r="2.2" fill={CY} />
            <text x="249" y={r.ly + 3} fill={FG} fontSize="8.5" style={mono}>{r.label}</text>
          </motion.g>
        </g>
      ))}
    </Svg>
  )
}

function ReportArt() {
  const rise = (delay) => ({ initial: { opacity: 0, y: -12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease: EASE } })
  return (
    <Svg>
      <motion.rect x="104" y="16" width="112" height="148" rx="5" fill={SURF} stroke={MUTE} initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} style={{ transformOrigin: '160px 90px' }} transition={{ duration: 0.6, ease: EASE }} />
      <motion.rect x="118" y="30" width="46" height="6" rx="3" fill={CY} {...rise(0.3)} />
      <motion.rect x="118" y="44" width="84" height="3" rx="1.5" fill={FG} fillOpacity=".25" {...rise(0.5)} />
      <motion.rect x="118" y="54" width="64" height="3" rx="1.5" fill={FG} fillOpacity=".25" {...rise(0.65)} />
      <motion.rect x="118" y="68" width="84" height="38" rx="2" fill={FG} fillOpacity=".08" stroke={LINE} {...rise(0.85)} />
      {[116, 126, 136].map((y, i) => <motion.rect key={y} x="118" y={y} width={i === 2 ? 50 : 84} height="3" rx="1.5" fill={FG} fillOpacity=".2" {...rise(1.05 + i * 0.15)} />)}
      <motion.g initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} style={{ transformOrigin: '204px 146px' }} transition={{ duration: 0.5, delay: 1.7, ease: EASE }}>
        <circle cx="204" cy="146" r="14" fill="#080A0D" stroke={CY} />
        <motion.path d="M197 146l5 5 9-10" stroke={CY} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, delay: 1.9 }} />
      </motion.g>
      <motion.text x="118" y="152" fill={CY} fontSize="8.5" style={mono} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2 }}>Complete</motion.text>
    </Svg>
  )
}

const ARTS = [UploadArt, AnalyzeArt, DetectArt, ExplainArt, ReportArt]

function Node({ s, state }) {
  const on = state === 'active', done = state === 'done'
  return (
    <span className={cn('relative grid h-14 w-14 shrink-0 place-items-center rounded-full border bg-ink transition-all duration-700', on ? 'scale-[1.12] border-accent text-accent' : done ? 'border-accent/40 text-fg/80' : 'border-line text-mute/70')}>
      <s.icon size={22} strokeWidth={1.3} aria-hidden />
      {on && <span className="absolute -inset-[5px] rounded-full border border-accent/25" />}
    </span>
  )
}

/** Scroll-driven five-stage walkthrough. Pinned on desktop; scrub drives the stages. Visual explanation only. */
export default function Workflow({ heading = true }) {
  const ref = useRef(null)
  const lineH = useRef(null)
  const lineV = useRef(null)
  const reduce = useReducedMotion()
  const [active, setActive] = useState(0)

  useLayoutEffect(() => {
    if (reduce) return undefined
    const mm = gsap.matchMedia()
    const proxy = { p: 0 }
    let last = -1
    const apply = () => {
      const idx = Math.min(FLOW.length - 1, Math.floor(proxy.p * FLOW.length))
      const f = Math.min(1, proxy.p * 1.25)
      if (lineH.current) lineH.current.style.transform = `scaleX(${f})`
      if (lineV.current) lineV.current.style.transform = `scaleY(${f})`
      if (idx !== last) { last = idx; setActive(idx) }
    }
    const build = (trigger) => gsap.to(proxy, { p: 1, ease: 'none', onUpdate: apply, scrollTrigger: { trigger: ref.current, scrub: 0.5, invalidateOnRefresh: true, ...trigger } })
    mm.add('(min-width: 768px) and (min-height: 640px)', () => {
      const t = build({ start: 'top top', end: () => `+=${Math.round(window.innerHeight * SCROLL_PER_STAGE * FLOW.length)}`, pin: true, anticipatePin: 1 })
      return () => { t.scrollTrigger?.kill(); t.kill() }
    })
    mm.add('(max-width: 767px), (max-height: 639px)', () => {
      const t = build({ start: 'top 45%', end: 'bottom 80%' })
      return () => { t.scrollTrigger?.kill(); t.kill() }
    })
    apply()
    return () => { mm.revert(); proxy.p = 0 }
  }, [reduce])

  const stateOf = (i) => (reduce ? 'done' : i === active ? 'active' : i < active ? 'done' : 'idle')
  const S = FLOW[active]
  const Art = ARTS[active]

  return (
    <section ref={ref} className="border-t border-line bg-[#0D1117] px-5 py-24 sm:px-8 md:box-border md:h-[100svh] md:pb-6 md:pt-[6.25rem] [@media(max-height:639px)]:md:h-auto">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col md:h-full md:min-h-0">
        {heading && (
          <div className="mb-10 md:mb-[clamp(0.75rem,2.6vh,1.75rem)]">
            <div className="mb-2 font-mono text-[11px] tracking-[0.22em] text-accent/90 md:mb-[1.2vh]">HOW IT WORKS</div>
            <h2 className="font-display text-[clamp(1.9rem,min(3.6vw,6vh),3.1rem)] font-semibold leading-[1.06] tracking-tight silver-text">From file to forensic report.</h2>
            <p className="mt-3 text-base leading-relaxed text-mute md:mt-[1.2vh]">Five stages, explained without jargon. Scroll to step through them.</p>
          </div>
        )}

        <div className="relative shrink-0">
          <div className="absolute left-7 right-[calc(20%-28px)] top-7 hidden h-px bg-line md:block">
            <div ref={lineH} className="h-full origin-left bg-accent" style={{ transform: reduce ? 'scaleX(1)' : 'scaleX(0)' }} />
          </div>
          <div className="absolute bottom-7 left-7 top-7 w-px bg-line md:hidden">
            <div ref={lineV} className="h-full origin-top bg-accent" style={{ transform: reduce ? 'scaleY(1)' : 'scaleY(0)' }} />
          </div>
          <ol className="relative grid gap-8 md:grid-cols-5 md:gap-8">
            {FLOW.map((s, i) => {
              const st = stateOf(i)
              return (
                <li key={s.n} className="flex items-center gap-5 md:block">
                  <Node s={s} state={st} />
                  <div className="md:mt-[1.6vh]">
                    <div className={cn('font-mono text-[11px] transition-colors duration-700', st === 'active' ? 'text-accent' : 'text-mute/70')}>{s.n}</div>
                    <h3 className={cn('mt-1 font-display text-lg tracking-[0.14em] transition-colors duration-700', st === 'active' ? 'text-fg' : st === 'done' ? 'text-fg/70' : 'text-mute/70')}>{s.t}</h3>
                    {reduce && <p className="mt-3 text-[14px] leading-relaxed text-mute">{s.d}</p>}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        {!reduce && (
          <div className="mt-10 grid overflow-hidden rounded-2xl border border-line md:mt-[clamp(0.75rem,2.6vh,1.75rem)] md:min-h-[170px] md:flex-1 md:grid-cols-[1.15fr_1fr] md:grid-rows-[minmax(0,1fr)]">
            <div className="relative aspect-[16/9] border-b border-line bg-ink md:aspect-auto md:h-full md:min-h-0 md:border-b-0 md:border-r">
              <AnimatePresence mode="wait">
                <motion.div key={active} className="absolute inset-0 p-3 sm:p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                  <Art />
                </motion.div>
              </AnimatePresence>
              <span className="pointer-events-none absolute bottom-3 left-4 font-mono text-[10px] text-mute/80">Illustrative sequence</span>
            </div>
            <div className="flex min-h-0 flex-col justify-center overflow-hidden bg-[#0D1117] p-7 sm:p-9 md:px-9 md:py-[clamp(0.75rem,2.5vh,2rem)]">
              <AnimatePresence mode="wait">
                <motion.div key={active} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.4, ease: EASE }}>
                  <div className="font-mono text-[11px] tracking-widest text-accent">STAGE {S.n} / 05</div>
                  <h3 className="mt-2 font-display text-[clamp(1.5rem,4.2vh,1.875rem)] font-semibold tracking-[0.06em] silver-text">{S.t}</h3>
                  <p className="mt-3 max-w-md text-[15.5px] leading-[1.65] text-mute">{S.d}</p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}

        <p className="mt-6 shrink-0 border-t border-line pt-3 text-[12px] md:mt-[clamp(0.5rem,1.6vh,1.25rem)] leading-relaxed text-mute">This animation explains the workflow only. It does not run a real upload or analysis. In demo mode the analysis stages inside the workspace are simulated and labelled as such.</p>
      </div>
    </section>
  )
}
