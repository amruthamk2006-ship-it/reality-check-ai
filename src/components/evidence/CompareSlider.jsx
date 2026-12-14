import { useCallback, useRef, useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { cn } from '../../utils/helpers'

/** Before/after slider. `children` is rendered on top of both layers (e.g. region overlay). */
export default function CompareSlider({ before, after, beforeLabel = 'Original', afterLabel = 'Analysis', ratio = '4 / 5', className, children, initial = 52, fit = 'cover' }) {
  const ref = useRef(null)
  const [pos, setPos] = useState(initial)
  const dragging = useRef(false)

  const move = useCallback((clientX) => {
    const r = ref.current.getBoundingClientRect()
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }, [])

  const onDown = (e) => { dragging.current = true; e.currentTarget.setPointerCapture(e.pointerId); move(e.clientX) }
  const onMove = (e) => { if (dragging.current) move(e.clientX) }
  const onUp = () => { dragging.current = false }
  const onKey = (e) => {
    if (e.key === 'ArrowLeft') setPos((p) => Math.max(0, p - 4))
    if (e.key === 'ArrowRight') setPos((p) => Math.min(100, p + 4))
    if (e.key === 'Home') setPos(0)
    if (e.key === 'End') setPos(100)
  }
  const fitCls = fit === 'contain' ? 'object-contain' : 'object-cover'

  return (
    <div ref={ref} style={{ aspectRatio: ratio }} className={cn('relative select-none overflow-hidden rounded-xl bg-ink touch-pan-y', className)}
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
      <img src={before} alt={beforeLabel} draggable={false} className={cn('absolute inset-0 h-full w-full', fitCls)} />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
        <img src={after} alt={afterLabel} draggable={false} className={cn('absolute inset-0 h-full w-full', fitCls)} />
      </div>
      {children}
      <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 font-mono text-[10px] tracking-widest backdrop-blur">{beforeLabel}</span>
      <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-ink/70 px-2.5 py-1 font-mono text-[10px] tracking-widest text-accent backdrop-blur">{afterLabel}</span>
      <div role="slider" tabIndex={0} aria-label="Comparison position" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(pos)} onKeyDown={onKey}
        className="absolute inset-y-0 z-10 -ml-px w-px cursor-ew-resize bg-fg/90" style={{ left: `${pos}%` }}>
        <span className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-fg/70 bg-ink/80 text-fg shadow-xl backdrop-blur">
          <MoveHorizontal size={16} />
        </span>
      </div>
    </div>
  )
}
