import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Menu, X } from 'lucide-react'
import { Button, Logo, Modal } from '../common/ui'
import { useApp } from '../../context/AppContext'
import { cn } from '../../utils/helpers'

const LINKS = [['/', 'Home'], ['/technology', 'Technology'], ['/how-it-works', 'How It Works'], ['/about', 'About']]

function SignInModal({ open, onClose }) {
  const { settings, setSettings, toast } = useApp()
  const nav = useNavigate()
  const [name, setName] = useState(settings.name)
  const [email, setEmail] = useState(settings.email)
  const submit = (e) => {
    e.preventDefault()
    setSettings((s) => ({ ...s, name: name.trim() || s.name, email: email.trim() || s.email }))
    toast('Signed in to the local demo workspace', 'success')
    onClose(); nav('/app')
  }
  return (
    <Modal open={open} onClose={onClose} title="Sign in">
      <form onSubmit={submit} className="space-y-4">
        <p className="rounded-lg border border-line bg-base p-3 text-[13px] leading-relaxed text-mute">This is a local demo workspace. No account is created and nothing is sent anywhere; your name is stored only in this browser.</p>
        <label className="block text-[13px] text-mute">Name<input className="input mt-1.5" value={name} onChange={(e) => setName(e.target.value)} /></label>
        <label className="block text-[13px] text-mute">Email<input type="email" className="input mt-1.5" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <Button type="submit" className="w-full">Enter workspace</Button>
      </form>
    </Modal>
  )
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [signIn, setSignIn] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    if (!open) return undefined
    const f = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [open])
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24)
    f(); window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 lg:px-6 lg:pt-4">
        <div className={cn('mx-auto max-w-[920px] border transition-all duration-300', open ? 'rounded-3xl' : 'rounded-full', open ? 'border-line bg-base shadow-[0_12px_40px_rgba(0,0,0,.6)]' : scrolled ? 'border-line bg-ink/85 shadow-[0_8px_30px_rgba(0,0,0,.45)] backdrop-blur-md' : 'border-line/60 bg-ink/50 backdrop-blur-sm')}>
          <div className="grid h-12 grid-cols-[1fr_auto] items-center pl-5 pr-2 lg:grid-cols-[auto_1fr_auto] lg:gap-6">
            <Link to="/" aria-label="RealityCheck AI home" className="shrink-0"><Logo /></Link>
            <nav className="hidden items-center justify-center gap-1 lg:flex" aria-label="Primary">
              {LINKS.map(([to, label]) => (
                <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cn('group relative rounded-full px-3.5 py-1.5 whitespace-nowrap text-[13px] font-medium transition-colors', isActive ? 'text-fg' : 'text-mute hover:bg-white/[0.04] hover:text-fg')}>
                  {({ isActive }) => <>{isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-white/[0.07]" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}<span className={cn('relative silver-text transition-opacity duration-200', !isActive && 'opacity-70 group-hover:opacity-100')}>{label}</span></>}
                </NavLink>
              ))}
            </nav>
            <div className="hidden items-center justify-end gap-1 lg:flex">
              <button onClick={() => setSignIn(true)} className="rounded-full px-3.5 py-1.5 text-[13px] font-medium text-mute transition hover:text-fg"><span className="silver-text opacity-70 transition-opacity duration-200 hover:opacity-100">Sign In</span></button>
              <Button to="/app/upload" size="sm" className="!rounded-full">Analyze Media</Button>
            </div>
            <button className="justify-self-end rounded-full p-2.5 text-fg lg:hidden" onClick={() => setOpen((o) => !o)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}>
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
          <AnimatePresence>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden lg:hidden">
                <div className="flex flex-col gap-1 px-3 pb-4 pt-1">
                  {LINKS.map(([to, label]) => (
                    <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cn('rounded-xl px-3 py-3 text-base font-medium transition-colors', isActive ? 'bg-white/[0.06] text-fg' : 'text-mute hover:text-fg')}>{label}</NavLink>
                  ))}
                  <div className="mt-3 flex gap-2">
                    <Button variant="secondary" onClick={() => { setOpen(false); setSignIn(true) }} className="flex-1">Sign In</Button>
                    <Button to="/app/upload" className="flex-1">Analyze Media</Button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
      <SignInModal open={signIn} onClose={() => setSignIn(false)} />
    </>
  )
}

function Footer() {
  const col = (title, items) => (
    <nav aria-label={title}>
      <div className="mb-5 font-mono text-[11px] tracking-[0.2em] text-mute">{title.toUpperCase()}</div>
      <ul className="space-y-3 text-sm text-mute">{items.map(([to, l]) => <li key={l}><Link className="link-u transition-colors hover:text-fg" to={to}>{l}</Link></li>)}</ul>
    </nav>
  )
  return (
    <footer className="border-t border-line bg-[#0D1117]">
      <div className="mx-auto grid max-w-[1200px] gap-12 px-5 py-16 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div>
          <Link to="/" aria-label="RealityCheck AI home"><Logo /></Link>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-mute">Explainable digital media forensics. Findings that show their evidence and their limits.</p>
          <p className="mt-6 font-display text-xs tracking-wide text-fg/80">Beyond the image. Behind the truth.</p>
        </div>
        {col('Explore', [['/', 'Home'], ['/technology', 'Technology'], ['/how-it-works', 'How It Works'], ['/about', 'About']])}
        {col('Workspace', [['/app/upload', 'Analyze Media'], ['/app', 'Dashboard'], ['/app/history', 'History']])}
        <div>
          <div className="mb-5 font-mono text-[11px] tracking-[0.2em] text-mute">PROJECT</div>
          <p className="text-sm leading-relaxed text-mute">College mini-project, Department of Computer Science.</p>
          <a href="mailto:realitycheck.project@example.edu" className="link-u mt-3 inline-block text-sm text-mute transition-colors hover:text-fg">realitycheck.project@example.edu</a>
        </div>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1200px] flex-col gap-2 px-5 py-6 text-xs leading-relaxed text-mute sm:px-8 md:flex-row md:justify-between">
          <span>© {new Date().getFullYear()} RealityCheck AI. Academic project.</span>
          <span className="md:max-w-xl md:text-right">Results shown in demo mode are simulated and not genuine detections. Demonstration photographs: CC0, see /images/CREDITS.txt.</span>
        </div>
      </div>
    </footer>
  )
}

export default function PublicLayout() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return (
    <div className="min-h-screen bg-ink">
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <Footer />
    </div>
  )
}
