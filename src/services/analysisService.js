import { USE_DEMO, request } from './api'
import { uploadMedia } from './uploadService'
import { DEMO_REGIONS, MODULES, STAGES } from '../data/demo'
import { hashString, makeInvestigationId, rng } from '../utils/helpers'

const sleep = (ms, signal) => new Promise((res, rej) => {
  const t = setTimeout(res, ms)
  signal?.addEventListener('abort', () => { clearTimeout(t); rej(new DOMException('Aborted', 'AbortError')) })
})

const FINDINGS = {
  clear: ['No indicators detected', 'Within expected range', 'No significant deviation'],
  flagged: ['Indicators present', 'Anomalies detected', 'Deviation from expected pattern'],
  uncertain: ['Insufficient evidence', 'Mixed signals', 'Result unreliable at this quality'],
}
const ANOMALY_TYPES = ['Inconsistent texture', 'Edge discontinuity', 'Lighting mismatch', 'Noise pattern anomaly', 'Compression inconsistency', 'Blending boundary']

/**
 * DEMO SIMULATOR — produces illustrative results only.
 * Deterministic per file so repeats are consistent. NOT a real detection.
 */
function simulate(media) {
  const isSample = media.name.startsWith('sample-')
  const r = rng(hashString(`${media.name}:${media.size}`))
  const roll = r()
  const overall = isSample ? 'manipulated' : roll < 0.38 ? 'authentic' : roll < 0.78 ? 'manipulated' : 'inconclusive'

  const modules = MODULES.map((m) => {
    let status
    const p = r()
    if (overall === 'authentic') status = p < 0.85 ? 'clear' : 'uncertain'
    else if (overall === 'manipulated') status = p < 0.55 ? 'flagged' : p < 0.8 ? 'uncertain' : 'clear'
    else status = p < 0.6 ? 'uncertain' : p < 0.8 ? 'flagged' : 'clear'
    if (isSample && (m.key === 'face' || m.key === 'manip' || m.key === 'incon')) status = 'flagged'
    const confidence = Math.round((status === 'uncertain' ? 0.45 + r() * 0.15 : 0.7 + r() * 0.25) * 100) / 100
    return {
      key: m.key, title: m.title, status, confidence,
      finding: FINDINGS[status][Math.floor(r() * 3)],
      explanation: status === 'clear'
        ? `${m.checks.split(':')[0]} showed nothing unusual in this simulated run.`
        : status === 'flagged'
          ? `Simulated run flagged this module. ${m.checks}`
          : `The simulated model could not reach a dependable conclusion. ${m.limits}`,
    }
  })

  const count = overall === 'authentic' ? (r() < 0.4 ? 1 : 0) : overall === 'manipulated' ? 3 + Math.floor(r() * 2) : 1 + Math.floor(r() * 2)
  const regions = isSample
    ? DEMO_REGIONS
    : Array.from({ length: Math.min(count, 4) }, (_, i) => {
        const w = 0.14 + r() * 0.2, h = 0.1 + r() * 0.18
        return {
          id: `R${i + 1}`, x: 0.06 + r() * (0.88 - w), y: 0.08 + r() * (0.84 - h), w, h,
          type: ANOMALY_TYPES[Math.floor(r() * ANOMALY_TYPES.length)],
          severity: ['low', 'medium', 'high'][Math.floor(r() * 3)],
          label: `Region ${i + 1}`,
          explanation: 'Simulated region. A connected backend would report the measured cue (noise, edge, lighting or compression) behind this location.',
          frame: media.kind === 'video' ? Math.floor(r() * Math.max(media.frames?.length || 1, 1)) : undefined,
        }
      })

  const flagged = modules.filter((m) => m.status === 'flagged').length
  const summaries = {
    authentic: 'No strong indicators of synthetic generation or manipulation were found in this simulated run. This does not prove the media is genuine.',
    manipulated: `${flagged} of ${modules.length} detection modules reported indicators consistent with manipulation or synthesis. Treat as a lead for further review, not proof.`,
    inconclusive: 'The simulated modules produced mixed or low-confidence signals. A reliable conclusion cannot be drawn from this file alone.',
  }

  return {
    id: makeInvestigationId(),
    createdAt: new Date().toISOString(),
    engine: 'demo-simulator',
    simulated: true,
    overall, summary: summaries[overall], modules, regions,
    media: {
      name: media.name, size: media.size, kind: media.kind, format: media.format, mime: media.mime,
      width: media.width, height: media.height, duration: media.duration, exif: media.exif || {},
      lastModified: media.lastModified, thumb: media.thumb, preview: media.preview,
      sample: isSample, frames: (media.frames || []).map((f) => ({ index: f.index, time: f.time, thumb: f.thumb })),
    },
  }
}

/**
 * Runs an analysis. onProgress({ stage, progress, message }) is called as it advances.
 * API mode: uploads, POSTs /api/analyze, then polls GET /api/analysis/{id} for progress.
 */
export async function analyzeMedia(media, { onProgress, signal } = {}) {
  if (USE_DEMO) {
    for (let i = 0; i < STAGES.length; i++) {
      const steps = 12
      for (let s = 0; s < steps; s++) {
        onProgress?.({ stage: i, progress: ((i + s / steps) / STAGES.length) * 100, message: STAGES[i].msg })
        await sleep(95 + Math.random() * 60, signal)
      }
    }
    onProgress?.({ stage: STAGES.length - 1, progress: 100, message: 'Complete' })
    return simulate(media)
  }
  const { fileId } = await uploadMedia(media.file, { signal })
  const job = await request('/api/analyze', { method: 'POST', body: { file_id: fileId }, signal })
  for (;;) {
    const s = await request(`/api/analysis/${job.id}`, { signal })
    onProgress?.({ stage: s.stage ?? 0, progress: s.progress ?? 0, message: s.message || 'Analysing…' })
    if (s.status === 'complete') return { ...s.result, simulated: false, engine: s.engine || 'backend' }
    if (s.status === 'failed') throw new Error(s.error || 'Analysis failed on the server.')
    await sleep(1000, signal)
  }
}

export async function getAnalysis(id, { signal } = {}) {
  if (USE_DEMO) return null // demo results are read from local history
  return request(`/api/analysis/${id}`, { signal })
}

export async function getHistory({ signal } = {}) {
  if (USE_DEMO) return null // demo history lives in localStorage
  return request('/api/history', { signal })
}
