import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import CompareSlider from '../evidence/CompareSlider'
import { PHOTOS } from '../../utils/portrait'
import { cn } from '../../utils/helpers'

const EASE = [0.76, 0, 0.24, 1]

/** Refined frame: thin border, header strip, corner ticks. Always labelled illustrative. */
export function Plate({ label, tag = 'Illustrative', scan = false, className, children, ...rest }) {
  return (
    <div {...rest} className={cn('relative w-full overflow-hidden rounded-lg border border-line bg-ink transition-colors duration-500 hover:border-mute/40', className)}>
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5 font-mono text-[10px] text-mute">
        <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-accent/80" />{label}</span>
        <span>{tag}</span>
      </div>
      <div className="relative">
        {children}
        {scan && <div className="scanline pointer-events-none absolute inset-x-0 h-px bg-accent/50" />}
        {['left-2 top-2 border-l border-t', 'right-2 top-2 border-r border-t', 'bottom-2 left-2 border-b border-l', 'bottom-2 right-2 border-b border-r'].map((c) => (
          <span key={c} className={cn('pointer-events-none absolute z-10 h-2.5 w-2.5 border-accent/50', c)} />
        ))}
      </div>
    </div>
  )
}

/** Masked wipe reveal. The observed wrapper is unclipped so the in-view trigger always fires. */
export function Wipe({ children, className, duration = 1.1 }) {
  return (
    <motion.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-6%' }}>
      <motion.div variants={{ hidden: { clipPath: 'inset(0 0 100% 0)' }, show: { clipPath: 'inset(0 0 0% 0)' } }} transition={{ duration, ease: EASE }} className="h-full w-full">{children}</motion.div>
    </motion.div>
  )
}

/** Photograph that reveals with a masked wipe and a slow settle, under a subtle dark overlay. */
export function RevealImg({ src, alt, position = '50% 50%', className }) {
  return (
    <Wipe className={cn('absolute inset-0', className)}>
      <div className="relative h-full w-full overflow-hidden">
        <motion.img src={src} alt={alt} draggable={false} variants={{ hidden: { scale: 1.08 }, show: { scale: 1 } }} transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
          className="h-full w-full object-cover" style={{ objectPosition: position }} />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-ink/10" />
      </div>
    </Wipe>
  )
}

const tagCls = 'pointer-events-none absolute z-10 rounded-full border border-line bg-ink/80 px-2.5 py-1 font-mono text-[10px] text-mute'

/** AI-generated media: hover to inspect fine skin micro-texture through a loupe. */
export function SkinInspect() {
  const ref = useRef(null)
  const [p, setP] = useState(null)
  const Z = 4, L = 120
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    setP({ x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, w: r.width, h: r.height })
  }
  return (
    <Plate label="Texture & noise inspection" scan>
      <div ref={ref} onMouseMove={move} onMouseLeave={() => setP(null)} className="relative aspect-[5/4] cursor-crosshair overflow-hidden">
        <RevealImg src={PHOTOS.closeup} alt="Close-up portrait photograph showing natural skin texture" position="50% 40%" />
        {[['Forehead · noise', 'left-[31%] top-[9%] h-[15%] w-[20%]'], ['Cheek · micro-texture', 'left-[60%] top-[50%] h-[18%] w-[18%]']].map(([t, c]) => (
          <div key={t} className={cn('pointer-events-none absolute border border-accent/70', c)}>
            <span className="absolute -top-5 left-0 whitespace-nowrap font-mono text-[9px] text-accent">{t}</span>
          </div>
        ))}
        {p && (
          <div className="pointer-events-none absolute z-20 overflow-hidden rounded-full border border-accent/80 shadow-[0_8px_30px_rgba(0,0,0,.6)]"
            style={{ width: L, height: L, left: p.x * p.w - L / 2, top: p.y * p.h - L / 2, backgroundImage: `url(${PHOTOS.closeup})`, backgroundRepeat: 'no-repeat',
              backgroundSize: `${p.w * Z}px ${p.h * Z}px`, backgroundPosition: `${L / 2 - p.x * p.w * Z}px ${L / 2 - p.y * p.h * Z}px` }}>
            <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(117,229,242,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(117,229,242,.18) 1px, transparent 1px)', backgroundSize: '12px 12px' }} />
          </div>
        )}
        <span className={cn(tagCls, 'bottom-3 left-3')}>{p ? 'Micro-texture · 4×' : 'Hover to inspect skin texture'}</span>
      </div>
    </Plate>
  )
}

