import { useReducedMotion } from '../../lib/useReducedMotion'
import { Button } from './Button'
import { Label } from './Layout'
import { SplitText } from './motion/SplitText'
import { EarthGlobe } from './EarthGlobe'

/* Home hero: centred statement with the globe rising from the foot. */
export function Hero() {
  const still = useReducedMotion()
  return (
    <section className="relative overflow-hidden px-7 pt-16 text-center md:pt-24">
      <div className="mx-auto max-w-4xl">
        <Label className="justify-center">Sovereign AI infrastructure company</Label>
        <SplitText
          className="mt-6 text-balance font-display text-[2.75rem] font-normal leading-[1.02] tracking-[-0.02em] md:text-[4.5rem] lg:text-[5.25rem]"
          words={[
            { t: 'We make your enterprise' },
            { t: 'AI native.', accent: 'italic text-ember' },
          ]}
        />
        <p className="mx-auto mt-6 max-w-[640px] text-pretty text-[1.0625rem] leading-relaxed text-ink-soft md:text-lg">
          From agentic automation and voice AI to real-time decision intelligence, Arinox delivers
          enterprise AI where you decide: in your building, in your cloud, or on infrastructure we
          bundle for you. Your data stays under your control.
        </p>
        <div className="mt-9 flex justify-center">
          <Button to="/contact" variant="ember">Book a call</Button>
        </div>
      </div>

      <div className="relative mx-auto mt-10 h-[300px] max-w-[68.5rem] sm:h-[400px] lg:h-[470px]">
        <div className="absolute left-1/2 top-0 w-[130%] max-w-[860px] -translate-x-1/2 sm:w-full">
          <EarthGlobe still={still} />
        </div>
      </div>
    </section>
  )
}
