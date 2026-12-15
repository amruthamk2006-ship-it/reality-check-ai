import { motion, useReducedMotion } from 'framer-motion'
import { cn } from '../../utils/helpers'

const EASE = [0.16, 1, 0.3, 1]

/** Technical plate: thin border, masked reveal on entry. The observed wrapper is never clipped. */
function Plate({ children, className }) {
  const reduce = useReducedMotion()
  return (
    <motion.div initial={reduce ? false : 'hidden'} whileInView="show" viewport={{ once: true, margin: '-8% 0px' }} className={cn('group/art relative', className)}>
      <motion.div variants={{ hidden: { clipPath: 'inset(0 0 100% 0)' }, show: { clipPath: 'inset(0 0 0% 0)' } }} transition={{ duration: 1.1, ease: EASE }}
        className="absolute inset-0 flex items-center justify-center overflow-hidden rounded-sm border border-line bg-ink p-6 transition-colors duration-500 group-hover/art:border-mute/40 sm:p-10">
        {children}
      </motion.div>
    </motion.div>
  )
}

/* ───────── schematic illustrations (no photographs) ───────── */
function GridArt() {
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
      {Array.from({ length: 60 }, (_, i) => {
        const c = i % 10, r = Math.floor(i / 10)
        const hot = (c === 6 || c === 7) && (r === 2 || r === 3)
        return <rect key={i} x={c * 20 + 3} y={r * 20 + 3} width={14} height={14} rx={1.5} strokeWidth={1}
          className={hot ? 'fill-accent/20 stroke-accent transition-all duration-500 group-hover/art:fill-accent/45' : 'fill-white/[0.025] stroke-line transition-colors duration-500 group-hover/art:stroke-mute/40'} />
      })}
    </svg>
  )
}

function FaceArt() {
  const pts = Array.from({ length: 18 }, (_, i) => { const a = (i / 18) * Math.PI * 2; return [100 + Math.cos(a) * 34, 60 + Math.sin(a) * 46] })
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" fill="none" aria-hidden>
      <ellipse cx="100" cy="60" rx="34" ry="46" className="stroke-mute/50" strokeWidth="1" />
      <ellipse cx="100" cy="60" rx="44" ry="54" className="fx-dash stroke-accent/70 transition-opacity duration-500 group-hover/art:stroke-accent" strokeWidth="1" />
      <ellipse cx="88" cy="50" rx="6" ry="3" className="stroke-mute/60" strokeWidth="1" />
      <ellipse cx="112" cy="50" rx="6" ry="3" className="stroke-mute/60" strokeWidth="1" />
      <path d="M100 54v14M92 82q8 5 16 0" className="stroke-mute/60" strokeWidth="1" strokeLinecap="round" />
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.8" className="fill-accent/80" />)}
    </svg>
  )
}

function SpectrumArt() {
  return (
    <svg viewBox="0 0 200 120" className="h-full w-full" aria-hidden>
      {[14, 26, 38, 50].map((r) => <circle key={r} cx="100" cy="60" r={r} fill="none" className="stroke-line" strokeWidth="1" />)}
      {Array.from({ length: 56 }, (_, i) => {
        const a = (i / 56) * Math.PI * 2
        const peak = i % 14 === 0
        const len = peak ? 54 : 20 + ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 22
        return <line key={i} x1={100 + Math.cos(a) * 8} y1={60 + Math.sin(a) * 8} x2={100 + Math.cos(a) * len} y2={60 + Math.sin(a) * len}
          className={peak ? 'stroke-accent' : 'stroke-mute/35 transition-colors duration-500 group-hover/art:stroke-mute/60'} strokeWidth={peak ? 1.4 : 1} strokeLinecap="round" />
      })}
    </svg>
  )
}

function FramesArt() {
  return (
    <svg viewBox="0 0 640 120" className="h-full w-full" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={4 + i * 79} y="8" width="70" height="62" rx="2" strokeWidth="1"
          className={i === 3 ? 'fill-accent/15 stroke-accent' : 'fill-white/[0.025] stroke-line transition-colors duration-500 group-hover/art:stroke-mute/40'} />
      ))}
      <line x1="4" y1="94" x2="636" y2="94" className="stroke-line" strokeWidth="1" />
      {Array.from({ length: 64 }, (_, i) => <line key={i} x1={4 + i * 10.04} y1={i % 8 === 0 ? 86 : 90} x2={4 + i * 10.04} y2={i % 8 === 0 ? 102 : 98} className="stroke-mute/40" strokeWidth="1" />)}
      <g className="transition-transform duration-[900ms] ease-out group-hover/art:translate-x-[237px]">
        <line x1="115" y1="74" x2="115" y2="114" className="stroke-accent" strokeWidth="1.5" />
        <circle cx="115" cy="74" r="3.5" className="fill-accent" />
      </g>
    </svg>
  )
}

