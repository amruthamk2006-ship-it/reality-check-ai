import { Aperture, Layers, PenLine, ScanFace, Sparkles } from 'lucide-react'
import { Reveal, SplitHeading } from '../common/ui'
import { cn } from '../../utils/helpers'
import { CopyMove, EditLog, FaceLandmarks, LightField, SkinInspect } from './Visuals'

const FEATURES = [
  { icon: Sparkles, title: 'AI-Generated Media', copy: 'Synthetic images carry statistical fingerprints that human eyes miss. We examine frequency structure, micro-texture and noise to look for the signature of generation.', Visual: SkinInspect, layout: 'left' },
  { icon: Layers, title: 'Image Manipulation', copy: 'Cloning, splicing and retouching disturb the way a photograph compresses and carries noise. Error-level views make those disturbances visible.', Visual: CopyMove, layout: 'right' },
  { icon: ScanFace, title: 'Face Replacement', copy: 'Swapped faces rarely blend perfectly. We look at boundary transitions, landmark geometry and — in video — how the face behaves from frame to frame.', Visual: FaceLandmarks, layout: 'left' },
  { icon: PenLine, title: 'Suspicious Editing', copy: 'Metadata, compression history and quantisation tables record how a file has been handled. Contradictions between them are worth a closer look.', Visual: EditLog, layout: 'right' },
  { icon: Aperture, title: 'Visual Inconsistencies', copy: 'Real scenes obey physics. Shadows, highlights and perspective that disagree within one frame are strong leads for manual review.', Visual: LightField, layout: 'left' },
]

export default function Features() {
  return (
    <section className="border-t border-line bg-base py-28 md:py-40">
      <div className="mx-auto max-w-[1320px] px-5 md:px-10">
        <div className="eyebrow mb-6">Detection capabilities</div>
        <SplitHeading as="h2" inView text={'Every pixel tells a story.'} className="h-display text-[clamp(1.8rem,3.4vw,2.6rem)]" />
        <div className="mt-24 space-y-px">
          {FEATURES.map(({ icon: Icon, title, copy, Visual, layout }, i) => (
            <Reveal key={title} className={cn('group grid items-center gap-10 border-t border-line py-14 md:grid-cols-2 md:gap-20 md:py-20', i === FEATURES.length - 1 && 'border-b')}>
              <div className={cn(layout === 'right' && 'md:order-2')}>
                <div className="mb-6 flex items-center gap-4">
                  <span className="font-mono text-[11px] text-accent">0{i + 1}</span>
                  <span className="grid h-10 w-10 place-items-center rounded-full border border-line text-fg transition-all duration-500 group-hover:border-accent/60 group-hover:text-accent"><Icon size={18} strokeWidth={1.5} /></span>
                </div>
                <h3 className="font-display text-3xl font-medium tracking-tight md:text-[2.6rem] md:leading-[1.05]">{title}</h3>
                <p className="mt-5 max-w-md text-[16px] leading-[1.7] text-mute">{copy}</p>
              </div>
              <div className={cn('flex', layout === 'right' ? 'md:order-1 md:justify-start' : 'md:justify-end')}><div className="w-full max-w-[440px]"><Visual /></div></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
