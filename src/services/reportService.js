import { jsPDF } from 'jspdf'
import { USE_DEMO, request } from './api'
import { MODULES, STATUS } from '../data/demo'
import { fmtBytes, fmtDate, fmtDuration } from '../utils/helpers'

/** GET /api/report/{id} in API mode; demo mode builds from the stored result. */
export async function getReport(result) {
  if (USE_DEMO) return result
  return request(`/api/report/${result.id}`)
}

/** Builds and downloads a real PDF in the browser. */
export function downloadPdf(result, imageSrc) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const M = 48
  let y = 0
  const ensure = (h) => { if (y + h > 790) { doc.addPage(); y = 56 } }
  const text = (t, x, size = 10, style = 'normal', color = [40, 44, 52]) => {
    doc.setFont('helvetica', style); doc.setFontSize(size); doc.setTextColor(...color); doc.text(t, x, y)
  }
  const wrap = (t, size = 10, width = W - M * 2, color) => {
    doc.setFont('helvetica', 'normal'); doc.setFontSize(size)
    const lines = doc.splitTextToSize(t, width)
    lines.forEach((l) => { ensure(size + 5); text(l, M, size, 'normal', color); y += size + 4 })
  }
  const h2 = (t) => { ensure(40); y += 14; text(t.toUpperCase(), M, 9, 'bold', [90, 100, 112]); y += 6; doc.setDrawColor(210, 214, 220); doc.line(M, y, W - M, y); y += 16 }

  doc.setFillColor(8, 10, 13); doc.rect(0, 0, W, 86, 'F')
  y = 44; text('REALITYCHECK AI', M, 16, 'bold', [245, 247, 250])
  y = 64; text('Forensic Investigation Report  ·  Beyond the image. Behind the truth.', M, 9, 'normal', [154, 166, 178])
  y = 118
  text(`Investigation ${result.id}`, M, 12, 'bold'); y += 16
  text(`Generated ${fmtDate(result.createdAt)}`, M, 9, 'normal', [100, 108, 118]); y += 6

  if (result.simulated) {
    y += 12; doc.setFillColor(253, 244, 220); doc.rect(M, y - 10, W - M * 2, 28, 'F')
    text('DEMONSTRATION RESULT - simulated output, not a genuine AI detection.', M + 10, 9, 'bold', [140, 100, 10]); y += 30
  }

  h2('Overall assessment')
  const st = STATUS[result.overall]
  text(st.label, M, 15, 'bold', result.overall === 'manipulated' ? [200, 70, 50] : result.overall === 'authentic' ? [30, 140, 90] : [170, 120, 10]); y += 18
  wrap(result.summary)

  h2('File information')
  const m = result.media
  const rows = [['File name', m.name], ['Type', `${m.kind} / ${m.format}`], ['Size', fmtBytes(m.size)],
    ['Dimensions', m.width ? `${m.width} x ${m.height}px` : '—'], ...(m.kind === 'video' ? [['Duration', fmtDuration(m.duration)]] : [])]
  rows.forEach(([k, v]) => { ensure(16); text(k, M, 9, 'normal', [100, 108, 118]); text(String(v), M + 110, 9, 'normal'); y += 15 })

  if (imageSrc) {
    try {
      ensure(250); y += 8
      const props = doc.getImageProperties(imageSrc)
      const ratio = props.width / props.height
      const hh = Math.min(230, 260 / ratio), ww = hh * ratio
      doc.addImage(imageSrc, 'JPEG', M, y, ww, hh); y += hh + 10
    } catch { /* image optional */ }
  }

  h2('Detection findings')
  result.modules.forEach((mod) => {
    ensure(60)
    const label = { clear: 'Clear', flagged: 'Flagged', uncertain: 'Uncertain' }[mod.status]
    text(mod.title, M, 10, 'bold'); text(`${label}  ·  model confidence ${(mod.confidence * 100).toFixed(0)}%`, W - M - 190, 9, 'normal', [100, 108, 118]); y += 14
    wrap(`${mod.finding}. ${mod.explanation}`, 9, W - M * 2, [70, 76, 86]); y += 6
  })

  h2('Suspicious regions')
  if (!result.regions.length) wrap('No suspicious regions were recorded.')
  result.regions.forEach((r) => {
    ensure(46)
    text(`${r.id}  ${r.type}  (${r.severity} severity)`, M, 10, 'bold'); y += 14
    wrap(r.explanation, 9, W - M * 2, [70, 76, 86]); y += 4
  })

  h2('Limitations')
  wrap('Confidence values describe how certain each detection module is about its own finding; they are not the probability that the media is fake. Detection methods can be wrong, particularly on compressed, resized or low-resolution media. Results should support, not replace, human expert review.')
  h2('Final forensic summary')
  wrap(result.summary)
  if (result.simulated) wrap('This report was produced by the RealityCheck AI demonstration simulator. No real forensic model examined the file.', 9, W - M * 2, [140, 100, 10])

  doc.save(`RealityCheck-${result.id}.pdf`)
}

export { MODULES }
