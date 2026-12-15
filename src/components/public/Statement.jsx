import { motion, useReducedMotion } from 'framer-motion'

const LINES = ['Seeing is no longer', 'believing.']
const EASE = [0.16, 1, 0.3, 1]

// Polished silver: bright head, chrome mid-tone that stays readable, soft lower highlight.
const SILVER = {
  background: 'linear-gradient(180deg, #FFFFFF 0%, #EEF1F5 34%, #C4CBD4 66%, #E6EAEF 100%)',
  WebkitBackgroundClip: 'text', backgroundClip: 'text',
  color: 'transparent', WebkitTextFillColor: 'transparent',
  filter: 'drop-shadow(0 1px 0 rgba(0,0,0,.5)) drop-shadow(0 8px 22px rgba(0,0,0,.35))',
}

/** "The Problem": oversized headline revealed line by line, with the description beside the first line. */
export default function Statement() {
  const reduce = useReducedMotion()
  return (
    <section className="border-t border-line bg-ink px-5 py-24 sm:px-8 md:py-36">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-10 flex items-center gap-4 font-mono text-[11px] tracking-[0.22em] text-mute md:mb-14">
          <span className="h-px w-10 bg-accent/70" />01 / THE PROBLEM
        </div>

        <motion.div initial={reduce ? false : 'hidden'} whileInView="show" viewport={{ once: true, margin: '-12% 0px' }}
          className="grid items-end gap-x-10 lg:grid-cols-12">
          <h2 className="contents font-display text-[clamp(2.4rem,9.2vw,8.2rem)] font-semibold leading-[1.02] tracking-[-0.035em]" aria-label="Seeing is no longer believing.">
            {LINES.map((l, i) => (
              <span key={l} className={i === 0 ? 'block overflow-hidden pb-[0.12em] -mb-[0.12em] lg:col-span-12' : 'block overflow-hidden pb-[0.12em] -mb-[0.12em] lg:col-span-7'} aria-hidden>
                <motion.span className="inline-block pb-[0.04em]" style={SILVER}
                  variants={{ hidden: { y: '112%' }, show: { y: 0 } }}
                  transition={{ duration: 1.15, delay: i * 0.14, ease: EASE }}>
                  {l}
                </motion.span>
              </span>
            ))}
          </h2>
          <motion.p
            variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
            transition={{ duration: 1, delay: 0.55, ease: EASE }}
            className="mt-10 max-w-[26rem] border-l border-accent/50 pl-5 text-[16.5px] leading-relaxed text-mute lg:col-span-5 lg:mt-0 lg:max-w-[24rem] lg:justify-self-end lg:pb-[0.7vw]">
            Generative tools and editing software now produce pictures that pass a casual look. A trustworthy answer needs evidence you can inspect, not a verdict you are asked to accept.
          </motion.p>
        </motion.div>
      </div>
    </section>
  )
}
