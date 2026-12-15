import { motion, useReducedMotion } from 'framer-motion'
import { Button } from '../common/ui'

const rise = (reduce, delay) => reduce ? {} : ({ initial: { opacity: 0, y: 22 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-10% 0px' }, transition: { duration: 0.9, delay, ease: [0.16, 1, 0.3, 1] } })

export default function ClosingCTA() {
  const reduce = useReducedMotion()
  return (
    <section className="border-t border-line bg-ink px-5 py-32 text-center sm:px-8 md:py-48">
      <div className="mx-auto max-w-[1000px]">
        <motion.h2 {...rise(reduce, 0)} className="font-display text-[clamp(2.4rem,6.4vw,5.6rem)] font-semibold leading-[1.02] tracking-[-0.03em] silver-text">
          Question the image.<br />Examine the evidence.
        </motion.h2>
        <motion.div {...rise(reduce, 0.2)} className="mt-12 flex flex-col items-center gap-5">
          <Button to="/app/upload" size="lg" arrow>Analyze Media</Button>
          <span className="text-[13px] text-mute"><span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-accent align-middle" />No account needed. Files stay in your browser in demo mode.</span>
        </motion.div>
      </div>
    </section>
  )
}
