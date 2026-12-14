import { useState } from 'react'
import { Button, Modal } from '../components/common/ui'
import { useApp } from '../context/AppContext'
import { LIMITS } from '../utils/media'
import { API_BASE, USE_DEMO } from '../services/api'

function Section({ title, desc, children }) {
  return (
    <section className="panel grid gap-6 p-6 md:grid-cols-[240px_1fr]">
      <div><h3 className="font-display text-lg">{title}</h3>{desc && <p className="mt-1 text-[13px] leading-relaxed text-mute">{desc}</p>}</div>
      <div className="space-y-4">{children}</div>
    </section>
  )
}
function Toggle({ label, hint, checked, onChange }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-6">
      <span><span className="block text-sm">{label}</span>{hint && <span className="block text-xs text-mute">{hint}</span>}</span>
      <button type="button" role="switch" aria-checked={checked} onClick={() => onChange(!checked)} className={`relative h-6 w-11 shrink-0 rounded-full border transition ${checked ? 'border-accent/60 bg-accent/25' : 'border-line bg-base'}`}>
        <span className={`absolute top-0.5 h-4.5 h-[18px] w-[18px] rounded-full transition-all ${checked ? 'left-[22px] bg-accent' : 'left-0.5 bg-mute'}`} />
      </button>
    </label>
  )
}

export default function Settings() {
  const { settings, setSettings, clearHistory, resetDemoData, toast, history } = useApp()
  const [form, setForm] = useState({ name: settings.name, email: settings.email, role: settings.role })
  const [confirm, setConfirm] = useState(null)
  const set = (k) => (v) => setSettings((s) => ({ ...s, [k]: v }))

  return (
    <div className="mx-auto max-w-[900px] space-y-5">
      <div><h2 className="font-display text-3xl font-medium tracking-tight">Settings</h2><p className="mt-1.5 text-sm text-mute">Preferences are stored in this browser only.</p></div>

      <Section title="Profile" desc="Shown in the workspace header. Not linked to any account.">
        <form className="grid gap-4 sm:grid-cols-2" onSubmit={(e) => { e.preventDefault(); setSettings((s) => ({ ...s, ...form })); toast('Profile saved', 'success') }}>
          <label className="text-[13px] text-mute">Name<input className="input mt-1.5" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label className="text-[13px] text-mute">Email<input type="email" className="input mt-1.5" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label className="text-[13px] text-mute sm:col-span-2">Role<input className="input mt-1.5" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} /></label>
          <div className="sm:col-span-2"><Button size="sm" type="submit">Save profile</Button></div>
        </form>
      </Section>

      <Section title="Appearance" desc="The interface uses a single dark theme designed for reviewing imagery.">
        <Toggle label="Reduce motion" hint="Follows your system setting automatically; this toggle is shown for reference." checked={window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false} onChange={() => toast('Change “Reduce motion” in your operating-system settings', 'info')} />
      </Section>

      <Section title="Notifications">
        <Toggle label="In-app confirmations" hint="Show a brief message after actions such as downloads and deletions." checked={settings.notifications} onChange={set('notifications')} />
      </Section>

      <Section title="History" desc="Controls whether finished analyses are saved in this browser.">
        <Toggle label="Save analyses to history" checked={settings.keepHistory} onChange={set('keepHistory')} />
        <div className="flex flex-wrap gap-3 pt-1">
          <Button size="sm" variant="secondary" onClick={() => setConfirm('reset')}>Restore demo history</Button>
          <Button size="sm" variant="danger" onClick={() => setConfirm('clear')}>Clear all history ({history.length})</Button>
        </div>
      </Section>

      <Section title="Privacy & file handling">
        <ul className="space-y-2 text-[13.5px] leading-relaxed text-mute">
          <li>• {USE_DEMO ? 'Demo mode: files are read only in your browser tab and are never uploaded.' : `API mode: files are sent to ${API_BASE} for analysis.`}</li>
          <li>• History stores a small thumbnail and the result summary in local storage, not the original file.</li>
          <li>• Limits: images up to {LIMITS.imageMB} MB (JPG, PNG, WEBP); videos up to {LIMITS.videoMB} MB (MP4, MOV).</li>
        </ul>
      </Section>

      <Section title="About this application">
        <dl className="grid grid-cols-2 gap-3 text-sm"><dt className="text-mute">Version</dt><dd>0.1.0 (frontend)</dd><dt className="text-mute">Mode</dt><dd>{USE_DEMO ? 'Demonstration (simulated results)' : 'Backend API'}</dd><dt className="text-mute">API base URL</dt><dd className="break-all font-mono text-xs">{API_BASE}</dd></dl>
      </Section>

      <Modal open={!!confirm} onClose={() => setConfirm(null)} title={confirm === 'clear' ? 'Clear all history?' : 'Restore demo history?'}>
        <p className="text-sm text-mute">{confirm === 'clear' ? 'Every stored investigation will be removed from this browser. This cannot be undone.' : 'Your current history will be replaced by the seeded demo entries.'}</p>
        <div className="mt-6 flex justify-end gap-3"><Button size="sm" variant="secondary" onClick={() => setConfirm(null)}>Cancel</Button><Button size="sm" variant={confirm === 'clear' ? 'danger' : 'primary'} onClick={() => { confirm === 'clear' ? clearHistory() : resetDemoData(); setConfirm(null); toast(confirm === 'clear' ? 'History cleared' : 'Demo history restored', 'success') }}>Confirm</Button></div>
      </Modal>
    </div>
  )
}
