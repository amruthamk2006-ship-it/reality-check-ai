import { cn } from '../../utils/helpers'

const SEV = { high: '#FF8F7E', medium: '#E8C46E', low: '#75E5F2' }

/** Boxes are positioned in percentages so they follow any image size. */
export default function RegionOverlay({ regions, activeId, onSelect, labels = true, className }) {
  return (
    <div className={cn('absolute inset-0', className)}>
      {regions.map((r) => {
        const active = activeId === r.id
        const c = SEV[r.severity] || SEV.low
        return (
          <button key={r.id} type="button" onClick={(e) => { e.stopPropagation(); onSelect?.(r.id) }} onPointerDown={(e) => e.stopPropagation()}
            aria-label={`${r.id}: ${r.label || r.type}`} aria-pressed={active}
            className="group absolute rounded-[3px] transition-all duration-300"
            style={{ left: `${r.x * 100}%`, top: `${r.y * 100}%`, width: `${r.w * 100}%`, height: `${r.h * 100}%`, border: `1.5px ${active ? 'solid' : 'dashed'} ${c}`, background: active ? `${c}22` : 'transparent', boxShadow: active ? `0 0 0 1px ${c}55` : 'none' }}>
            {labels && (
              <span className="absolute -top-[22px] left-[-1.5px] whitespace-nowrap rounded-sm px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-ink" style={{ background: c }}>
                {r.id}{active ? ` · ${r.type}` : ''}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
