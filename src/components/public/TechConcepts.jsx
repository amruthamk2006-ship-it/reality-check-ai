import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { cn } from '../../utils/helpers'

/* Diagrams are schematic. They illustrate the concept, not real output. */
function MetaDiagram() {
  const rows = [['Format', 'JPEG'], ['Dimensions', '4032 × 3024'], ['Camera', 'Present / absent'], ['Software tag', 'Editing app named?'], ['Capture date', 'Matches file date?']]
  return (
    <div className="w-full max-w-[360px] divide-y divide-line rounded-lg border border-line font-mono text-[11.5px]">
      {rows.map(([k, v], i) => (
        <div key={k} className={cn('flex justify-between gap-4 px-4 py-2.5', i === 3 && 'bg-accent/[0.06]')}>
          <span className="text-mute">{k}</span><span className={i === 3 ? 'text-accent' : 'text-fg/85'}>{v}</span>
        </div>
      ))}
    </div>
  )
}

function PixelDiagram() {
  return (
    <svg viewBox="0 0 240 140" className="w-full max-w-[360px]" aria-hidden>
      {Array.from({ length: 96 }, (_, i) => {
        const c = i % 16, r = Math.floor(i / 16)
        const off = c >= 9 && c <= 11 && r >= 2 && r <= 4
        const base = 0.05 + (((Math.sin(i * 7.31) * 9301) % 1 + 1) % 1) * 0.05
        return <rect key={i} x={c * 15} y={r * 23} width={13} height={21} rx="1.5" fill={off ? '#75E5F2' : '#F5F7FA'} fillOpacity={off ? 0.28 : base} stroke={off ? '#75E5F2' : 'none'} strokeWidth="1" />
      })}
    </svg>
  )
}

function ArtifactDiagram() {
  return (
    <svg viewBox="0 0 240 140" className="w-full max-w-[360px]" fill="none" aria-hidden>
      {Array.from({ length: 9 }, (_, i) => <line key={'v' + i} x1={20 + i * 25} y1="10" x2={20 + i * 25} y2="130" stroke="#252E39" />)}
      {Array.from({ length: 6 }, (_, i) => <line key={'h' + i} x1="20" y1={15 + i * 22} x2="220" y2={15 + i * 22} stroke="#252E39" />)}
      {Array.from({ length: 8 }, (_, i) => <line key={'w' + i} x1={32 + i * 25} y1="10" x2={32 + i * 25} y2="130" stroke="#75E5F2" strokeOpacity=".7" strokeDasharray="3 4" />)}
      <text x="20" y="139" fill="#9AA6B2" fontSize="8" fontFamily="monospace">8×8 block grid · shifted second grid</text>
    </svg>
  )
}

function FaceDiagram() {
  const pts = Array.from({ length: 20 }, (_, i) => { const a = (i / 20) * Math.PI * 2; return [120 + Math.cos(a) * 44, 70 + Math.sin(a) * 58] })
  return (
    <svg viewBox="0 0 240 140" className="w-full max-w-[360px]" fill="none" aria-hidden>
      <ellipse cx="120" cy="70" rx="44" ry="58" stroke="#9AA6B2" strokeOpacity=".5" />
      <ellipse cx="120" cy="70" rx="56" ry="64" stroke="#75E5F2" strokeDasharray="3 4" />
      <ellipse cx="104" cy="58" rx="8" ry="4" stroke="#9AA6B2" strokeOpacity=".6" />
      <ellipse cx="136" cy="58" rx="8" ry="4" stroke="#9AA6B2" strokeOpacity=".6" />
      <path d="M120 62v18M108 100q12 7 24 0" stroke="#9AA6B2" strokeOpacity=".6" strokeLinecap="round" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2" fill="#75E5F2" />)}
    </svg>
  )
}

function AnomalyDiagram() {
  return (
    <svg viewBox="0 0 240 140" className="w-full max-w-[360px]" fill="none" aria-hidden>
      <defs><radialGradient id="tc-heat"><stop offset="0" stopColor="#75E5F2" stopOpacity=".45" /><stop offset="1" stopColor="#75E5F2" stopOpacity="0" /></radialGradient></defs>
      <circle cx="165" cy="70" r="46" fill="url(#tc-heat)" />
      {[[40, 40, 26], [40, 100, 26], [95, 70, 28], [165, 40, 22], [165, 100, 26]].map(([x, y, a], i) => {
        const ang = ((i === 3 ? 0 : -28 + (i % 2) * 6) * Math.PI) / 180
        return <g key={i}><line x1={x} y1={y} x2={x + Math.cos(ang) * a} y2={y + Math.sin(ang) * a} stroke={i === 3 ? '#75E5F2' : '#9AA6B2'} strokeOpacity={i === 3 ? 1 : 0.6} strokeWidth="1.5" strokeLinecap="round" /><circle cx={x} cy={y} r="2.5" fill={i === 3 ? '#75E5F2' : '#9AA6B2'} /></g>
      })}
      <text x="20" y="136" fill="#9AA6B2" fontSize="8" fontFamily="monospace">light direction per region · one disagrees</text>
    </svg>
  )
}

