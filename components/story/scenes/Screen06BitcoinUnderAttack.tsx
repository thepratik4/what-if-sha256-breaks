'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  BitcoinChain3DCanvas,
  type Chain3DScenario,
} from '@/components/story/scenes/BitcoinChain3DCanvas';

interface Screen06Props {
  skipAnimation: boolean;
  animKey: number;
}

type AttackScenarioKey = Exclude<Chain3DScenario, 'restored'>;

interface ScenarioMeta {
  id: AttackScenarioKey;
  shortLabel: string;
  shaStatus: string;
  shaTone: 'amber' | 'red' | 'green';
  keyStatus: string;
  keyTone: 'green' | 'red';
  summary: string;
}

const SCENARIOS: readonly ScenarioMeta[] = [
  {
    id: 'collision',
    shortLabel: 'A. SHA-256 Collision Fails',
    shaStatus: 'COMMITMENTS COMPROMISED',
    shaTone: 'amber',
    keyStatus: 'PRIVATE KEYS INTACT',
    keyTone: 'green',
    summary:
      'Two different transactions share one hash commitment—threatening Merkle proofs and txids, while secp256k1 wallet keys stay secure.',
  },
  {
    id: 'preimage',
    shortLabel: 'B. SHA-256 Preimage Fails',
    shaStatus: 'PROOF-OF-WORK COLLAPSED',
    shaTone: 'red',
    keyStatus: 'PRIVATE KEYS INTACT',
    keyTone: 'green',
    summary:
      'Attackers forge valid block hashes instantly, enabling deep chain reorganizations—yet secp256k1 spend signatures are not broken.',
  },
  {
    id: 'quantum-ecc',
    shortLabel: 'C. Quantum vs secp256k1',
    shaStatus: 'PROOF-OF-WORK INTACT',
    shaTone: 'green',
    keyStatus: 'EXPOSED PUBLIC KEYS AT RISK',
    keyTone: 'red',
    summary:
      'Shor’s algorithm threatens exposed secp256k1 public keys and signatures—a separate cryptographic layer from SHA-256 mining.',
  },
];

function toneClass(tone: 'amber' | 'red' | 'green') {
  if (tone === 'red') return 'text-[#F85149]';
  if (tone === 'amber') return 'text-[#D29922]';
  return 'text-[#3FB950]';
}

export function Screen06BitcoinUnderAttack({
  skipAnimation,
  animKey,
}: Screen06Props) {
  const [scenario, setScenario] = useState<AttackScenarioKey>('preimage');
  const active = SCENARIOS.find((s) => s.id === scenario) ?? SCENARIOS[1];

  return (
    <div
      key={animKey}
      className="relative w-full h-full flex flex-col justify-between overflow-hidden px-4 sm:px-8 py-4 sm:py-6"
    >
      {/* Full-Viewport 3D Blockchain Network Stage (65-75% clear unobstructed center) */}
      <div className="absolute inset-0 z-0">
        <BitcoinChain3DCanvas scenario={scenario} />
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none bg-[linear-gradient(180deg,rgba(5,7,10,0.82)_0%,rgba(5,7,10,0.06)_24%,rgba(5,7,10,0.06)_70%,rgba(5,7,10,0.92)_100%)]"
        />
      </div>

      {/* Top Overlay: Concise Title + Primitive Separation Telemetry (Solid dark HUD, no backdrop-blur) */}
      <motion.div
        initial={skipAnimation ? false : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative z-10 max-w-5xl w-full mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-3"
      >
        <div className="space-y-1">
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#8B949E] uppercase">
            Hypothetical Crisis · Two Separate Cryptographic Layers
          </p>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F0F6FC]">
            Bitcoin under attack.
          </h1>
        </div>

        {/* Explicit Separation Readout (Clean stacked instrument box, zero wrapping artifacts) */}
        <div className="flex flex-col gap-1 font-mono text-[11px] bg-[#05070A]/92 border border-white/[0.12] rounded-md px-4 py-2.5 shrink-0">
          <div className="flex items-center justify-between gap-4 whitespace-nowrap">
            <span className="text-[#7D8590]">CORE CHAIN · SHA-256</span>
            <span
              data-testid="scene06-sha-status"
              className={`font-semibold ${toneClass(active.shaTone)}`}
            >
              {active.shaStatus}
            </span>
          </div>
          <div className="flex items-center justify-between gap-4 whitespace-nowrap">
            <span className="text-[#7D8590]">UPPER ORBIT · secp256k1</span>
            <span
              data-testid="scene06-key-status"
              className={`font-semibold ${toneClass(active.keyTone)}`}
            >
              {active.keyStatus}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Unobstructed 3D Center Spacer */}
      <div className="flex-1 pointer-events-none" aria-hidden="true" />

      {/* Bottom Interactive Scenario Selector + Short Explanation */}
      <div className="relative z-10 max-w-4xl w-full mx-auto space-y-3">
        <motion.p
          key={active.id}
          initial={skipAnimation ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          data-testid="scene06-summary"
          className="text-center text-sm sm:text-base text-[#E6EDF3] max-w-2xl mx-auto leading-snug bg-[#05070A]/88 border border-white/[0.08] rounded-md px-4 py-2.5"
        >
          {active.summary}
        </motion.p>

        <div
          role="tablist"
          aria-label="Bitcoin attack scenario selector"
          className="grid grid-cols-1 sm:grid-cols-3 gap-2"
        >
          {SCENARIOS.map((item) => {
            const selected = item.id === scenario;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setScenario(item.id)}
                className={`px-3.5 py-2.5 rounded-md border font-mono text-xs font-medium tracking-wide transition-colors cursor-pointer text-center ${
                  selected
                    ? 'bg-[#2F81F7] border-[#2F81F7] text-[#F0F6FC]'
                    : 'bg-[#05070A]/92 border-white/[0.14] text-[#C9D1D9] hover:border-[#2F81F7]/60 hover:text-white'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
