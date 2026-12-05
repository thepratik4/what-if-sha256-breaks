'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, ShieldCheck } from 'lucide-react';
import { Earth3DCanvas } from '@/components/story/scenes/Earth3DCanvas';

interface Screen08Props {
  onReplay: () => void;
  skipAnimation: boolean;
  animKey: number;
}

interface PillarSpec {
  id: string;
  label: string;
  standard: string;
  role: string;
}

const FUTURE_PILLARS: readonly PillarSpec[] = [
  {
    id: 'sha3',
    label: 'SHA3-256',
    standard: 'NIST FIPS 202',
    role: 'Independent Keccak sponge hash replacing SHA-2 commitments if structural weaknesses emerge.',
  },
  {
    id: 'ml-dsa',
    label: 'ML-DSA',
    standard: 'NIST FIPS 204',
    role: 'Lattice-based post-quantum digital signatures replacing vulnerable elliptic-curve authorization.',
  },
  {
    id: 'slh-dsa',
    label: 'SLH-DSA',
    standard: 'NIST FIPS 205',
    role: 'Stateless hash-based post-quantum signatures offering conservative mathematical security.',
  },
];

export function Screen08TheFuture({
  onReplay,
  skipAnimation,
  animKey,
}: Screen08Props) {
  const [phase, setPhase] = useState<'broken' | 'restored'>(
    skipAnimation ? 'restored' : 'broken',
  );
  const [selectedPillar, setSelectedPillar] = useState<string>('sha3');

  useEffect(() => {
    if (skipAnimation) return;
    const timer = window.setTimeout(() => {
      setPhase('restored');
    }, 900);
    return () => window.clearTimeout(timer);
  }, [skipAnimation]);

  const activePillar =
    FUTURE_PILLARS.find((p) => p.id === selectedPillar) ?? FUTURE_PILLARS[0];

  return (
    <div
      key={animKey}
      className="relative w-full h-full flex flex-col justify-between overflow-hidden px-4 sm:px-8 py-5 sm:py-7"
    >
      {/* Full-Viewport 3D Global Network Transitioning from Broken Red -> Restored Emerald */}
      <div className="absolute inset-0 z-0">
        <Earth3DCanvas
          variant={phase === 'broken' ? 'compromised' : 'restored'}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[radial-gradient(circle_at_center,rgba(5,7,10,0.22)_0%,rgba(5,7,10,0.74)_68%,#05070A_100%)]"
        />
      </div>

      {/* Top Status Indicator */}
      <div className="relative z-10 flex items-center justify-center">
        <div
          data-testid="scene08-network-status"
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded border font-mono text-[11px] tracking-widest uppercase transition-colors ${
            phase === 'restored'
              ? 'bg-[#05070A]/90 border-[#3FB950]/45 text-[#3FB950]'
              : 'bg-[#05070A]/90 border-[#F85149]/45 text-[#F85149]'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {phase === 'restored'
              ? 'UPGRADED NODES · RECONNECTED CHAIN · TRUST RESTORED'
              : 'MIGRATING FROM COMPROMISED NETWORK...'}
          </span>
        </div>
      </div>

      {/* Center Editorial Conclusion */}
      <div className="relative z-10 max-w-3xl mx-auto text-center space-y-5 my-auto">
        <motion.h1
          initial={skipAnimation ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: skipAnimation ? 0 : 0.25 }}
          className="text-4xl sm:text-6xl font-bold tracking-tight text-[#F0F6FC] leading-[1.08]"
        >
          Cryptography evolves.
          <br />
          <span className="text-[#3FB950]">Trust survives.</span>
        </motion.h1>

        <motion.p
          initial={skipAnimation ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: skipAnimation ? 0 : 0.55 }}
          className="text-base sm:text-xl text-[#C9D1D9] max-w-2xl mx-auto leading-relaxed"
        >
          The question is not whether algorithms last forever. It&apos;s whether we
          can replace them before trust disappears.
        </motion.p>

        {/* Interactive Next-Gen Algorithm Labels */}
        <motion.div
          initial={skipAnimation ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: skipAnimation ? 0 : 0.8 }}
          className="space-y-3 pt-2"
        >
          <div
            role="tablist"
            aria-label="Next-generation cryptographic standards"
            className="flex flex-wrap items-center justify-center gap-2.5"
          >
            {FUTURE_PILLARS.map((item) => {
              const selected = item.id === selectedPillar;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setPhase('restored');
                    setSelectedPillar(item.id);
                  }}
                  className={`px-4 py-2 rounded-md border font-mono text-xs sm:text-sm font-semibold tracking-wider transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#3FB950] border-[#3FB950] text-[#05070A]'
                      : 'bg-[#05070A]/90 border-white/[0.16] text-[#E6EDF3] hover:border-[#3FB950]/70'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <div
            data-testid="scene08-pillar-detail"
            className="max-w-xl mx-auto px-4 py-2.5 rounded-md bg-[#05070A]/90 border border-white/[0.1] text-xs sm:text-sm text-[#C9D1D9]"
          >
            <span className="font-mono text-[#3FB950] mr-2">
              {activePillar.standard}
            </span>
            <span>{activePillar.role}</span>
          </div>
        </motion.div>

        {/* Primary Replay CTA */}
        <motion.div
          initial={skipAnimation ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: skipAnimation ? 0 : 1.0 }}
          className="pt-2"
        >
          <button
            type="button"
            onClick={onReplay}
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-md bg-[#2F81F7] hover:bg-[#388BFD] text-[#F0F6FC] font-mono text-sm font-semibold tracking-wider transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2F81F7]"
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>REPLAY EXPERIENCE</span>
          </button>
        </motion.div>
      </div>

      {/* Bottom Whisper */}
      <div className="relative z-10 text-center font-mono text-[11px] text-[#7D8590]">
        New Hash Algorithms · Post-Quantum Signatures · Cryptographic Agility
      </div>
    </div>
  );
}
