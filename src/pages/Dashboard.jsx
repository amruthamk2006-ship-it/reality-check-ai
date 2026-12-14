import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { motion } from 'framer-motion'
import { ArrowUpRight, FileVideo, Image as ImageIcon, Plus } from 'lucide-react'
import { ICONS as Icons } from '../utils/icons'
import { Button, Reveal, SimBadge, StatusBadge } from '../components/common/ui'
import { useApp } from '../context/AppContext'
import { MODULES, STATUS } from '../data/demo'
import { fmtDate } from '../utils/helpers'

function Stat({ label, value, tone, i }) {
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i, duration: 0.6 }} className="panel lift p-5">
      <div className="flex items-center justify-between text-xs text-mute"><span>{label}</span>{tone && <span className="h-2 w-2 rounded-full" style={{ background: tone }} />}</div>
      <div className="mt-4 font-display text-4xl font-medium tracking-tight">{value}</div>
    </motion.div>
  )
}

export default function Dashboard() {
  const { history, settings } = useApp()
  const nav = useNavigate()
  const counts = useMemo(() => ({
    total: history.length,
    manipulated: history.filter((h) => h.overall === 'manipulated').length,
    authentic: history.filter((h) => h.overall === 'authentic').length,
    inconclusive: history.filter((h) => h.overall === 'inconclusive').length,
  }), [history])

  const chart = useMemo(() => {
    const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i)); return d })
    return days.map((d) => {
      const next = new Date(d); next.setDate(d.getDate() + 1)
      const inDay = history.filter((h) => { const t = new Date(h.createdAt); return t >= d && t < next })
      return { day: d.toLocaleDateString(undefined, { weekday: 'short' }), Authentic: inDay.filter((h) => h.overall === 'authentic').length, Manipulated: inDay.filter((h) => h.overall === 'manipulated').length, Inconclusive: inDay.filter((h) => h.overall === 'inconclusive').length }
    })
  }, [history])

  const recent = history.slice(0, 5)
  const flaggedCount = (key) => history.filter((h) => h.modules?.find((m) => m.key === key)?.status === 'flagged').length

  return (
    <div className="mx-auto max-w-[1180px] space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-5 pb-2">
        <div>
          <h2 className="font-display text-[clamp(1.8rem,3.4vw,2.6rem)] font-medium tracking-tight">Welcome to RealityCheck AI</h2>
          <p className="mt-1.5 text-mute">Your digital media investigation workspace{settings.name ? `, ${settings.name}` : ''}.</p>
        </div>
        <Button to="/app/upload" arrow><Plus size={15} />New investigation</Button>
      </div>

      <div className="flex items-center gap-3"><SimBadge>Demo data</SimBadge><span className="text-xs text-mute">Figures reflect seeded demo entries plus your local analyses.</span></div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat i={0} label="Total analyses" value={counts.total} />
        <Stat i={1} label="Potentially manipulated" value={counts.manipulated} tone={STATUS.manipulated.hex} />
        <Stat i={2} label="Likely authentic" value={counts.authentic} tone={STATUS.authentic.hex} />
        <Stat i={3} label="Inconclusive" value={counts.inconclusive} tone={STATUS.inconclusive.hex} />
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Reveal className="panel lift p-6">
          <div className="mb-5 flex items-center justify-between"><h3 className="font-display text-lg">Detection activity</h3><span className="text-xs text-mute">Last 7 days</span></div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chart} barSize={18}>
                <CartesianGrid stroke="#252E39" strokeDasharray="2 6" vertical={false} />
                <XAxis dataKey="day" stroke="#9AA6B2" tickLine={false} axisLine={false} fontSize={11} />
                <YAxis stroke="#9AA6B2" tickLine={false} axisLine={false} fontSize={11} allowDecimals={false} width={24} />
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={{ background: '#171F29', border: '1px solid #252E39', borderRadius: 10, fontSize: 12 }} />
                <Bar dataKey="Manipulated" stackId="a" fill={STATUS.manipulated.hex} />
                <Bar dataKey="Inconclusive" stackId="a" fill={STATUS.inconclusive.hex} />
                <Bar dataKey="Authentic" stackId="a" fill={STATUS.authentic.hex} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Reveal>
        <Reveal delay={0.08} className="panel lift p-6">
          <h3 className="mb-5 font-display text-lg">Detection modules</h3>
          <ul className="space-y-4">
            {MODULES.map((m) => { const I = Icons[m.icon]; const n = flaggedCount(m.key)
              return (<li key={m.key} className="flex items-center gap-3 text-sm"><span className="grid h-8 w-8 place-items-center rounded-full bg-elev text-accent"><I size={15} strokeWidth={1.5} /></span><span className="flex-1">{m.title}</span><span className="font-mono text-xs text-mute">{n} flagged</span></li>) })}
          </ul>
          <Link to="/app/methods" className="mt-5 inline-flex items-center gap-1 text-xs text-accent hover:underline">How these work <ArrowUpRight size={12} /></Link>
        </Reveal>
      </div>

      <div className="grid gap-4">
        <Reveal className="panel lift overflow-hidden">
          <div className="flex items-center justify-between p-6 pb-4"><h3 className="font-display text-lg">Recent investigations</h3><Link to="/app/history" className="text-xs text-accent hover:underline">View all</Link></div>
          {recent.length === 0 ? <div className="p-10 pt-4 text-center text-sm text-mute">No investigations yet. <Link to="/app/upload" className="text-accent">Start one</Link>.</div> : (
            <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-y border-line text-[11px] text-mute"><tr><th className="px-6 py-2.5 font-medium">File</th><th className="py-2.5 font-medium">ID</th><th className="py-2.5 font-medium">Assessment</th><th className="px-6 py-2.5 font-medium">Date</th></tr></thead>
              <tbody>{recent.map((h) => (
                <tr key={h.id} onClick={() => nav(`/app/results/${h.id}`)} className="cursor-pointer border-b border-line/60 transition hover:bg-white/[0.02] last:border-0">
                  <td className="px-6 py-3.5"><span className="flex items-center gap-2.5">{h.media.kind === 'video' ? <FileVideo size={15} className="text-mute" /> : <ImageIcon size={15} className="text-mute" />}<span className="max-w-[170px] truncate">{h.media.name}</span></span></td>
                  <td className="py-3.5 font-mono text-xs text-mute">{h.id}</td>
                  <td className="py-3.5"><StatusBadge status={h.overall} /></td>
                  <td className="px-6 py-3.5 text-xs text-mute">{fmtDate(h.createdAt, { month: 'short', day: 'numeric' })}</td>
                </tr>))}</tbody>
            </table></div>)}
        </Reveal>
      </div>
    </div>
  )
}
