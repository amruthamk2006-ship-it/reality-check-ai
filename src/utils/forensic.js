import { drawHeat } from './portrait'

/** Renders an illustrative "forensic view" of any image source: desaturated, high-contrast, with region heat. */
export function makeForensicView(src, regions, maxW = 900) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const s = Math.min(1, maxW / img.naturalWidth)
      const w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s)
      const c = document.createElement('canvas'); c.width = w; c.height = h
      const ctx = c.getContext('2d')
      ctx.filter = 'grayscale(1) contrast(1.8) brightness(.72)'
      ctx.drawImage(img, 0, 0, w, h)
      ctx.filter = 'none'
      ctx.globalAlpha = 0.14; ctx.strokeStyle = '#75E5F2'; ctx.lineWidth = 1
      for (let y = 0; y < h; y += 5) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y + Math.sin(y * 0.05) * 3); ctx.stroke() }
      ctx.globalAlpha = 1
      drawHeat(ctx, w, h, regions)
      resolve(c.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = reject
    img.src = src
  })
}

export function heatGradient(regions) {
  return regions.map((r) => {
    const cx = (r.x + r.w / 2) * 100, cy = (r.y + r.h / 2) * 100
    return `radial-gradient(ellipse ${Math.max(r.w, 0.08) * 100 * 0.9}% ${Math.max(r.h, 0.08) * 100 * 0.9}% at ${cx}% ${cy}%, rgba(255,110,80,.85), rgba(255,190,90,.35) 50%, transparent 75%)`
  }).join(',')
}
