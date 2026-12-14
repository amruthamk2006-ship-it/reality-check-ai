import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import DitherVeil from './DitherVeil'
import { Button } from '../common/ui'

const ease = [0.16, 1, 0.3, 1]
const rise = (delay) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { delay, duration: 0.8, ease } })

const hasGL2 = () => { try { return !!document.createElement('canvas').getContext('webgl2') } catch { return false } }

export default function Hero() {
  const reduce = useReducedMotion()
  const [gl] = useState(hasGL2)
  return (
    <section className="relative isolate overflow-hidden bg-ink px-5 pb-16 pt-28 sm:px-8 lg:flex lg:min-h-[100svh] lg:items-center lg:pb-20">
      <div className="mx-auto grid w-full max-w-[1200px] items-center gap-12 lg:grid-cols-2 lg:gap-16">
        {/* left: information */}
        <div className="flex flex-col items-start text-left">
          <motion.div {...rise(0.1)} className="mb-6 text-xs font-medium tracking-[0.18em] text-accent/90">EXPLAINABLE MEDIA FORENSICS</motion.div>
          <motion.h1 {...rise(0.25)} className="font-display text-[clamp(2.6rem,5.4vw,4.8rem)] font-bold leading-[1.04] tracking-tight silver-text">
            CAN YOU TRUST<br />WHAT YOU SEE?
          </motion.h1>
          <motion.p {...rise(0.45)} className="mt-6 max-w-[28rem] text-base leading-relaxed text-mute sm:text-lg">
            Uncover digital manipulation. Detect synthetic media. Discover the evidence hidden within every frame.
          </motion.p>
          <motion.div {...rise(0.65)} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button to="/app/upload" size="lg" arrow>Analyze Your Media</Button>
            <Button to="/technology" size="lg" variant="secondary">Explore Technology</Button>
          </motion.div>
        </div>

        {/* right: interactive DitherVeil (home page only) */}
        <motion.div
          initial={{ opacity: 0, scale: reduce ? 1 : 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4, duration: 1.1, ease }}
          className="relative mx-auto aspect-[4/5] w-full max-w-[460px] overflow-hidden rounded-2xl bg-ink sm:aspect-square sm:max-w-[520px] lg:max-w-none lg:aspect-[4/5] lg:justify-self-end"
        >
          {gl && (
            <DitherVeil
              src="/images/dither-source.jpg"
              fit="cover"
              pattern="floyd"
              palette="duotone"
              pixelSize={2}
              inkColor="#080A0D"
              paperColor="#E8EBEF"
              contrast={1.1}
              revealRadius={150}
              softness={0.6}
              linger={reduce ? 0.4 : 1.2}
              rim={0}
              clickBurst={!reduce}
            />
          )}
        </motion.div>
      </div>
    </section>
  )
}
