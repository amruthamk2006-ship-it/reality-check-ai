import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertCircle, FileVideo, Image as ImageIcon, Lock, RefreshCw, Trash2, UploadCloud, Wand2 } from 'lucide-react'
import { Button, Skeleton, Tabs } from '../components/common/ui'
import { useApp } from '../context/AppContext'
import { inspectMedia, LIMITS, validateFile } from '../utils/media'
import { portraitFile } from '../utils/portrait'
import { fmtBytes, fmtDate, fmtDuration } from '../utils/helpers'

function Row({ k, v }) {
  return <div className="flex justify-between gap-4 border-b border-line/60 py-2.5 text-[13px] last:border-0"><span className="text-mute">{k}</span><span className="break-all text-right text-fg/90">{v || '—'}</span></div>
}

export default function Upload() {
  const { media, setMedia } = useApp()
  const nav = useNavigate()
  const [tab, setTab] = useState(media?.kind || 'image')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(async (file, kind) => {
    setError(null)
    const err = validateFile(file, kind)
    if (err) { setError(err); return }
    setBusy(true)
    try { setMedia(await inspectMedia(file)) }
    catch (e) { setError(e.message || 'This file could not be read.') }
    finally { setBusy(false) }
  }, [setMedia])

  const onDrop = useCallback((files, rejected) => {
    if (rejected?.length) { setError('Only one file can be analysed at a time.'); return }
    if (files[0]) load(files[0], tab)
  }, [load, tab])

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({ onDrop, multiple: false, noClick: !!media || busy, noKeyboard: true, accept: undefined })

  const changeTab = (t) => { if (t === tab) return; setTab(t); setError(null); if (media) setMedia(null) }
  const useSample = async () => { setTab('image'); await load(await portraitFile(), 'image') }

  const accept = tab === 'image' ? '.jpg,.jpeg,.png,.webp' : '.mp4,.mov'
  const limit = tab === 'image' ? LIMITS.imageMB : LIMITS.videoMB

  return (
    <div className="mx-auto max-w-[1100px]">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <div><h2 className="font-display text-3xl font-medium tracking-tight">Upload media</h2><p className="mt-1.5 text-sm text-mute">Add the file you want to investigate.</p></div>
        <Tabs value={tab} onChange={changeTab} tabs={[{ value: 'image', label: 'Image', icon: <ImageIcon size={14} /> }, { value: 'video', label: 'Video', icon: <FileVideo size={14} /> }]} />
      </div>

      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="alert" className="mb-5 flex items-start gap-3 rounded-xl border border-bad/30 bg-bad/10 px-4 py-3 text-sm text-bad">
            <AlertCircle size={17} className="mt-0.5 shrink-0" /><span className="flex-1">{error}</span><button onClick={() => setError(null)} className="text-xs underline">Dismiss</button>
          </motion.div>)}
      </AnimatePresence>

      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div {...getRootProps()} className={`panel relative flex min-h-[420px] flex-col overflow-hidden transition-colors ${isDragActive ? 'border-accent bg-accent/5' : ''} ${!media && !busy ? 'cursor-pointer hover:border-mute/50' : ''}`}>
          <input {...getInputProps()} accept={accept} data-testid="file-input" />
          {busy ? (
            <div className="grid flex-1 place-items-center p-8"><div className="w-full max-w-sm space-y-3"><Skeleton className="aspect-video w-full" /><Skeleton className="h-3 w-2/3" /><p className="text-center text-xs text-mute">Reading file…</p></div></div>
          ) : media ? (
            <div className="flex flex-1 flex-col">
              <div className="grid flex-1 place-items-center bg-ink/60 p-4">
                {media.kind === 'image'
                  ? <img src={media.url} alt={`Preview of ${media.name}`} className="max-h-[460px] max-w-full rounded-md object-contain" />
                  : <video src={media.url} controls playsInline className="max-h-[460px] w-full rounded-md bg-black" />}
              </div>
              <div className="flex flex-wrap gap-2 border-t border-line p-3">
                <Button variant="secondary" size="sm" onClick={(e) => { e.stopPropagation(); open() }}><RefreshCw size={13} />Replace file</Button>
                <Button variant="danger" size="sm" onClick={(e) => { e.stopPropagation(); setMedia(null); setError(null) }}><Trash2 size={13} />Remove</Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-16 text-center">
              <motion.div animate={{ y: isDragActive ? -6 : 0 }} className="mb-6 grid h-16 w-16 place-items-center rounded-full border border-line text-accent"><UploadCloud size={26} strokeWidth={1.3} /></motion.div>
              <h3 className="font-display text-xl tracking-tight">{isDragActive ? 'Release to upload' : `Drop your ${tab} here`}</h3>
              <p className="mt-2 text-sm text-mute">{tab === 'image' ? 'JPG, JPEG, PNG or WEBP' : 'MP4 or MOV'} · up to {limit} MB</p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button variant="secondary" onClick={(e) => { e.stopPropagation(); open() }}>Browse files</Button>
                {tab === 'image' && <Button variant="ghost" onClick={(e) => { e.stopPropagation(); useSample() }}><Wand2 size={14} />Use sample image</Button>}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="panel p-5">
            <h3 className="mb-2 font-display text-lg">Media information</h3>
            {media ? (<>
              <Row k="File name" v={media.name} />
              <Row k="Format" v={media.format} />
              <Row k="Size" v={fmtBytes(media.size)} />
              <Row k={media.kind === 'video' ? 'Resolution' : 'Dimensions'} v={media.width ? `${media.width} × ${media.height} px` : null} />
              {media.kind === 'video' && <Row k="Duration" v={fmtDuration(media.duration)} />}
              <Row k="Last modified" v={fmtDate(media.lastModified)} />
              {media.kind === 'image' && (<>
                <div className="eyebrow mb-1 mt-4">EXIF metadata</div>
                {Object.keys(media.exif || {}).length ? Object.entries(media.exif).map(([k, v]) => <Row key={k} k={k} v={v} />) : <p className="py-2 text-[13px] text-mute">No EXIF metadata found. Many platforms strip it, and absence alone proves nothing.</p>}
              </>)}
            </>) : <p className="py-6 text-sm text-mute">Details appear here after you add a file.</p>}
          </div>

          <Button size="lg" className="w-full" arrow disabled={!media || busy} onClick={() => nav('/app/analyzing')}>Analyze media</Button>

          <div className="flex gap-3 rounded-xl border border-line p-4 text-[12.5px] leading-relaxed text-mute"><Lock size={15} className="mt-0.5 shrink-0 text-accent" />In demo mode your file is read only inside this browser tab and is never uploaded. Only a small thumbnail is stored locally for the history list.</div>
        </div>
      </div>
    </div>
  )
}
