import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertTriangle, Check, Loader2, RotateCcw } from 'lucide-react'
import { Button, SimBanner } from '../components/common/ui'
import { useApp } from '../context/AppContext'
import { STAGES } from '../data/demo'
import { analyzeMedia } from '../services/analysisService'
import { USE_DEMO } from '../services/api'
import { cn } from '../utils/helpers'

export default function AnalysisProgress() {
  const { media, addResult } = useApp()
  const nav = useNavigate()
  const [p, setP] = useState({ stage: 0, progress: 0, message: STAGES[0].msg })
  const [error, setError] = useState(null)
  const ctl = useRef(null)

  const run = useCallback(async () => {
    if (!media) return
    ctl.current?.abort()
    const c = new AbortController(); ctl.current = c
    setError(null); setP({ stage: 0, progress: 0, message: STAGES[0].msg })
    try {
      const r = await analyzeMedia(media, { signal: c.signal, onProgress: (x) => setP(x) })
      if (c.signal.aborted) return
      addResult(r)
      setTimeout(() => nav(`/app/results/${r.id}`, { replace: true }), 450)
    } catch (e) {
      if (e.name === 'AbortError') return
      setError(e.message || 'The analysis could not be completed.')
    }
  }, [media, addResult, nav])

  useEffect(() => { run(); return () => ctl.current?.abort() }, [run])

  if (!media) return (
    <div className="mx-auto max-w-md py-20 text-center"><h2 className="font-display text-2xl">No media to analyse</h2><p className="mt-2 text-sm text-mute">Upload an image or video first.</p><Button to="/app/upload" className="mt-6">Go to upload</Button></div>
  )

  const done = p.progress >= 100
  const src = media.kind === 'image' ? media.url : media.thumb

  return (
    <div className="mx-auto grid max-w-[1100px] gap-6 lg:grid-cols-[1.25fr_1fr]">
      <div className="space-y-4">
        <div className="panel relative grid min-h-[380px] place-items-center overflow-hidden bg-ink p-4">
          {src && <img src={src} alt="Media under analysis" className={cn('max-h-[480px] max-w-full rounded-md object-contain transition-all duration-1000', error ? 'opacity-30 grayscale' : 'opacity-90')} style={{ filter: error ? undefined : `saturate(${1 - p.progress / 220}) contrast(${1 + p.progress / 500})` }} />}
          {!error && !done && (
            <div className="pointer-events-none absolute inset-4">
              <div className="scanline absolute inset-x-0 h-px bg-accent" />
              <div className="absolute inset-0" style={{ backgroundImage: 'linear-gradient(rgba(117,229,242,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(117,229,242,.05) 1px,transparent 1px)', backgroundSize: '36px 36px' }} />
            </div>)}
          <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between font-mono text-[10px] tracking-widest text-mute"><span className="truncate">{media.name}</span><span>{Math.round(p.progress)}%</span></div>
        </div>
        <div className="h-[3px] overflow-hidden rounded bg-line"><motion.div className="h-full bg-accent" animate={{ width: `${p.progress}%` }} transition={{ ease: 'linear', duration: 0.15 }} /></div>
        <div className="min-h-[22px] font-mono text-xs text-mute" aria-live="polite">{error ? '' : done ? 'Analysis complete. Opening results…' : p.message}</div>
      </div>

      <div className="space-y-4">
        {USE_DEMO && <SimBanner><strong className="font-medium">Simulated analysis.</strong> No backend is connected, so this run is a local simulation for demonstration.</SimBanner>}
        {error ? (
          <div role="alert" className="rounded-xl border border-bad/30 bg-bad/10 p-6">
            <AlertTriangle className="mb-3 text-bad" />
            <h3 className="font-display text-lg">Analysis failed</h3>
            <p className="mt-1.5 text-sm text-bad/90">{error}</p>
            <div className="mt-5 flex gap-3"><Button onClick={run} size="sm"><RotateCcw size={13} />Retry</Button><Button to="/app/upload" variant="secondary" size="sm">Change file</Button></div>
          </div>
        ) : (
          <ol className="panel divide-y divide-line/60">
            {STAGES.map((s, i) => {
              const state = done || i < p.stage ? 'done' : i === p.stage ? 'active' : 'wait'
              return (
                <li key={s.key} className={cn('flex items-center gap-4 px-5 py-4 text-sm transition-colors', state === 'wait' ? 'text-mute/60' : 'text-fg')}>
                  <span className={cn('grid h-6 w-6 place-items-center rounded-full border text-[10px]', state === 'done' ? 'border-ok/50 bg-ok/10 text-ok' : state === 'active' ? 'border-accent text-accent' : 'border-line')}>
                    {state === 'done' ? <Check size={13} /> : state === 'active' ? <Loader2 size={13} className="animate-spin" /> : i + 1}
                  </span>
                  {s.label}
                </li>)
            })}
          </ol>)}
        {!error && !done && <Link to="/app/upload" className="inline-block text-xs text-mute underline-offset-4 hover:text-fg hover:underline">Cancel and go back</Link>}
      </div>
    </div>
  )
}
