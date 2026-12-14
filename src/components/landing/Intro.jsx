import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Reveal, SplitHeading } from '../common/ui'
import { portraitUrl } from '../../utils/portrait'

const CAPS = ['AI Media Detection', 'Image Forensics', 'Video Analysis', 'Face Replacement Detection', 'Visual Anomaly Detection']

export function CapabilityStrip() {
  return (
    <section id="capabilities" className="border-y border-line bg-base">
      <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-x-10 gap-y-4 px-5 py-7 md:px-10">
        {CAPS.map((c, i) => (
          <Reveal key={c} delay={i * 0.06} y={10} className="flex items-center gap-3">
            <span className="font-mono text-[10px] text-accent">0{i + 1}</span>
            <span className="font-display text-[15px] tracking-wide text-fg/90">{c}</span>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

const THREATS = [
  ['AI-generated images', 'Photorealistic scenes and people that never existed, produced in seconds from a text prompt.'],
  ['Deepfake videos', 'Synthetic footage in which speech and expression are fabricated frame by frame.'],
  ['Face-swapped images', 'One person’s face blended onto another body, often shared as if it were a real photograph.'],
  ['Manipulated photographs', 'Real images quietly altered by cloning, splicing or retouching to change what they appear to show.'],
]

export function Problem() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const [src, setSrc] = useState('')
  useEffect(() => { setSrc(portraitUrl('original')) }, [])
  return (
    <section ref={ref} className="relative overflow-hidden py-28 md:py-44">
      <div className="mx-auto grid max-w-[1320px] gap-16 px-5 md:px-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-24">
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: '-10%' }} className="relative mx-auto aspect-[4/5] w-full max-w-md lg:max-w-none">
          <motion.div variants={{ hidden: { clipPath: 'inset(0 0 100% 0)' }, show: { clipPath: 'inset(0 0 0% 0)' } }} transition={{ duration: 1.5, ease: [0.76, 0, 0.24, 1] }} className="absolute inset-0 overflow-hidden rounded-sm">
          <motion.img style={{ y: imgY }} src={src} alt="Portrait photograph under inspection" className="absolute inset-0 h-[116%] w-full object-cover grayscale-[.15]" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
          <div className="scanline pointer-events-none absolute inset-x-0 h-px bg-accent/50" />
          <div className="pointer-events-none absolute inset-0 rounded-sm border border-line" />
          <div className="absolute bottom-4 left-4 right-4 flex justify-between font-mono text-[10px] text-fg/70"><span>Fig. 01 — Which part is real?</span><span>Illustrative</span></div>
        </motion.div>
        </motion.div>
        <div className="flex flex-col justify-center">
          <div className="eyebrow mb-6">The problem</div>
          <SplitHeading as="h2" inView text={'Seeing is no longer believing.'} className="h-display text-[clamp(1.8rem,3.4vw,2.6rem)]" />
          <Reveal delay={0.1} className="mt-8 max-w-xl text-[17px] leading-[1.7] text-mute">
            Generative tools have made convincing fabrication cheap and fast. A photograph or a clip is no longer evidence on its own, and a simple real-or-fake label from a black box is hard to trust either.
          </Reveal>
          <ul className="mt-12 divide-y divide-line border-y border-line">
            {THREATS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 0.07} y={14} className="group grid grid-cols-[2.2rem_1fr] gap-x-3 py-5 transition-colors hover:bg-white/[0.015]">
                <span className="pt-1 font-mono text-[11px] text-accent">0{i + 1}</span>
                <div><div className="font-display text-lg tracking-tight transition-transform duration-500 group-hover:translate-x-1">{t}</div><p className="mt-1 text-sm leading-relaxed text-mute">{d}</p></div>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