const CONCEPTS = [
  { t: 'Metadata Analysis', Art: MetaDiagram, live: true, d: 'Files carry hidden details: the format, pixel dimensions, and sometimes camera, software and date fields. Missing or contradictory details do not prove manipulation, but they tell an investigator where to look first.', limit: 'Metadata is easily removed or rewritten, and social platforms strip it automatically.' },
  { t: 'Pixel-Level Inconsistencies', Art: PixelDiagram, d: 'Every camera leaves a faint noise pattern. When part of an image was added or regenerated, the pattern in that area can differ from the rest of the frame.', limit: 'Resizing and heavy compression flatten the very pattern this relies on.' },
  { t: 'Image Artifacts', Art: ArtifactDiagram, d: 'JPEG compression works on 8×8 blocks. If an image is edited and saved again, parts of it can be compressed on a shifted grid, leaving a trace of the second save.', limit: 'Many harmless edits, like cropping or exposure changes, also leave this trace.' },
  { t: 'Facial Manipulation Indicators', Art: FaceDiagram, d: 'Face replacement is hardest to hide at the boundary. Checks look at how smoothly a face blends into the head, whether landmarks sit in plausible places, and whether skin texture stays consistent.', limit: 'Low resolution, occlusion and extreme angles make these cues unreliable.' },
  { t: 'Visual Anomaly Analysis', Art: AnomalyDiagram, d: 'A real scene obeys physics. Light should fall from a consistent direction and shadows should agree. A region that breaks these rules is worth a closer look.', limit: 'Scenes with several light sources can look inconsistent without being altered.' },
]

export default function TechConcepts({ heading = true }) {
  const [i, setI] = useState(0)
  const c = CONCEPTS[i]
  return (
    <section className="border-t border-line bg-ink px-5 py-28 sm:px-8 md:py-40">
      <div className="mx-auto max-w-[1200px]">
        {heading && (
          <div className="mb-16 max-w-2xl">
            <div className="mb-6 font-mono text-[11px] tracking-[0.22em] text-accent/90">FORENSIC TECHNOLOGY</div>
            <h2 className="font-display text-[clamp(2rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-tight silver-text">The ideas behind the evidence.</h2>
            <p className="mt-6 text-base leading-relaxed text-mute">These are the established concepts of digital media forensics. Only metadata parsing and video frame extraction run for real in this build; the rest are explained here as concepts and are simulated in demo mode.</p>
          </div>
        )}
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.4fr] lg:gap-16">
          <div role="tablist" aria-label="Forensic concepts" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:gap-0 lg:overflow-visible lg:border-t lg:border-line lg:px-0 lg:pb-0">
            {CONCEPTS.map((x, k) => (
              <button key={x.t} role="tab" aria-selected={i === k} onClick={() => setI(k)}
                className={cn('group flex shrink-0 items-baseline gap-4 rounded-full border px-4 py-2.5 text-left transition-colors lg:rounded-none lg:border-0 lg:border-b lg:border-line lg:px-0 lg:py-5', i === k ? 'border-accent/60 text-fg' : 'border-line text-mute hover:text-fg')}>
                <span className={cn('font-mono text-[11px] transition-colors', i === k ? 'text-accent' : 'text-mute')}>0{k + 1}</span>
                <span className="whitespace-nowrap font-display text-[15px] tracking-tight transition-transform duration-300 lg:text-2xl lg:group-hover:translate-x-1">{x.t}</span>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-line bg-[#0D1117] p-6 sm:p-9">
            <AnimatePresence mode="wait">
              <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.3 }}>
                <div className="flex min-h-[170px] items-center justify-center rounded-xl border border-line bg-ink p-5"><c.Art /></div>
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-2xl tracking-tight text-fg">{c.t}</h3>
                  <span className={cn('rounded-full border px-3 py-1 font-mono text-[10px] tracking-widest', c.live ? 'border-accent/50 text-accent' : 'border-line text-mute')}>
                    {c.live ? 'IMPLEMENTED IN THIS BUILD' : 'CONCEPT · SIMULATED IN DEMO'}
                  </span>
                </div>
                <p className="mt-4 text-[15.5px] leading-[1.7] text-mute">{c.d}</p>
                <div className="mt-6 border-t border-line pt-5">
                  <div className="mb-1.5 font-mono text-[10.5px] tracking-widest text-mute">KNOWN LIMIT</div>
                  <p className="text-[14.5px] leading-relaxed text-fg/80">{c.limit}</p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  )
}
