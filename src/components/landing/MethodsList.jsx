import { ICONS as Icons } from '../../utils/icons'
import { MODULES } from '../../data/demo'
import { Reveal } from '../common/ui'

/** "Explain detection": what each technique checks and where it fails. */
export default function MethodsList() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {MODULES.map((m, i) => {
        const I = Icons[m.icon]
        return (
          <Reveal key={m.key} delay={i * 0.05} y={16} className={`panel lift p-7 ${i === 4 ? 'md:col-span-2' : ''}`}>
            <div className="mb-5 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-full border border-line text-accent"><I size={18} strokeWidth={1.5} /></span>
              <div><h3 className="font-display text-lg tracking-tight">{m.title}</h3><div className="text-xs text-mute">{m.short}</div></div></div>
            <div className="eyebrow mb-1.5">What it checks</div>
            <p className="mb-5 text-sm leading-relaxed text-fg/85">{m.checks}</p>
            <div className="eyebrow mb-1.5 !text-warn/80">Limitations</div>
            <p className="text-sm leading-relaxed text-mute">{m.limits}</p>
          </Reveal>
        )
      })}
    </div>
  )
}