const Copy = ({ n, title, children, className }) => (
  <div className={className}>
    <h3 className="font-display text-[clamp(1.7rem,3vw,2.5rem)] font-semibold leading-[1.05] tracking-tight text-fg">
      <span className="mr-3 align-middle font-mono text-[12px] font-normal tracking-widest text-accent">{n}</span>{title}
    </h3>
    <div className="mt-5 max-w-[30rem] text-[15.5px] leading-[1.7] text-mute">{children}</div>
  </div>
)

function ImageForensics() {
  return (
    <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-14">
      <Plate className="aspect-[16/10] lg:col-span-8"><div className="h-full w-full max-w-[640px]"><GridArt /></div></Plate>
      <Copy n="01" title="Image Forensics" className="lg:col-span-4 lg:pb-2">
        <p>Edits and generation leave traces in the pixels: noise that changes from one area to the next, compression blocks that do not line up, textures that are too smooth.</p>
        <p className="mt-4 text-fg/80">Format, dimensions and EXIF metadata are read for real. Region scoring is a labelled simulation until trained models are connected.</p>
      </Copy>
    </div>
  )
}

function Deepfake() {
  return (
    <div>
      <Plate className="aspect-[4/5]"><div className="h-full w-full max-w-[340px]"><FaceArt /></div></Plate>
      <Copy n="02" title="Deepfake Detection" className="mt-8">
        <p>Face replacement is hardest to hide at the edges. Checks look at how a face blends into the head, where its landmarks sit, and whether skin texture stays consistent.</p>
        <p className="mt-4 text-fg/80">In this build the result is a simulation; trained face models are planned.</p>
      </Copy>
    </div>
  )
}

function Generated() {
  return (
    <div>
      <Plate className="aspect-[4/3]"><div className="h-full w-full max-w-[420px]"><SpectrumArt /></div></Plate>
      <Copy n="03" title="AI-Generated Media Detection" className="mt-8">
        <p>Natural images show pores, fine grain and uneven noise. Synthetic images tend to be smoother or more regular at that scale, and often carry statistical patterns in the frequency domain.</p>
        <p className="mt-4 text-fg/80">Scores are simulated in demo mode; no trained model is bundled.</p>
      </Copy>
    </div>
  )
}

function VideoAnalysis() {
  return (
    <div>
      <div className="grid items-end gap-8 lg:grid-cols-12">
        <Copy n="04" title="Video Analysis" className="lg:col-span-5">
          <p>A video is a sequence of still frames. Sampling them lets each one be inspected on its own and compared with its neighbours, where sudden shifts in texture or lighting can show up.</p>
        </Copy>
        <p className="max-w-md text-[15.5px] leading-[1.7] text-fg/80 lg:col-span-5 lg:col-start-8 lg:pb-1">Frame extraction from MP4 and MOV files works in this build. Scoring across time is planned.</p>
      </div>
      <Plate className="mt-12 aspect-[16/6] sm:aspect-[21/7]"><div className="h-full w-full max-w-[900px]"><FramesArt /></div></Plate>
    </div>
  )
}

export default function Capabilities() {
  return (
    <section className="border-t border-line bg-[#0D1117] px-5 py-28 sm:px-8 md:py-40">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-20 grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <div className="mb-6 font-mono text-[11px] tracking-[0.22em] text-accent/90">DETECTION CAPABILITIES</div>
            <h2 className="font-display text-[clamp(2.2rem,5vw,4.2rem)] font-semibold leading-[1.02] tracking-tight silver-text">Four ways to examine a file.</h2>
          </div>
          <p className="max-w-sm text-base leading-relaxed text-mute md:col-span-4 md:col-start-9">Each capability states what actually runs in this build, so nothing here reads as more than it is.</p>
        </div>

        <div className="space-y-28 md:space-y-40">
          <ImageForensics />
          <div className="grid gap-20 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-5"><Deepfake /></div>
            <div className="lg:col-span-6 lg:col-start-7 lg:mt-40"><Generated /></div>
          </div>
          <VideoAnalysis />
        </div>

        <p className="mt-24 border-t border-line pt-5 text-[12px] leading-relaxed text-mute">Illustrations are schematic and for explanation only; they are not detection output.</p>
      </div>
    </section>
  )
}
