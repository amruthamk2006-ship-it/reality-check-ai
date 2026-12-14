import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Download, FileVideo, Image as ImageIcon, Search, Trash2, ArrowDownUp, History as HistoryIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { Button, EmptyState, Modal, SimBadge, StatusBadge } from '../components/common/ui'
import { useApp } from '../context/AppContext'
import { downloadPdf } from '../services/reportService'
import { portraitUrl } from '../utils/portrait'
import { fmtDate } from '../utils/helpers'

const PAGE = 8

function Thumb({ h }) {
  const src = h.media.sample ? null : h.media.thumb
  const [fallback, setFallback] = useState(null)
  useEffect(() => { if (!src) setFallback(portraitUrl('original', 180, 225)) }, [src])
  const pos = ['50% 30%', '50% 45%', '40% 40%', '60% 35%'][h.id.length * 7 % 4 + (h.id.charCodeAt(h.id.length - 1) % 4 > 1 ? 0 : 0)]
  return <img src={src || fallback || undefined} alt="" className="h-12 w-12 shrink-0 rounded-md bg-elev object-cover" style={{ objectPosition: src ? undefined : pos }} />
}

const Select = ({ value, onChange, options, label }) => (
  <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="input !w-auto min-w-[150px] cursor-pointer">{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
)

export default function History({ reportsView = false }) {
  const { history, removeHistory, mediaSrc, toast } = useApp()
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [type, setType] = useState('all')
  const [assess, setAssess] = useState('all')
  const [sort, setSort] = useState('new')
  const [page, setPage] = useState(1)
  const [del, setDel] = useState(null)

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase()
    let a = history.filter((h) => (type === 'all' || h.media.kind === type) && (assess === 'all' || h.overall === assess) && (!t || h.media.name.toLowerCase().includes(t) || h.id.toLowerCase().includes(t)))
    const s = { new: (x, y) => new Date(y.createdAt) - new Date(x.createdAt), old: (x, y) => new Date(x.createdAt) - new Date(y.createdAt), name: (x, y) => x.media.name.localeCompare(y.media.name), size: (x, y) => y.media.size - x.media.size }
    return a.sort(s[sort])
  }, [history, q, type, assess, sort])

  useEffect(() => setPage(1), [q, type, assess, sort])
  const pages = Math.max(1, Math.ceil(rows.length / PAGE))
  const view = rows.slice((page - 1) * PAGE, page * PAGE)
  const filtered = q || type !== 'all' || assess !== 'all'
  const reset = () => { setQ(''); setType('all'); setAssess('all') }
  const dl = (h) => { try { downloadPdf(h, mediaSrc(h)); toast('PDF report downloaded', 'success') } catch { toast('Could not create the PDF', 'error') } }

  return (
    <div className="mx-auto max-w-[1100px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 className="font-display text-3xl font-medium tracking-tight">{reportsView ? 'Reports' : 'Analysis history'}</h2><p className="mt-1.5 text-sm text-mute">{reportsView ? 'Open or download the forensic report for any investigation.' : 'Every investigation stored in this browser.'}</p></div>
        <SimBadge>Local demo storage</SimBadge>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1"><Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mute" /><input className="input !pl-10" placeholder="Search by file name or ID" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search history" /></div>
        <Select label="Media type" value={type} onChange={setType} options={[['all', 'All media'], ['image', 'Images'], ['video', 'Videos']]} />
        <Select label="Assessment" value={assess} onChange={setAssess} options={[['all', 'All assessments'], ['authentic', 'Likely authentic'], ['manipulated', 'Potentially manipulated'], ['inconclusive', 'Inconclusive']]} />
        <div className="relative"><ArrowDownUp size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mute" /><select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)} className="input !w-auto min-w-[150px] cursor-pointer !pl-9">{[['new', 'Newest first'], ['old', 'Oldest first'], ['name', 'File name'], ['size', 'File size']].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
      </div>

      {rows.length === 0 ? (
        <EmptyState icon={<HistoryIcon size={30} strokeWidth={1.2} />} title={filtered ? 'No matching investigations' : 'No investigations yet'} body={filtered ? 'Try a different search or clear the filters.' : 'Analyses you run will be listed here.'} action={filtered ? <Button variant="secondary" onClick={reset}>Clear filters</Button> : <Button to="/app/upload">Start an investigation</Button>} />
      ) : (
        <>
          <ul className="space-y-2.5">
            {view.map((h) => (
              <li key={h.id} className="panel flex flex-wrap items-center gap-x-5 gap-y-3 p-4 transition hover:border-mute/40">
                <Thumb h={h} />
                <div className="min-w-0 flex-1 basis-48">
                  <div className="flex items-center gap-2"><span className="truncate text-sm font-medium">{h.media.name}</span>{h.seeded && <span className="rounded bg-elev px-1.5 py-0.5 font-mono text-[9px] text-warn">demo</span>}</div>
                  <div className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] text-mute"><span>{h.id}</span><span>{fmtDate(h.createdAt, { month: 'short', day: 'numeric', year: 'numeric' })}</span><span className="inline-flex items-center gap-1">{h.media.kind === 'video' ? <FileVideo size={11} /> : <ImageIcon size={11} />}{h.media.kind}</span></div>
                </div>
                <StatusBadge status={h.overall} />
                <div className="flex items-center gap-1.5">
                  <Button size="sm" variant="secondary" onClick={() => nav(reportsView ? `/app/report/${h.id}` : `/app/results/${h.id}`)}>{reportsView ? 'Open report' : 'View results'}</Button>
                  <button onClick={() => dl(h)} aria-label={`Download report for ${h.media.name}`} title="Download report" className="grid h-9 w-9 place-items-center rounded-full text-mute transition hover:bg-white/5 hover:text-fg"><Download size={16} /></button>
                  <button onClick={() => setDel(h)} aria-label={`Delete ${h.media.name}`} title="Remove from history" className="grid h-9 w-9 place-items-center rounded-full text-mute transition hover:bg-bad/10 hover:text-bad"><Trash2 size={16} /></button>
                </div>
              </li>))}
          </ul>
          <div className="flex items-center justify-between text-xs text-mute">
            <span>{rows.length} result{rows.length === 1 ? '' : 's'}</span>
            {pages > 1 && <div className="flex items-center gap-2"><button disabled={page === 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page" className="grid h-8 w-8 place-items-center rounded-full border border-line disabled:opacity-30"><ChevronLeft size={14} /></button><span>Page {page} of {pages}</span><button disabled={page === pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page" className="grid h-8 w-8 place-items-center rounded-full border border-line disabled:opacity-30"><ChevronRight size={14} /></button></div>}
          </div>
        </>)}

      <Modal open={!!del} onClose={() => setDel(null)} title="Remove investigation?">
        <p className="text-sm text-mute">“{del?.media.name}” ({del?.id}) will be removed from this browser’s history. This cannot be undone.</p>
        <div className="mt-6 flex justify-end gap-3"><Button variant="secondary" size="sm" onClick={() => setDel(null)}>Cancel</Button><Button variant="danger" size="sm" onClick={() => { removeHistory(del.id); setDel(null); toast('Removed from history', 'success') }}>Remove</Button></div>
      </Modal>
    </div>
  )
}
