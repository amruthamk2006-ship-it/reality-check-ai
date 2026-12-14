import { useNavigate, useParams } from 'react-router-dom'
import { Download, FileText, Microscope, Plus, Info } from 'lucide-react'
import { ICONS as Icons } from '../utils/icons'
import { Button, ModuleBadge, Reveal, SimBanner, StatusBadge } from '../components/common/ui'
import RegionOverlay from '../components/evidence/RegionOverlay'
import { useApp } from '../context/AppContext'
import { STATUS, MODULES } from '../data/demo'
import { downloadPdf } from '../services/reportService'
import { fmtBytes, fmtDate } from '../utils/helpers'
import { NotFound } from './Report'

export default function Results() {
  const { id } = useParams()
  const { getResult, mediaSrc, toast } = useApp()
  const nav = useNavigate()
  const r = getResult(id)
  if (!r) return <NotFound />
  const src = mediaSrc(r)
  const st = STATUS[r.overall]
  const dl = () => { try { downloadPdf(r, src); toast('PDF report downloaded', 'success') } catch { toast('Could not create the PDF', 'error') } }
  const types = [...new Set(r.regions.map((x) => x.type))]

  return (
    <div className="mx-auto max-w-[1180px] space-y-6">
      {r.simulated && <SimBanner />}

      <Reveal className="panel flex flex-wrap items-start justify-between gap-6 p-7">
        <div className="max-w-2xl">
          <div className="eyebrow mb-3">Overall assessment</div>
          <div className="flex items-center gap-3"><span className="h-3 w-3 rounded-full" style={{ background: st.hex }} /><h2 className="font-display text-[clamp(1.7rem,3.6vw,2.6rem)] font-medium tracking-tight">{st.label}</h2></div>
          <p className="mt-4 text-[15px] leading-relaxed text-mute">{r.summary}</p>
        </div>
        <dl className="space-y-3 font-mono text-xs">
          <div><dt className="text-mute">Investigation ID</dt><dd className="mt-0.5 text-fg">{r.id}</dd></div>
          <div><dt className="text-mute">Analysed</dt><dd className="mt-0.5 text-fg">{fmtDate(r.createdAt)}</dd></div>
          <div><dt className="text-mute">Engine</dt><dd className="mt-0.5 text-fg">{r.engine}</dd></div>
        </dl>
      </Reveal>

      <div className="flex flex-wrap gap-3">
        <Button to={`/app/evidence/${r.id}`} arrow><Microscope size={15} />Explore evidence</Button>
        <Button to={`/app/report/${r.id}`} variant="secondary"><FileText size={15} />View full report</Button>
        <Button variant="secondary" onClick={dl}><Download size={15} />Download report</Button>
        <Button variant="ghost" onClick={() => nav('/app/upload')}><Plus size={15} />Analyze another file</Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          <div className="panel overflow-hidden">
            <div className="relative bg-ink">
              {r.media.kind === 'video' && !src ? <div className="grid aspect-video place-items-center text-sm text-mute">Video preview unavailable</div> : (
                <div className="relative"><img src={r.media.kind === 'video' ? (r.media.frames?.[0]?.thumb || src) : src} alt={`Preview of ${r.media.name}`} className="block w-full" />
                  {r.media.kind === 'image' && <RegionOverlay regions={r.regions} onSelect={() => nav(`/app/evidence/${r.id}`)} />}</div>)}
            </div>
            <div className="space-y-1 p-4 text-xs text-mute"><div className="truncate text-sm text-fg">{r.media.name}</div><div>{r.media.format} · {fmtBytes(r.media.size)}{r.media.width ? ` · ${r.media.width}×${r.media.height}` : ''}</div></div>
          </div>
          <div className="panel p-5">
            <h3 className="mb-4 font-display text-lg">Evidence summary</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg bg-base p-3"><div className="font-display text-2xl">{r.regions.length}</div><div className="text-xs text-mute">Suspicious regions</div></div>
              <div className="rounded-lg bg-base p-3"><div className="font-display text-2xl">{types.length}</div><div className="text-xs text-mute">Anomaly types</div></div>
            </div>
            {types.length > 0 ? <ul className="mt-4 space-y-2 text-[13px] text-mute">{r.regions.map((x) => <li key={x.id} className="flex gap-2"><span className="font-mono text-accent">{x.id}</span><span><span className="text-fg/90">{x.type}.</span> {x.explanation}</span></li>)}</ul> : <p className="mt-4 text-[13px] text-mute">No suspicious regions were recorded.</p>}
            {r.media.kind === 'video' && r.media.frames?.length > 0 && <p className="mt-4 text-xs text-mute">{r.media.frames.length} frames extracted. Relevant frames: {[...new Set(r.regions.map((x) => (x.frame ?? 0) + 1))].join(', ') || 'none'}.</p>}
          </div>
        </div>

        <div className="space-y-3">
          <div className="flex items-start gap-2.5 rounded-xl border border-line px-4 py-3 text-[12.5px] leading-relaxed text-mute"><Info size={15} className="mt-0.5 shrink-0 text-accent" /><span><strong className="font-medium text-fg/90">Reading confidence.</strong> Confidence shows how sure a module is of its own finding. It is not the probability that the media is fake.</span></div>
          {r.modules.map((m, i) => {
            const meta = MODULES.find((x) => x.key === m.key); const I = Icons[meta.icon]
            return (
              <Reveal key={m.key} delay={i * 0.05} y={14} className="panel p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-elev text-accent"><I size={16} strokeWidth={1.5} /></span><div><h3 className="font-display text-[17px] tracking-tight">{m.title}</h3><div className="text-xs text-mute">{m.finding}</div></div></div>
                  <ModuleBadge status={m.status} />
                </div>
                <p className="mt-3.5 text-[13.5px] leading-relaxed text-mute">{m.explanation}</p>
                <div className="mt-4 flex items-center gap-4">
                  <div className="flex-1"><div className="mb-1 flex justify-between text-[11px] text-mute"><span>Confidence</span><span className="font-mono text-fg/90">{Math.round(m.confidence * 100)}%</span></div>
                    <div className="h-1 overflow-hidden rounded bg-line"><div className="h-full rounded bg-accent/80" style={{ width: `${m.confidence * 100}%` }} /></div></div>
                </div>
              </Reveal>)
          })}
        </div>
      </div>
    </div>
  )
}
