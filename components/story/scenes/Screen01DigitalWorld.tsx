'use client';

import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { Earth3DCanvas } from '@/components/story/scenes/Earth3DCanvas';

interface Screen01Props {
  onEnter: () => void;
  skipAnimation: boolean;
  animKey: number;
}

const FLOATING_LABELS = [
  { label: 'Banking', className: 'top-[18%] left-[12%] sm:left-[18%]', delay: 0.3 },
  { label: 'Passwords', className: 'top-[22%] right-[10%] sm:right-[18%]', delay: 0.5 },
  { label: 'Bitcoin', className: 'top-[52%] left-[7%] sm:left-[13%]', delay: 0.7 },
  { label: 'Software', className: 'top-[55%] right-[8%] sm:right-[14%]', delay: 0.9 },
  { label: 'Internet', className: 'bottom-[24%] left-1/2 -translate-x-1/2', delay: 1.1 },
];

export function Screen01DigitalWorld({
  onEnter,
  skipAnimation,
  animKey,
}: Screen01Props) {
  const d = (sec: number) => (skipAnimation ? 0 : sec);

  return (
    <div
      key={animKey}
      className="relative w-full h-full flex flex-col items-center justify-between py-6 px-4 sm:px-8 overflow-hidden"
    >
      {/* Full-viewport 3D Digital Earth Canvas */}
      <div className="absolute inset-0 z-0">
        <Earth3DCanvas variant="trust" />
        {/* Soft vignette scrim so headline and labels stay razor-legible */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(5,7,10,0.12)_0%,rgba(5,7,10,0.68)_70%,#05070A_100%)]"
        />
      </div>

      {/* Subtle Floating Infrastructure Labels around the Globe */}
      <div className="absolute inset-0 z-10 pointer-events-none hidden sm:block">
        {FLOATING_LABELS.map((item) => (
          <motion.div
            key={item.label}
            initial={skipAnimation ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: d(item.delay) }}
            className={`absolute ${item.className} flex items-center gap-2 font-mono text-xs tracking-widest uppercase text-[#9CC4FF]`}
          >
            <span className="w-4 h-px bg-[#2F81F7]/70" aria-hidden="true" />
            <span>{item.label}</span>
          </motion.div>
        ))}
      </div>

      {/* Top Spacer */}
      <div className="relative z-20 pt-2 text-center">
        <motion.p
          initial={skipAnimation ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: d(0.1) }}
          className="font-mono text-[11px] tracking-[0.22em] text-[#8B949E] uppercase"
        >
          Interactive Documentary · Fictional Hypothetical Scenario
        </motion.p>
      </div>

      {/* Center Editorial Reveal */}
      <div className="relative z-20 max-w-3xl mx-auto text-center space-y-5 my-auto">
        <motion.h1
          initial={skipAnimation ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: d(0.2), ease: [0.16, 1, 0.3, 1] }}
          className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-[#F0F6FC] leading-[1.06]"
        >
          Everything runs on trust.
        </motion.h1>

        <motion.p
          initial={skipAnimation ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: d(0.85), ease: [0.16, 1, 0.3, 1] }}
          className="text-lg sm:text-2xl text-[#C9D1D9] font-normal max-w-2xl mx-auto leading-snug"
        >
          What if the mathematics behind that trust suddenly failed?
        </motion.p>

        {/* Mobile inline labels */}
        <div className="flex sm:hidden flex-wrap justify-center gap-x-4 gap-y-1 font-mono text-[11px] text-[#8B949E] pt-1">
          {FLOATING_LABELS.map((item) => (
            <span key={item.label}>{item.label}</span>
          ))}
        </div>

        <motion.div
          initial={skipAnimation ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: d(1.25) }}
          className="pt-4"
        >
          <button
            type="button"
            onClick={onEnter}
            className="inline-flex items-center gap-3 px-7 py-3.5 rounded-md bg-[#2F81F7] hover:bg-[#388BFD] text-[#F0F6FC] font-mono text-sm font-semibold tracking-wider transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F81F7]"
          >
            <span>ENTER THE SIMULATION</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </motion.div>
      </div>

      {/* Bottom Whisper */}
      <div className="relative z-20 pb-2 text-center font-mono text-[11px] text-[#7D8590]">
        WHAT IF <span className="whitespace-nowrap">SHA-256</span> BREAKS? — The Day Digital Trust Dies.
      </div>
    </div>
  );
}
