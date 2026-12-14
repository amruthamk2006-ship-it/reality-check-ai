import { fmtBytes } from './helpers'

export const LIMITS = {
  imageMB: Number(import.meta.env.VITE_MAX_IMAGE_MB) || 15,
  videoMB: Number(import.meta.env.VITE_MAX_VIDEO_MB) || 100,
}
export const IMAGE_TYPES = { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'image/webp': ['.webp'] }
export const VIDEO_TYPES = { 'video/mp4': ['.mp4'], 'video/quicktime': ['.mov'] }

export function validateFile(file, kind) {
  if (!file) return 'No file selected.'
  const ext = file.name.split('.').pop().toLowerCase()
  const imgOk = ['jpg', 'jpeg', 'png', 'webp'].includes(ext)
  const vidOk = ['mp4', 'mov'].includes(ext)
  if (kind === 'image' && !imgOk) return `“${file.name}” is not a supported image. Use JPG, PNG or WEBP.`
  if (kind === 'video' && !vidOk) return `“${file.name}” is not a supported video. Use MP4 or MOV.`
  if (kind === 'image' && file.size > LIMITS.imageMB * 1048576) return `Image is ${fmtBytes(file.size)}; the limit is ${LIMITS.imageMB} MB.`
  if (kind === 'video' && file.size > LIMITS.videoMB * 1048576) return `Video is ${fmtBytes(file.size)}; the limit is ${LIMITS.videoMB} MB.`
  if (file.size === 0) return 'This file is empty.'
  return null
}

const loadImage = (url) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => rej(new Error('This image could not be decoded. It may be corrupted.')); i.src = url })

function readExif(buf) {
  const v = new DataView(buf)
  if (v.getUint16(0) !== 0xffd8) return {}
  let off = 2
  while (off < v.byteLength - 4) {
    const marker = v.getUint16(off); const len = v.getUint16(off + 2)
    if (marker === 0xffe1 && v.getUint32(off + 4) === 0x45786966) {
      const t = off + 10; const le = v.getUint16(t) === 0x4949
      const u16 = (o) => v.getUint16(t + o, le), u32 = (o) => v.getUint32(t + o, le)
      const str = (o, n) => { let s = ''; for (let i = 0; i < n - 1; i++) { const c = v.getUint8(t + o + i); if (!c) break; s += String.fromCharCode(c) } return s.trim() }
      const out = {}
      const readIfd = (ifd, depth = 0) => {
        const n = u16(ifd)
        for (let i = 0; i < n; i++) {
          const e = ifd + 2 + i * 12, tag = u16(e), type = u16(e + 2), cnt = u32(e + 4)
          const valOff = cnt > 4 ? u32(e + 8) : e + 8
          if (type === 2) {
            if (tag === 0x010f) out.Make = str(valOff, cnt)
            if (tag === 0x0110) out.Model = str(valOff, cnt)
            if (tag === 0x0131) out.Software = str(valOff, cnt)
            if (tag === 0x0132) out.DateTime = str(valOff, cnt)
            if (tag === 0x9003) out.DateTimeOriginal = str(valOff, cnt)
          }
          if (tag === 0x8769 && depth < 1) readIfd(u32(e + 8), depth + 1)
        }
      }
      try { readIfd(u32(4)) } catch { /* partial EXIF is fine */ }
      return out
    }
    off += 2 + len
  }
  return {}
}

export async function extractFrames(url, count = 6, width = 320) {
  const video = document.createElement('video')
  video.src = url; video.muted = true; video.preload = 'auto'
  await new Promise((res, rej) => { video.onloadeddata = res; video.onerror = () => rej(new Error('video')) })
  const dur = video.duration || 0
  const frames = []
  for (let i = 0; i < count; i++) {
    const t = dur * ((i + 0.5) / count)
    await new Promise((res) => { video.onseeked = res; video.currentTime = t })
    const c = document.createElement('canvas')
    const ratio = video.videoHeight / video.videoWidth || 0.5625
    c.width = width; c.height = Math.round(width * ratio)
    c.getContext('2d').drawImage(video, 0, 0, c.width, c.height)
    frames.push({ index: i, time: t, thumb: c.toDataURL('image/jpeg', 0.7) })
  }
  return frames
}

function thumbFrom(el, w, h, size = 200, q = 0.6) {
  const c = document.createElement('canvas'); const s = Math.min(1, size / Math.max(w, h))
  c.width = Math.round(w * s); c.height = Math.round(h * s)
  c.getContext('2d').drawImage(el, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', q)
}

/** Builds the media descriptor used across the app. */
export async function inspectMedia(file) {
  const isVideo = file.type.startsWith('video') || /\.(mp4|mov)$/i.test(file.name)
  const url = URL.createObjectURL(file)
  const base = {
    file, url, name: file.name, size: file.size, kind: isVideo ? 'video' : 'image',
    format: (file.name.split('.').pop() || '').toUpperCase(),
    mime: file.type || 'unknown', lastModified: new Date(file.lastModified).toISOString(),
  }
  try {
    if (!isVideo) {
      const img = await loadImage(url)
      let exif = {}
      try { exif = readExif(await file.arrayBuffer()) } catch { /* ignore */ }
      return { ...base, width: img.naturalWidth, height: img.naturalHeight, exif, thumb: thumbFrom(img, img.naturalWidth, img.naturalHeight), preview: thumbFrom(img, img.naturalWidth, img.naturalHeight, 720, 0.75) }
    }
    const v = document.createElement('video')
    v.src = url; v.muted = true; v.preload = 'metadata'
    await new Promise((res, rej) => { v.onloadeddata = res; v.onerror = () => rej(new Error('This video could not be decoded by the browser. Try an H.264 MP4.')) })
    let frames = []
    try { frames = await extractFrames(url, 6) } catch { /* frames optional */ }
    return { ...base, width: v.videoWidth, height: v.videoHeight, duration: v.duration, frames, exif: {}, thumb: frames[0]?.thumb || null }
  } catch (e) {
    URL.revokeObjectURL(url)
    throw e
  }
}