/** Build a genuine copy-move edit of the street photograph (clearly a demonstration composite). */
function makeEdited(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight
      const c = document.createElement('canvas'); c.width = w; c.height = h
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0)
      const S = { x: 0.29, y: 0.46, w: 0.13, h: 0.3 }, D = { x: 0.66, y: 0.5 }
      const t = document.createElement('canvas'); t.width = Math.round(S.w * w); t.height = Math.round(S.h * h)
      const tc = t.getContext('2d')
      tc.drawImage(img, S.x * w, S.y * h, S.w * w, S.h * h, 0, 0, t.width, t.height)
      tc.globalCompositeOperation = 'destination-in'
      const g = tc.createRadialGradient(t.width / 2, t.height / 2, t.height * 0.12, t.width / 2, t.height / 2, t.height * 0.5)
      g.addColorStop(0, '#000'); g.addColorStop(0.75, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)')
      tc.fillStyle = g; tc.fillRect(0, 0, t.width, t.height)
      ctx.drawImage(t, D.x * w, D.y * h)
      resolve(c.toDataURL('image/jpeg', 0.9))
    }
    img.src = src
  })
}

/** Image manipulation: a copy-move edit versus the original photograph, with the match traced. */
export function CopyMove() {
  const [edited, setEdited] = useState(null)
  const [on, setOn] = useState(false)
  useEffect(() => { makeEdited(PHOTOS.street).then(setEdited) }, [])
  return (
    <Plate label="Original vs edited · copy-move" onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)}>
      <Wipe>
        {edited ? (
          <CompareSlider before={PHOTOS.street} after={edited} beforeLabel="Original" afterLabel="Edited" ratio="4 / 3" initial={78} className="rounded-none">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-500" style={{ opacity: on ? 1 : 0.35 }}>
              <rect x="29" y="46" width="13" height="30" fill="none" stroke="#75E5F2" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <rect x="66" y="50" width="13" height="30" fill="none" stroke="#FF8F7E" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <line x1="42" y1="58" x2="66" y2="62" stroke="#75E5F2" strokeWidth="1" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" className="fx-dash" />
            </svg>
          </CompareSlider>
        ) : <div className="aspect-[4/3] animate-pulse bg-elev" />}
      </Wipe>
      <span className={cn(tagCls, 'bottom-3 left-3')}>{on ? 'Source ↔ duplicate' : 'Drag to compare · hover to trace'}</span>
    </Plate>
  )
}

// Landmark positions measured on the demonstration portrait (960 × 1200 crop).
const LM = {
  jaw: [[360, 450], [358, 520], [368, 590], [385, 650], [420, 705], [470, 745], [520, 745], [565, 715], [595, 665], [612, 600], [612, 540], [600, 490]],
  brow: [[357, 530], [380, 522], [405, 520], [450, 518], [478, 514], [505, 508], [532, 508]],
  eye: [[368, 548], [385, 543], [405, 550], [390, 558], [468, 546], [490, 538], [515, 546], [493, 553]],
  nose: [[440, 560], [432, 600], [426, 628], [412, 640], [430, 642], [450, 640]],
  mouth: [[415, 662], [435, 655], [458, 652], [482, 655], [500, 660], [482, 674], [458, 682], [435, 675]],
}

/** Face manipulation: landmark tracking and blend-boundary inspection laid over a real portrait. */
export function FaceLandmarks() {
  const [on, setOn] = useState(false)
  const { pts, edges } = useMemo(() => {
    const pts = Object.entries(LM).flatMap(([g, a]) => a.map(([x, y]) => [x, y, g]))
    const set = new Set()
    pts.forEach(([x, y], i) => {
      pts.map(([x2, y2], j) => [j, Math.hypot(x - x2, y - y2)]).filter(([j]) => j !== i).sort((a, b) => a[1] - b[1]).slice(0, 2).forEach(([j]) => set.add(i < j ? `${i}-${j}` : `${j}-${i}`))
    })
    return { pts, edges: [...set].map((e) => e.split('-').map(Number)) }
  }, [])
  const seam = LM.jaw.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')
  return (
    <Plate label="Landmarks · blend boundary" scan onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)}>
      <div className="relative aspect-[4/5] w-full">
        <RevealImg src={PHOTOS.portrait} alt="Portrait photograph with facial landmark tracking overlay" position="50% 30%" />
        <svg viewBox="0 0 960 1200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
          <g stroke="#75E5F2" strokeWidth="1" opacity={on ? 0.8 : 0.35} style={{ transition: 'opacity .5s' }}>
            {edges.map(([i, j]) => <line key={`${i}-${j}`} x1={pts[i][0]} y1={pts[i][1]} x2={pts[j][0]} y2={pts[j][1]} />)}
          </g>
          <path d={seam} fill="none" stroke="#FF8F7E" strokeWidth="2.5" strokeDasharray="8 8" className="fx-dash" style={{ opacity: on ? 1 : 0, transition: 'opacity .6s' }} />
          {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.5" fill="#75E5F2" opacity={on ? 1 : 0.7} style={{ transition: 'opacity .4s' }} />)}
        </svg>
        <span className={cn(tagCls, 'bottom-3 left-3')}>{on ? 'Blend seam · landmark drift' : 'Hover to inspect face boundary'}</span>
      </div>
    </Plate>
  )
}

