// Local, CC0-licensed demonstration photographs (see public/images/CREDITS.txt).
// They illustrate the interface only; they are not analysed by any model.
import { DEMO_REGIONS } from '../data/demo'

export const PHOTOS = {
  portrait: '/images/portrait-woman.jpg',
  closeup: '/images/closeup-skin.jpg',
  street: '/images/street-scene.jpg',
}

/** Heat blobs drawn on a 2D canvas (used by the illustrative forensic view). */
export function drawHeat(ctx, w, h, regions = DEMO_REGIONS, alpha = 1) {
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  regions.forEach((r) => {
    const cx = (r.x + r.w / 2) * w, cy = (r.y + r.h / 2) * h
    const rad = Math.max(r.w * w, r.h * h) * 0.9
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad)
    g.addColorStop(0, `rgba(255,120,90,${0.6 * alpha})`)
    g.addColorStop(0.45, `rgba(255,190,90,${0.22 * alpha})`)
    g.addColorStop(1, 'rgba(255,190,90,0)')
    ctx.fillStyle = g; ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2)
  })
  ctx.restore()
}

/** URL of the built-in demonstration photograph. */
export const portraitUrl = () => PHOTOS.portrait

/** The built-in sample as a File, so it goes through the normal upload pipeline. */
export async function portraitFile() {
  const blob = await (await fetch(PHOTOS.portrait)).blob()
  return new File([blob], 'sample-portrait-demo.jpg', { type: 'image/jpeg' })
}
