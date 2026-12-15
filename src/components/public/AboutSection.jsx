import { useEffect } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

const POINTS = [
  ['Why it exists', 'RealityCheck AI is a college project about a simple question: when a picture or video is put in front of you, how do you decide whether to trust it? It explores how a forensic tool can help answer that without asking for blind faith.'],
  ['The problem', 'Synthetic and edited media are now cheap to make and quick to spread. A convincing fake does not need to fool everyone. It only needs to be believed long enough to do harm.'],
  ['Why authenticity matters', 'Journalism, investigations, research and everyday conversation all depend on shared evidence. When any image can be doubted, honest evidence loses weight too.'],
  ['Why explanation matters', 'A bare “real” or “fake” label gives a reader nothing to check. Findings that show where, why and how sure let a person weigh the evidence and disagree with it.'],
  ['The approach', 'Each file passes through a series of independent checks. Every check reports its own finding and confidence, shows the regions behind it, and states its limits. Results never claim certainty.'],
]

const HEAD = ['Evidence', 'you can', 'examine.']
const EASE = [0.16, 1, 0.3, 1]
const SORA = "Sora, 'Space Grotesk', Inter, system-ui, sans-serif"
const MONO = "'Space Mono', ui-monospace, Menlo, Consolas, monospace"
const SILVER = {
  background: 'linear-gradient(180deg, #FFFFFF 0%, #E9EDF2 38%, #B9C1CB 72%, #DDE2E8 100%)',
  WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', WebkitTextFillColor: 'transparent',
}

// Sora and Space Mono are used only by this section, so they are loaded from here.
function useSectionFonts() {
  useEffect(() => {
    const id = 'about-section-fonts'
    if (document.getElementById(id)) return
    const l = document.createElement('link')
    l.id = id; l.rel = 'stylesheet'
    l.href = 'https://fonts.googleapis.com/css2?family=Sora:wght@600;700;800&family=Space+Mono:wght@400;700&display=swap'
    document.head.appendChild(l)
  }, [])
}

export default function AboutSection({ heading = true }) {
  const reduce = useReducedMotion()
  useSectionFonts()
  return (
    <section className="border-t border-line bg-ink px-5 py-28 sm:px-8 md:py-44">
      <div className="mx-auto grid max-w-[1200px] gap-16 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        {heading && (
          <div className="lg:sticky lg:top-32 lg:self-start">
            <div className="mb-8 flex items-center gap-4 text-[11px] tracking-[0.24em] text-accent" style={{ fontFamily: MONO }}>
              <span className="h-px w-8 bg-accent/70" />ABOUT REALITYCHECK AI
            </div>
            <motion.h2 initial={reduce ? false : 'hidden'} whileInView="show" viewport={{ once: true, margin: '-10% 0px' }}
              className="text-[clamp(3rem,7.4vw,6.6rem)] font-extrabold leading-[0.96] tracking-[-0.045em]" style={{ fontFamily: SORA }} aria-label="Evidence you can examine.">
              {HEAD.map((l, i) => (
                <span key={l} className="block overflow-hidden pb-[0.1em] -mb-[0.1em]" aria-hidden style={{ paddingLeft: i === 1 ? '0.9em' : 0 }}>
                  <motion.span className="inline-block" style={SILVER} variants={{ hidden: { y: '110%' }, show: { y: 0 } }} transition={{ duration: 1.1, delay: i * 0.12, ease: EASE }}>{l}</motion.span>
                </span>
              ))}
            </motion.h2>
          </div>
        )}
        <div className={heading ? 'lg:pt-3' : 'lg:col-span-2'}>
          {POINTS.map(([t, d], i) => (
            <motion.div key={t}
              initial={reduce ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-8% 0px' }}
              transition={{ duration: 0.8, ease: EASE }}
              className={`grid gap-3 py-9 md:grid-cols-[2.6rem_1fr] md:gap-x-6 ${i ? 'border-t border-white/[0.07]' : ''}`}>
              <span className="pt-1 text-[12px] tracking-widest text-accent" style={{ fontFamily: MONO }}>0{i + 1}</span>
              <div>
                <h3 className="text-[clamp(1.15rem,1.7vw,1.4rem)] font-semibold tracking-[-0.02em] text-[#C4CBD4]" style={{ fontFamily: SORA }}>{t}</h3>
                <p className={`mt-3 max-w-[34rem] leading-[1.8] text-[#AAB4BE] ${i === 0 ? 'text-[17px]' : 'text-[15.5px]'}`}>{d}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
