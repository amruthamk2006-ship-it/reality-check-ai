import MethodsList from '../components/landing/MethodsList'

export default function Methods() {
  return (
    <div className="mx-auto max-w-5xl">
      <h2 className="font-display text-3xl font-medium tracking-tight">Detection methods</h2>
      <p className="mb-8 mt-2 max-w-xl text-sm text-mute">What each technique checks, and where it is known to fail. Read these before relying on any finding.</p>
      <MethodsList />
    </div>
  )
}
