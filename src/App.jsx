import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from './components/layout/PublicLayout'
import AppLayout from './components/layout/AppLayout'
import { Toasts } from './components/common/ui'
import Home from './pages/Home'
import About from './pages/About'
import Technology from './pages/Technology'
import HowItWorks from './pages/HowItWorks'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Upload = lazy(() => import('./pages/Upload'))
const AnalysisProgress = lazy(() => import('./pages/AnalysisProgress'))
const Results = lazy(() => import('./pages/Results'))
const EvidenceViewer = lazy(() => import('./pages/EvidenceViewer'))
const Report = lazy(() => import('./pages/Report'))
const History = lazy(() => import('./pages/History'))
const Settings = lazy(() => import('./pages/Settings'))
const Methods = lazy(() => import('./pages/Methods'))

const Fallback = () => <div className="grid min-h-[40vh] place-items-center"><div className="h-px w-24 animate-pulse bg-accent/60" /></div>

export default function App() {
  return (
    <>
      <Suspense fallback={<Fallback />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/technology" element={<Technology />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
          </Route>
          <Route path="/app" element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="upload" element={<Upload />} />
            <Route path="analyzing" element={<AnalysisProgress />} />
            <Route path="results/:id" element={<Results />} />
            <Route path="evidence/:id" element={<EvidenceViewer />} />
            <Route path="report/:id" element={<Report />} />
            <Route path="history" element={<History />} />
            <Route path="reports" element={<History reportsView />} />
            <Route path="methods" element={<Methods />} />
            <Route path="settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <Toasts />
    </>
  )
}
