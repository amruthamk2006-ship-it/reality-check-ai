import { forwardRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowUpRight, FlaskConical, X, CheckCircle2, AlertTriangle, Info } from 'lucide-react'
import { STATUS } from '../../data/demo'
import { cn } from '../../utils/helpers'
import { useApp } from '../../context/AppContext'

export function Logo({ className = '', size = 22, withText = true }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
        <path d="M5 11V8a3 3 0 0 1 3-3h3M21 5h3a3 3 0 0 1 3 3v3M27 21v3a3 3 0 0 1-3 3h-3M11 27H8a3 3 0 0 1-3-3v-3" stroke="#F5F7FA" strokeWidth="2" strokeLinecap="round" />
        <path d="M9 16h14" stroke="#75E5F2" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {withText && <span className="font-display text-[15px] font-semibold tracking-tight"><span className="silver-text">RealityCheck</span><span className="ml-1 text-mute">AI</span></span>}
    </span>
  )
}

const variants = {
  primary: 'bg-fg text-ink hover:bg-white hover:shadow-[0_0_0_4px_rgba(245,247,250,.08)]',
  accent: 'bg-accent text-ink hover:brightness-110',
  secondary: 'border border-line bg-white/[0.02] text-fg hover:border-mute/50 hover:bg-white/[0.05]',
  ghost: 'text-mute hover:text-fg',
  danger: 'border border-bad/30 text-bad hover:bg-bad/10',
}
const sizes = { sm: 'h-9 px-3.5 text-[13px]', md: 'h-10 px-5 text-sm', lg: 'h-11 px-6 text-sm' }

export const Button = forwardRef(function Button({ to, href, variant = 'primary', size = 'md', arrow, className, children, ...rest }, ref) {
  const cls = cn('group inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors duration-300 ease-out disabled:opacity-40 disabled:pointer-events-none hover:scale-[1.02] active:scale-[.97] whitespace-nowrap', variants[variant], sizes[size], className)
  const inner = <>{children}{arrow && <ArrowUpRight size={15} className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}</>
  if (to) return <Link ref={ref} to={to} className={cls} {...rest}>{inner}</Link>
  if (href) return <a ref={ref} href={href} className={cls} {...rest}>{inner}</a>
  return <button ref={ref} className={cls} {...rest}>{inner}</button>
})

export function Reveal({ children, delay = 0, y = 14, className, as = 'div', once = true }) {
  const reduce = useReducedMotion()
  const M = motion[as]
  return (
    <M className={className} initial={reduce ? false : { opacity: 0, y }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '-12% 0px' }} transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}>
      {children}
    </M>
  )
}

/** Masked word-by-word headline reveal. */
export function SplitHeading({ text, className, delay = 0, as = 'h1', inView = false }) {
  const reduce = useReducedMotion()
  const Tag = motion[as]
  const lines = text.split('\n')
  return (
    <Tag className={className} aria-label={text.replace('\n', ' ')}>
      {lines.map((line, li) => (
        <span key={li} className="block" aria-hidden>
          {line.split(' ').map((w, i) => (
            <span key={i} className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]">
              <motion.span className="inline-block"
                initial={reduce ? false : { y: '110%' }}
                {...(inView ? { whileInView: { y: 0 }, viewport: { once: true, margin: '-10% 0px' } } : { animate: { y: 0 } })}
                transition={{ duration: 1, delay: delay + (li * 4 + i) * 0.07, ease: [0.16, 1, 0.3, 1] }}>
                {w}&nbsp;
              </motion.span>
            </span>
          ))}
        </span>
      ))}
    </Tag>
  )
}

export function StatusBadge({ status, className }) {
  const s = STATUS[status] || STATUS.inconclusive
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium tracking-wide', s.cls, className)}>
      <span className={cn('h-1.5 w-1.5 rounded-full', s.dot)} />{s.label}
    </span>
  )
}

export function ModuleBadge({ status }) {
  const map = { clear: ['Clear', 'text-ok border-ok/30 bg-ok/10'], flagged: ['Flagged', 'text-bad border-bad/30 bg-bad/10'], uncertain: ['Uncertain', 'text-warn border-warn/30 bg-warn/10'] }
  const [l, c] = map[status] || map.uncertain
  return <span className={cn('rounded-full border px-2 py-0.5 text-[11px] font-medium', c)}>{l}</span>
}

export function SimBadge({ className, children = 'Demo · simulated' }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full border border-warn/30 bg-warn/10 px-2.5 py-1 text-[11px] font-medium text-warn', className)}>
      <FlaskConical size={11} />{children}
    </span>
  )
}

export function SimBanner({ className, children }) {
  return (
    <div className={cn('flex items-start gap-3 rounded-xl border border-warn/25 bg-warn/[0.06] px-4 py-3 text-[13px] leading-relaxed text-warn/90', className)}>
      <FlaskConical size={16} className="mt-0.5 shrink-0" />
      <div>{children || <><strong className="font-medium">Demonstration mode.</strong> These results are produced by a local simulator to illustrate the interface. They are not a genuine AI detection.</>}</div>
    </div>
  )
}

export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    if (!open) return
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[100] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm" onClick={onClose} />
          <motion.div role="dialog" aria-modal="true" aria-label={title}
            className={cn('relative max-h-[88vh] w-full overflow-auto rounded-xl border border-line bg-card p-6 shadow-xl sm:p-8', wide ? 'max-w-3xl' : 'max-w-lg')}
            initial={{ opacity: 0, y: 24, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
            <div className="mb-5 flex items-start justify-between gap-4">
              <h3 className="font-display text-xl font-medium tracking-tight">{title}</h3>
              <button onClick={onClose} aria-label="Close" className="rounded-full p-1.5 text-mute transition hover:bg-white/5 hover:text-fg"><X size={18} /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Skeleton({ className }) {
  return <div className={cn('animate-pulse rounded-lg bg-elev', className)} />
}

export function Tabs({ tabs, value, onChange, className }) {
  return (
    <div role="tablist" className={cn('inline-flex rounded-lg border border-line bg-base p-1', className)}>
      {tabs.map((t) => (
        <button key={t.value} role="tab" aria-selected={value === t.value} onClick={() => onChange(t.value)}
          className={cn('relative inline-flex items-center gap-2 rounded-md px-4 py-1.5 text-[13px] transition-colors', value === t.value ? 'text-ink' : 'text-mute hover:text-fg')}>
          {value === t.value && <motion.span layoutId={`tab-${tabs[0].value}`} className="absolute inset-0 rounded-md bg-fg" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
          <span className="relative z-10 inline-flex items-center gap-2">{t.icon}{t.label}</span>
        </button>
      ))}
    </div>
  )
}

export function Toasts() {
  const { toasts } = useApp()
  const icons = { success: CheckCircle2, error: AlertTriangle, info: Info }
  return (
    <div className="no-print pointer-events-none fixed bottom-5 right-5 z-[120] flex flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => {
          const I = icons[t.tone] || Info
          return (
            <motion.div key={t.id} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}
              className="pointer-events-auto flex max-w-sm items-center gap-3 rounded-xl border border-line bg-elev px-4 py-3 text-[13px] shadow-xl">
              <I size={16} className={t.tone === 'error' ? 'text-bad' : t.tone === 'success' ? 'text-ok' : 'text-accent'} />{t.message}
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}

export function EmptyState({ icon, title, body, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-line px-6 py-16 text-center">
      <div className="mb-4 text-mute">{icon}</div>
      <h3 className="font-display text-lg font-medium">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm text-mute">{body}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
