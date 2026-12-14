import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Download, Printer } from 'lucide-react'
import { Button, Logo } from '../components/common/ui'
import RegionOverlay from '../components/evidence/RegionOverlay'
import { useApp } from '../context/AppContext'
import { STATUS } from '../data/demo'
import { downloadPdf } from '../services/reportService'
import { fmtBytes, fmtDate, fmtDuration } from '../utils/helpers'

export function NotFound() {
  return (
    <div className="mx-auto max-w-md py-24 text-center">
      <h2 className="font-display text-2xl">Investigation not found</h2>
      <p className="mt-2 text-sm text-mute">It may have been removed from local history, or the link is incorrect.</p>
      <Button to="/app/history" className="mt-6">Open history</Button>
    </div>
  )
}

const H = ({ n, children }) => <h2 className="mb-3 mt-9 border-b border-neutral-200 pb-2 font-mono text-[11px] font-medium text-neutral-500">{n}. {children}</h2>

export default function Report() {
  const { id } = useParams()
  const { getResult, mediaSrc, toast } = useApp()
  const r = getResult(id)
  if (!r) return <NotFound />
  const src = mediaSrc(r)
  const m = r.media
  const color = { authentic: 'text-emerald-700', manipulated: 'text-red-700', inconclusive: 'text-amber-700' }[r.overall]
  const dl = () => { try { downloadPdf(r, src); toast('PDF report downloaded', 'success') } catch { toast('Could not create the PDF', 'error') } }
  const rows = [['File name', m.name], ['Media type', `${m.kind === 'video' ? 'Video' : 'Image'} · ${m.format}`], ['File size', fmtBytes(m.size)], ['Dimensions', m.width ? `${m.width} × ${m.height} px` : '—'], ...(m.kind === 'video' ? [['Duration', fmtDuration(m.duration)]] : []), ['Captured (EXIF)', m.exif?.DateTimeOriginal || 'Not available'], ['Camera', [m.exif?.Make, m.exif?.Model].filter(Boolean).join(' ') || 'Not available'], ['Editing software tag', m.exif?.Software || 'None found']]

  return (
    <div className="mx-auto max-w-[860px]">
      <div className="no-print mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link to={`/app/results/${r.id}`} className="inline-flex items-center gap-1.5 text-sm text-mute hover:text-fg"><ArrowLeft size={15} />Back to results</Link>
        <div className="flex gap-2"><Button variant="secondary" size="sm" onClick={() => window.print()}><Printer size={14} />Print report</Button><Button size="sm" onClick={dl}><Download size={14} />Download PDF</Button></div>
      </div>

      <article className="report-paper overflow-hidden rounded-xl border border-line bg-white text-neutral-800 shadow-2xl">
        <header className="flex items-start justify-between gap-4 bg-ink px-9 py-7 text-fg" style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}>
          <div><Logo /><div className="mt-2 font-mono text-[10px] text-mute">Forensic investigation report</div></div>
          <div className="text-right font-mono text-[11px] text-mute"><div className="text-fg">{r.id}</div><div>{fmtDate(r.createdAt)}</div></div>
        </header>
        <div className="px-9 pb-10 pt-2">
          {r.simulated && <div className="mt-6 rounded-md border border-amber-300 bg-amber-50 px-4 py-3 text-[12.5px] leading-relaxed text-amber-900"><strong>Demonstration result.</strong> This report was produced by the RealityCheck AI demo simulator. No real forensic model examined the file; findings are illustrative.</div>}

          <H n="1">Overall assessment</H>
          <div className={`font-display text-3xl font-medium tracking-tight ${color}`}>{STATUS[r.overall].label}</div>
          <p className="mt-2 text-[14px] leading-relaxed text-neutral-600">{r.summary}</p>

          <H n="2">File information</H>
          <dl className="grid gap-x-8 gap-y-2.5 text-[13px] sm:grid-cols-2">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-neutral-100 pb-1.5"><dt className="text-neutral-500">{k}</dt><dd className="break-all text-right font-medium">{v}</dd></div>)}</dl>

          <H n="3">Visual evidence</H>
          {src || m.frames?.[0] ? (
            <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-md border border-neutral-200 bg-neutral-100">
              <img src={m.kind === 'video' ? m.frames?.[0]?.thumb : src} alt="Evidence" className="block w-full" />
              {m.kind === 'image' && <RegionOverlay regions={r.regions} />}
            </div>) : <p className="text-sm text-neutral-500">No preview image is stored for this item.</p>}

          <H n="4">Individual detection findings</H>
          <div className="space-y-3">
            {r.modules.map((x) => (
              <div key={x.key} className="break-inside-avoid rounded-md border border-neutral-200 p-4">
                <div className="flex items-center justify-between gap-3"><h3 className="font-display text-[15px] font-medium">{x.title}</h3>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-medium tracking-wide ${x.status === 'flagged' ? 'bg-red-100 text-red-800' : x.status === 'clear' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>{x.status}</span></div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-neutral-600"><strong className="font-medium text-neutral-800">{x.finding}.</strong> {x.explanation}</p>
                <p className="mt-1.5 font-mono text-[11px] text-neutral-500">Model confidence in this finding: {Math.round(x.confidence * 100)}% (not a probability of being fake)</p>
              </div>))}
          </div>

          <H n="5">Suspicious regions & explanations</H>
          {r.regions.length === 0 ? <p className="text-[13px] text-neutral-500">No suspicious regions were recorded.</p> : (
            <table className="w-full text-left text-[12.5px]"><thead className="text-[10.5px] text-neutral-500"><tr><th className="py-1.5">ID</th><th>Type</th><th>Severity</th><th>Explanation</th></tr></thead>
              <tbody>{r.regions.map((x) => <tr key={x.id} className="break-inside-avoid border-t border-neutral-200 align-top"><td className="py-2 pr-3 font-mono">{x.id}</td><td className="pr-3">{x.type}</td><td className="pr-3 capitalize">{x.severity}</td><td className="py-2 text-neutral-600">{x.explanation}</td></tr>)}</tbody></table>)}

          <H n="6">Limitations</H>
          <ul className="list-disc space-y-1.5 pl-5 text-[13px] leading-relaxed text-neutral-600">
            <li>Confidence values express each module’s certainty in its own finding, not the probability that the media is fake.</li>
            <li>Compression, resizing and screenshots can erase or mimic the traces these methods rely on.</li>
            <li>A flagged region is a lead for human review, not proof of intent or wrongdoing.</li>
            <li>This tool is not designed for identity verification.</li>
          </ul>

          <H n="7">Final forensic summary</H>
          <p className="text-[14px] leading-relaxed text-neutral-700">{r.summary} Findings should be corroborated by independent sources and expert review before any consequential decision.</p>
          <footer className="mt-10 flex justify-between border-t border-neutral-200 pt-4 font-mono text-[10px] tracking-widest text-neutral-400"><span>RealityCheck AI · Beyond the image. Behind the truth.</span><span>{r.id}</span></footer>
        </div>
      </article>
    </div>
  )
}
