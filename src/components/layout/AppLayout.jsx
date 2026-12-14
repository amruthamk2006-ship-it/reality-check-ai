import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { FileText, History, LayoutGrid, Menu, Microscope, Plus, Settings, X, ChevronRight } from 'lucide-react'
import { Logo } from '../common/ui'
import { useApp } from '../../context/AppContext'
import { cn } from '../../utils/helpers'

const NAV = [
  ['/app', 'Overview', LayoutGrid, true],
  ['/app/upload', 'New Analysis', Plus],
  ['/app/history', 'Analysis History', History],
  ['/app/reports', 'Reports', FileText],
  ['/app/methods', 'Detection Methods', Microscope],
  ['/app/settings', 'Settings', Settings],
]
const TITLES = { '': 'Overview', upload: 'New Analysis', analyzing: 'Analysis in Progress', results: 'Analysis Results', evidence: 'Evidence Viewer', report: 'Forensic Report', history: 'Analysis History', reports: 'Reports', methods: 'Detection Methods', settings: 'Settings' }

function SidebarBody({ onNav }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-[68px] items-center px-5"><Link to="/" onClick={onNav}><Logo size={20} /></Link></div>
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Application">
        {NAV.map(([to, label, Icon, end]) => (
          <NavLink key={to} to={to} end={end} onClick={onNav}
            className={({ isActive }) => cn('group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13.5px] transition-colors', isActive ? 'bg-elev text-fg' : 'text-mute hover:bg-white/[0.03] hover:text-fg')}>
            {({ isActive }) => <>
              {isActive && <motion.span layoutId="side-active" className="absolute -left-3 top-2 h-6 w-[2px] rounded bg-accent" />}
              <Icon size={17} strokeWidth={1.6} />{label}
            </>}
          </NavLink>
        ))}
      </nav>
      <div className="m-3 rounded-xl border border-line bg-base p-4">
        <div className="eyebrow mb-2 !text-warn">Demo mode</div>
        <p className="text-xs leading-relaxed text-mute">Analyses run on a local simulator. No file leaves this browser.</p>
      </div>
    </div>
  )
}

export default function AppLayout() {
  const { pathname } = useLocation()
  const { settings } = useApp()
  const [open, setOpen] = useState(false)
  useEffect(() => { setOpen(false); window.scrollTo(0, 0) }, [pathname])
  const seg = pathname.split('/')[2] || ''
  const title = TITLES[seg] || 'Workspace'
  const initials = (settings.name || 'U').split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase()

  return (
    <div className="app-shell flex min-h-screen bg-base">
      <aside className="no-print sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-line bg-ink lg:block"><SidebarBody /></aside>
      <AnimatePresence>
        {open && (
          <>
            <motion.div className="fixed inset-0 z-40 bg-ink/70 backdrop-blur-sm lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.aside className="fixed inset-y-0 left-0 z-50 w-[270px] border-r border-line bg-ink lg:hidden" initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
              <SidebarBody onNav={() => setOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-30 flex h-[68px] items-center justify-between gap-4 border-b border-line bg-base/85 px-4 backdrop-blur-xl md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button className="rounded-lg p-2 text-mute hover:bg-white/5 lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
            <div className="min-w-0">
              <div className="flex items-center gap-1 text-[11px] text-mute"><Link to="/app" className="hover:text-fg">Workspace</Link><ChevronRight size={11} /><span className="truncate">{title}</span></div>
              <h1 className="truncate font-display text-[17px] font-medium tracking-tight">{title}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/app/upload" className="hidden rounded-full bg-fg px-4 py-2 text-[12px] font-medium text-ink transition hover:bg-white sm:inline-block">New Investigation</Link>
            <Link to="/app/settings" className="flex items-center gap-2.5 rounded-full border border-line py-1 pl-1 pr-3 transition hover:border-mute/50" aria-label="Profile and settings">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-elev font-display text-[11px] font-semibold text-accent">{initials}</span>
              <span className="hidden text-[13px] sm:inline">{settings.name}</span>
            </Link>
          </div>
        </header>
        <AnimatePresence mode="wait">
          <motion.main key={pathname} className="app-main min-w-0 flex-1 px-4 py-7 md:px-8 md:py-9" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <Outlet />
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  )
}