/** Suspicious editing: file metadata audit beside a thumbnail of the file. */
export function EditLog() {
  const rows = [['Software', 'Editor tag present'], ['Compression', 'Double JPEG signature'], ['Quantisation', 'Mismatch · lower-left'], ['Timestamps', 'Modified ≠ captured'], ['Thumbnail', 'Differs from main image']]
  return (
    <Plate label="Edit traces">
      <div className="flex items-center gap-3 border-b border-line/60 px-4 py-3">
        <img src={PHOTOS.street} alt="" className="h-10 w-14 rounded-sm object-cover" />
        <div className="font-mono text-[11px]"><div className="text-fg/90">street-scene.jpg</div><div className="text-mute">1400 × 1050 · JPEG</div></div>
      </div>
      <div className="font-mono text-[11.5px]">
        {rows.map(([k, v], i) => (
          <motion.div key={k} initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.5 }} whileHover={{ backgroundColor: 'rgba(117,229,242,0.05)' }}
            className="flex justify-between border-b border-line/60 px-4 py-3 last:border-0"><span className="text-mute">{k}</span><span className="text-fg/90">{v}</span></motion.div>
        ))}
      </div>
    </Plate>
  )
}

/** Visual inconsistencies: shadow-direction markers over real shadows on a photographed pavement. */
export function LightField() {
  const [on, setOn] = useState(false)
  const arrows = [[22, 70, 18], [48, 78, 18], [74, 62, 18]]
  return (
    <Plate label="Shadow directions" onMouseEnter={() => setOn(true)} onMouseLeave={() => setOn(false)}>
      <div className="relative aspect-[8/5] w-full overflow-hidden">
        <Wipe className="absolute inset-0"><div className="relative h-full w-full overflow-hidden">
          <img src={PHOTOS.street} alt="Street photograph with cast shadows on the pavement" draggable={false} className="absolute h-[190%] w-[190%] max-w-none object-cover" style={{ left: '-12%', top: '-58%' }} />
          <div className="absolute inset-0 bg-ink/25" />
        </div></Wipe>
        <svg viewBox="0 0 100 62.5" className="absolute inset-0 h-full w-full">
          {arrows.map(([x, y, a], i) => {
            const bad = i === 2, ang = (((bad && on ? 62 : a) * Math.PI) / 180)
            const x2 = x + Math.cos(ang) * 14, y2 = y * 0.625 + Math.sin(ang) * 9
            return <line key={i} x1={x} y1={y * 0.625} x2={x2} y2={y2} stroke={bad && on ? '#FF8F7E' : '#75E5F2'} strokeWidth="0.9" strokeLinecap="round" style={{ transition: 'all .7s cubic-bezier(.16,1,.3,1)' }} />
          })}
          {arrows.map(([x, y], i) => <circle key={`d${i}`} cx={x} cy={y * 0.625} r="1.1" fill="#F5F7FA" />)}
        </svg>
        <span className={cn(tagCls, 'bottom-3 left-3')}>{on ? 'One shadow direction disagrees' : 'Hover to compare shadow directions'}</span>
      </div>
    </Plate>
  )
}

/** Video: frames sampled from a photographed street scene, with a per-frame difference graph. */
export function FrameStrip() {
  const diff = [8, 11, 9, 12, 10, 46, 13, 9, 11, 10]
  return (
    <Plate label="Frame-to-frame comparison" className="max-w-xl">
      <div className="p-4">
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10 sm:gap-1">
          {diff.map((d, i) => {
            const jump = d > 30
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className={cn('relative aspect-[3/4] overflow-hidden rounded-[3px] border', jump ? 'border-bad/70' : 'border-line')}
                style={{ backgroundImage: `url(${PHOTOS.street})`, backgroundSize: '320% auto', backgroundPosition: jump ? '8% 70%' : `${28 + i * 2.2}% 58%` }}>
                <span className={cn('absolute inset-1.5 border', jump ? 'border-bad/70' : 'border-accent/40')} />
                <span className="absolute bottom-0.5 left-1 font-mono text-[8px] text-fg/80 drop-shadow">{i + 1}</span>
              </motion.div>
            )
          })}
        </div>
        <div className="mt-3 flex h-14 items-end gap-1">
          {diff.map((d, i) => (
            <motion.div key={i} initial={{ height: 0 }} whileInView={{ height: `${Math.min(100, d * 2)}%` }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.05, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className={cn('flex-1 rounded-sm', d > 30 ? 'bg-bad/80' : 'bg-accent/40')} />
          ))}
        </div>
        <div className="mt-2 flex justify-between font-mono text-[10px] text-mute"><span>Temporal difference</span><span>Discontinuity at frame 6</span></div>
      </div>
    </Plate>
  )
}
