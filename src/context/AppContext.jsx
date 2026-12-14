import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { portraitUrl } from '../utils/portrait'
import { hashString, rng } from '../utils/helpers'
import { DEMO_REGIONS, MODULES } from '../data/demo'

const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

const HKEY = 'rc.history.v1'
const SKEY = 'rc.settings.v1'
const DEFAULT_SETTINGS = { name: 'Amrutha', email: 'student@example.edu', role: 'Investigator', notifications: true, reducedMotion: false, compact: false, keepHistory: true }

const safeGet = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb } catch { return fb } }
const safeSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true } catch { return false } }

/** Clearly-flagged demo entries so the dashboard is not empty on first visit. */
function seedHistory() {
  const names = ['press-briefing-02.jpg', 'street-protest.png', 'ceo-interview.mp4', 'archive-scan-11.webp', 'flood-aftermath.jpg', 'product-launch.mp4', 'studio-still-04.jpg', 'campaign-poster.png', 'town-hall-clip.mov', 'rally-crowd.jpg', 'passport-scan.jpg', 'site-photo-final.png']
  const now = Date.now()
  return names.map((name, i) => {
    const r = rng(hashString(name))
    const roll = r()
    const overall = roll < 0.4 ? 'authentic' : roll < 0.78 ? 'manipulated' : 'inconclusive'
    const kind = /\.(mp4|mov)$/.test(name) ? 'video' : 'image'
    const modules = MODULES.map((m) => {
      const p = r()
      const status = overall === 'authentic' ? 'clear' : overall === 'manipulated' ? (p < 0.5 ? 'flagged' : p < 0.8 ? 'uncertain' : 'clear') : (p < 0.6 ? 'uncertain' : 'clear')
      return { key: m.key, title: m.title, status, confidence: Math.round((0.55 + r() * 0.4) * 100) / 100, finding: status === 'clear' ? 'No indicators detected' : status === 'flagged' ? 'Indicators present' : 'Insufficient evidence', explanation: `Illustrative seeded entry. ${m.checks}` }
    })
    return {
      id: `RC-2026-DEMO${String(i + 1).padStart(2, '0')}`,
      createdAt: new Date(now - (i * 1.7 + 0.4) * 86400000).toISOString(),
      engine: 'demo-seed', simulated: true, seeded: true, overall,
      summary: overall === 'authentic' ? 'Seeded demonstration entry — no indicators found.' : overall === 'manipulated' ? 'Seeded demonstration entry — indicators consistent with manipulation.' : 'Seeded demonstration entry — mixed signals.',
      modules, regions: overall === 'authentic' ? [] : DEMO_REGIONS.slice(0, overall === 'manipulated' ? 3 : 1),
      media: { name, size: Math.round((0.4 + r() * 6) * 1048576), kind, format: name.split('.').pop().toUpperCase(), width: kind === 'video' ? 1920 : 1600, height: kind === 'video' ? 1080 : 1200, duration: kind === 'video' ? 20 + r() * 80 : undefined, exif: {}, sample: true, frames: [] },
    }
  })
}

export function AppProvider({ children }) {
  const [media, setMedia] = useState(null)           // current upload (live object URL)
  const [result, setResult] = useState(null)         // latest result
  const [history, setHistory] = useState(() => safeGet(HKEY, null) || seedHistory())
  const [settings, setSettings] = useState(() => ({ ...DEFAULT_SETTINGS, ...safeGet(SKEY, {}) }))
  const [toasts, setToasts] = useState([])

  useEffect(() => { safeSet(HKEY, history.slice(0, 60)) }, [history])
  useEffect(() => { safeSet(SKEY, settings) }, [settings])

  const toast = useCallback((message, tone = 'info') => {
    if (!settings.notifications && tone !== 'error') return
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, message, tone }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800)
  }, [settings.notifications])

  const setCurrentMedia = useCallback((m) => {
    setMedia((prev) => { if (prev?.url && prev.url !== m?.url) URL.revokeObjectURL(prev.url); return m })
  }, [])

  const addResult = useCallback((r) => {
    setResult(r)
    if (settings.keepHistory) setHistory((h) => [r, ...h.filter((x) => x.id !== r.id)])
  }, [settings.keepHistory])

  const removeHistory = useCallback((id) => setHistory((h) => h.filter((x) => x.id !== id)), [])
  const clearHistory = useCallback(() => setHistory([]), [])
  const resetDemoData = useCallback(() => setHistory(seedHistory()), [])
  const getResult = useCallback((id) => (result?.id === id ? result : history.find((h) => h.id === id) || null), [result, history])

  /** Best available image source for a stored result. */
  const mediaSrc = useCallback((r, { full = true } = {}) => {
    if (!r) return null
    if (r.media.sample) return portraitUrl('original')
    if (media && media.name === r.media.name && media.size === r.media.size && media.kind === 'image') return media.url
    return full ? r.media.preview || r.media.thumb : r.media.thumb || r.media.preview
  }, [media])

  const value = useMemo(() => ({
    media, setMedia: setCurrentMedia, result, addResult, history, removeHistory, clearHistory, resetDemoData, getResult, mediaSrc,
    settings, setSettings, toast, toasts,
  }), [media, setCurrentMedia, result, addResult, history, removeHistory, clearHistory, resetDemoData, getResult, mediaSrc, settings, toast, toasts])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
