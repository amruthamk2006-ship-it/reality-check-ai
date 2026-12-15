import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import CompareSlider from '../evidence/CompareSlider'
import RegionOverlay from '../evidence/RegionOverlay'
import { PHOTOS } from '../../utils/portrait'
import { cn } from '../../utils/helpers'

// Source patch and its duplicate (normalised coordinates on the photograph).
const SRC = { x: 0.29, y: 0.46, w: 0.13, h: 0.3 }
const DST = { x: 0.66, y: 0.5, w: 0.13, h: 0.3 }

const REGIONS = [
  { id: 'A', ...SRC, type: 'Source patch', severity: 'low', label: 'Region that was copied', explanation: 'In this staged example, this patch of the street scene was copied. It is shown in the original so the match can be traced.' },
  { id: 'B', ...DST, type: 'Duplicate', severity: 'high', label: 'Pasted duplicate', explanation: 'The altered version carries a feathered copy of region A here. Matching texture in two distant places is a classic sign of a copy-move edit.' },
  { id: 'C', x: 0.62, y: 0.46, w: 0.21, h: 0.38, type: 'Edge blend', severity: 'medium', label: 'Blended edge', explanation: 'A soft edge around a pasted patch can differ from the sharpness of the surrounding photograph.' },
]

/** Generates the illustrative altered image in the browser by cloning a patch of the photograph. */
function makeAltered(src) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight
      const c = document.createElement('canvas'); c.width = w; c.height = h
      const ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0)
      const t = document.createElement('canvas'); t.width = Math.round(SRC.w * w); t.height = Math.round(SRC.h * h)
      const tc = t.getContext('2d')
      tc.drawImage(img, SRC.x * w, SRC.y * h, SRC.w * w, SRC.h * h, 0, 0, t.width, t.height)
      tc.globalCompositeOperation = 'destination-in'
      const g = tc.createRadialGradient(t.width / 2, t.height / 2, t.height * 0.12, t.width / 2, t.height / 2, t.height * 0.5)
      g.addColorStop(0, '#000'); g.addColorStop(0.75, 'rgba(0,0,0,.9)'); g.addColorStop(1, 'rgba(0,0,0,0)')
      tc.fillStyle = g; tc.fillRect(0, 0, t.width, t.height)
      ctx.drawImage(t, DST.x * w, DST.y * h)
      resolve(c.toDataURL('image/jpeg', 0.9))
    }
    img.onerror = reject
    img.src = src
  })
}

export default function Visualization() {
  const reduce = useReducedMotion()
  const [altered, setAltered] = useState(null)
  const [failed, setFailed] = useState(false)
  const [active, setActive] = useState('B')
  const [showRegions, setShowRegions] = useState(true)
  useEffect(() => { makeAltered(PHOTOS.street).then(setAltered).catch(() => setFailed(true)) }, [])
  const r = REGIONS.find((x) => x.id === active)

  return (
    <section className="border-t border-line bg-ink px-5 py-28 sm:px-8 md:py-40">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-14 max-w-2xl">
          <div className="mb-6 flex flex-wrap items-center gap-4">
            <span className="font-mono text-[11px] tracking-[0.22em] text-accent/90">FORENSIC VISUALIZATION</span>
            <span className="rounded-full border border-line px-3 py-1 font-mono text-[10px] tracking-widest text-mute">ILLUSTRATIVE DEMONSTRATION</span>
          </div>
          <h2 className="font-display text-[clamp(2rem,4.2vw,3.4rem)] font-semibold leading-[1.06] tracking-tight silver-text">Spot the edit that the eye misses.</h2>
          <p className="mt-6 text-base leading-relaxed text-mute">Drag the divider to compare an original photograph with a staged edited copy. This is a teaching example: the edit was made in your browser and no detection model is running.</p>
        </div>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="overflow-hidden rounded-2xl border border-line bg-[#0D1117]">
          <div className="flex items-center justify-between border-b border-line px-4 py-3 font-mono text-[10.5px] text-mute sm:px-6">
            <span className="flex items-center gap-2"><span className="h-1.5 w-1.5 rounded-full bg-accent/80" />Forensic workspace · copy-move example</span>
            <label className="flex cursor-pointer items-center gap-2.5 select-none">
              <span>Regions</span>
              <button type="button" role="switch" aria-checked={showRegions} onClick={() => setShowRegions((s) => !s)}
                className={cn('relative h-5 w-9 rounded-full border transition-colors', showRegions ? 'border-accent/60 bg-accent/20' : 'border-line bg-ink')}>
                <span className={cn('absolute top-0.5 h-3.5 w-3.5 rounded-full transition-all', showRegions ? 'left-[18px] bg-accent' : 'left-0.5 bg-mute')} />
              </button>
            </label>
          </div>

          <div className="grid lg:grid-cols-[1.55fr_1fr]">
            <div className="relative bg-ink">
              {altered ? (
                <CompareSlider before={PHOTOS.street} after={altered} beforeLabel="Original" afterLabel="Edited copy" ratio="4 / 3" initial={80} className="rounded-none">
                  {showRegions && <RegionOverlay regions={REGIONS} activeId={active} onSelect={setActive} />}
                </CompareSlider>
              ) : (
                <div className="grid aspect-[4/3] place-items-center text-sm text-mute">
                  {failed ? 'The example image could not be loaded.' : <div className="h-px w-24 animate-pulse bg-accent/60" />}
                </div>
              )}
            </div>

            <div className="flex flex-col border-t border-line p-6 sm:p-8 lg:border-l lg:border-t-0">
              <div className="mb-5 font-mono text-[10.5px] tracking-widest text-mute">ANNOTATIONS</div>
              <div className="flex flex-wrap gap-2">
                {REGIONS.map((g) => (
                  <button key={g.id} onClick={() => setActive(g.id)} aria-pressed={active === g.id}
                    className={cn('rounded-full border px-4 py-1.5 font-mono text-[11px] transition-colors', active === g.id ? 'border-accent text-accent' : 'border-line text-mute hover:text-fg')}>{g.id}</button>
                ))}
              </div>
              <div className="mt-6 min-h-[170px]">
                <AnimatePresence mode="wait">
                  <motion.div key={active} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                    <div className="font-display text-xl tracking-tight text-fg">{r.label}</div>
                    <div className="mt-1.5 font-mono text-[11px] tracking-wide text-accent/90">{r.type}</div>
                    <p className="mt-4 text-[14.5px] leading-relaxed text-mute">{r.explanation}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <p className="mt-auto border-t border-line pt-5 text-[12.5px] leading-relaxed text-mute">
                Illustrative only. These annotations describe a staged edit, not output from a trained model or real forensic evidence.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
