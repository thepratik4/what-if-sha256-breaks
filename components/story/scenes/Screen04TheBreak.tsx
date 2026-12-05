'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { GitMerge, Search, Atom, ShieldAlert } from 'lucide-react';

interface Screen04Props {
  skipAnimation: boolean;
  animKey: number;
}

type AttackMode = 'collision' | 'preimage' | 'quantum';

const ATTACK_MODES: readonly {
  id: AttackMode;
  label: string;
  bound: string;
  summary: string;
  icon: typeof GitMerge;
}[] = [
  {
    id: 'collision',
    label: 'Collision',
    bound: 'Classical Birthday Bound: ~2^128',
    summary: 'Two different inputs converge onto one identical digest—breaking commitments and certificates.',
    icon: GitMerge,
  },
  {
    id: 'preimage',
    label: 'Preimage',
    bound: 'Classical Exhaustive Bound: ~2^256',
    summary: 'An attacker reverses a known digest to forge a matching input—collapsing Proof-of-Work.',
    icon: Search,
  },
  {
    id: 'quantum',
    label: 'Quantum',
    bound: 'Grover Speedup: 2^256 → ~2^128 queries',
    summary: 'Quantum amplitude amplification halves the exponent, yet 2^128 remains beyond real quantum machines.',
    icon: Atom,
  },
];

export function Screen04TheBreak({ skipAnimation, animKey }: Screen04Props) {
  const [mode, setMode] = useState<AttackMode>('collision');
  const current = ATTACK_MODES.find((m) => m.id === mode) ?? ATTACK_MODES[0];

  return (
    <div
      key={animKey}
      className="w-full h-full flex flex-col justify-between max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8"
    >
      {/* Headline + Hypothetical Disclaimer */}
      <motion.div
        initial={skipAnimation ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="text-center space-y-2"
      >
        <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-wider text-[#F85149]">
          <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>HYPOTHETICAL CRYPTOGRAPHIC FAILURE · SHA-256 IS NOT BROKEN TODAY</span>
        </div>
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F0F6FC]">
          What if the impossible becomes possible?
        </h1>
      </motion.div>

      {/* Main Visual Stage (~65% height) */}
      <div className="my-auto space-y-5">
        {/* Attack Selector */}
        <div
          role="tablist"
          aria-label="Hypothetical attack demonstrations"
          className="flex flex-wrap justify-center gap-2"
        >
          {ATTACK_MODES.map((item) => {
            const Icon = item.icon;
            const active = item.id === mode;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setMode(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-md border font-mono text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#F85149] border-[#F85149] text-white'
                    : 'bg-[#0B1018] border-white/[0.12] text-[#C9D1D9] hover:border-white/[0.28]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Dynamic SVG Visual Stage */}
        <div
          data-testid="scene04-attack-stage"
          data-mode={mode}
          className="rounded-xl bg-[#0B1018] border border-[#F85149]/35 p-5 sm:p-7 flex flex-col items-center justify-center min-h-[260px] sm:min-h-[300px]"
        >
          {mode === 'collision' && (
            <svg viewBox="0 0 760 220" className="w-full max-w-[760px] h-auto" role="img" aria-label="Collision attack animation showing two inputs converging into one digest">
              {/* Input 1 */}
              <rect x="16" y="28" width="185" height="54" rx="6" fill="#05070A" stroke="#2F81F7" strokeOpacity="0.6" />
              <text x="108" y="51" textAnchor="middle" fill="#2F81F7" fontSize="11" fontFamily="monospace">INPUT A (HONEST)</text>
              <text x="108" y="70" textAnchor="middle" fill="#F0F6FC" fontSize="12" fontFamily="monospace">Pay Alice 1 BTC</text>

              {/* Input 2 */}
              <rect x="16" y="138" width="185" height="54" rx="6" fill="#05070A" stroke="#F85149" strokeOpacity="0.8" />
              <text x="108" y="161" textAnchor="middle" fill="#F85149" fontSize="11" fontFamily="monospace">INPUT B (FORGED)</text>
              <text x="108" y="180" textAnchor="middle" fill="#F0F6FC" fontSize="12" fontFamily="monospace">Pay Mallory 99 BTC</text>

              {/* Converging Paths */}
              <motion.path
                d="M 201 55 C 295 55, 315 110, 380 110"
                fill="none"
                stroke="#2F81F7"
                strokeWidth="3"
                strokeDasharray="8 6"
                animate={skipAnimation ? undefined : { strokeDashoffset: [0, -28] }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              />
              <motion.path
                d="M 201 165 C 295 165, 315 110, 380 110"
                fill="none"
                stroke="#F85149"
                strokeWidth="3"
                strokeDasharray="8 6"
                animate={skipAnimation ? undefined : { strokeDashoffset: [0, -28] }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              />

              {/* Glitching Engine Node */}
              <motion.g
                animate={skipAnimation ? undefined : { x: [0, -2, 2, -1, 0] }}
                transition={{ repeat: Infinity, duration: 1.6, repeatDelay: 0.8 }}
              >
                <polygon points="415,66 456,88 456,132 415,154 374,132 374,88" fill="#160B0E" stroke="#F85149" strokeWidth="2.5" />
                <text x="415" y="106" textAnchor="middle" fill="#F85149" fontSize="11" fontFamily="monospace" fontWeight="700">BROKEN</text>
                <text x="415" y="122" textAnchor="middle" fill="#D29922" fontSize="10" fontFamily="monospace">SHA-256</text>
              </motion.g>

              {/* Single Converged Output */}
              <motion.line
                x1="456" y1="110" x2="532" y2="110"
                stroke="#F85149" strokeWidth="3" strokeDasharray="6 5"
                animate={skipAnimation ? undefined : { strokeDashoffset: [0, -22] }}
                transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}
              />
              <rect x="532" y="76" width="212" height="68" rx="6" fill="#1C0C10" stroke="#F85149" strokeWidth="2" />
              <text x="638" y="101" textAnchor="middle" fill="#F85149" fontSize="11" fontFamily="monospace" fontWeight="700">IDENTICAL DIGEST</text>
              <text x="638" y="123" textAnchor="middle" fill="#F0F6FC" fontSize="12" fontFamily="monospace">8f434346...2dc327aa</text>
            </svg>
          )}

          {mode === 'preimage' && (
            <svg viewBox="0 0 760 220" className="w-full max-w-[760px] h-auto" role="img" aria-label="Preimage attack animation attempting to invert a fixed SHA-256 digest">
              {/* Target Digest on Left */}
              <rect x="20" y="76" width="210" height="68" rx="6" fill="#05070A" stroke="#3FB950" strokeWidth="2" />
              <text x="125" y="100" textAnchor="middle" fill="#3FB950" fontSize="11" fontFamily="monospace">KNOWN TARGET DIGEST</text>
              <text x="125" y="122" textAnchor="middle" fill="#F0F6FC" fontSize="12" fontFamily="monospace">000000000019d668...</text>

              {/* Reversing Attack Arrows */}
              {[50, 110, 170].map((y, idx) => (
                <motion.path
                  key={y}
                  d={`M 510 ${y} C 430 ${y}, 330 110, 236 110`}
                  fill="none"
                  stroke={idx === 1 ? '#F85149' : '#D29922'}
                  strokeWidth={idx === 1 ? '3' : '1.8'}
                  strokeDasharray="7 6"
                  animate={skipAnimation ? undefined : { strokeDashoffset: [0, 26] }}
                  transition={{ repeat: Infinity, duration: 0.9 + idx * 0.2, ease: 'linear' }}
                />
              ))}

              {/* Fractured One-Way Barrier */}
              <line x1="378" y1="30" x2="378" y2="190" stroke="#F85149" strokeWidth="2.5" strokeDasharray="10 8" />
              <text x="378" y="22" textAnchor="middle" fill="#F85149" fontSize="10" fontFamily="monospace">ONE-WAY BARRIER (HYPOTHETICALLY CRACKED)</text>

              {/* Forged Matching Input */}
              <rect x="514" y="72" width="226" height="76" rx="6" fill="#1C0C10" stroke="#F85149" strokeWidth="2" />
              <text x="627" y="98" textAnchor="middle" fill="#F85149" fontSize="11" fontFamily="monospace" fontWeight="700">FORGED PREIMAGE</text>
              <text x="627" y="118" textAnchor="middle" fill="#F0F6FC" fontSize="12" fontFamily="monospace">Instant Valid PoW Block</text>
              <text x="627" y="136" textAnchor="middle" fill="#9BA7B4" fontSize="10" fontFamily="monospace">Zero mining work required</text>
            </svg>
          )}

          {mode === 'quantum' && (
            <svg viewBox="0 0 760 220" className="w-full max-w-[760px] h-auto" role="img" aria-label="Quantum Grover amplitude amplification wave simulation">
              {/* Classical vs Quantum wave */}
              <motion.path
                d="M 40 140 Q 130 90 220 140 T 400 140 T 580 140 T 720 140"
                fill="none"
                stroke="#2F81F7"
                strokeWidth="2.5"
                animate={skipAnimation ? undefined : { opacity: [0.45, 1, 0.45] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
              />
              {/* Amplified Grover target spike */}
              <motion.path
                d="M 320 140 L 380 34 L 440 140"
                fill="rgba(47,129,247,0.18)"
                stroke="#58A6FF"
                strokeWidth="3"
                animate={skipAnimation ? undefined : { scaleY: [0.65, 1.05, 0.65] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                style={{ transformOrigin: '380px 140px' }}
              />
              <circle cx="380" cy="38" r="6" fill="#58A6FF" />
              <text x="380" y="22" textAnchor="middle" fill="#58A6FF" fontSize="11" fontFamily="monospace" fontWeight="700">
                GROVER AMPLITUDE SPIKE: O(√N) → 2^128 QUANTUM QUERIES
              </text>
              <text x="380" y="178" textAnchor="middle" fill="#C9D1D9" fontSize="12" fontFamily="monospace">
                SHA-256: Quadratic speedup (still infeasible) · secp256k1 ECC: Shor breaks exponentially
              </text>
              <text x="380" y="200" textAnchor="middle" fill="#7D8590" fontSize="10" fontFamily="monospace">
                Theoretical quantum model — no existing quantum processor can execute 2^128 Grover steps
              </text>
            </svg>
          )}
        </div>

        {/* Crisp One-Line Explanation */}
        <div className="text-center space-y-1">
          <div className="font-mono text-xs text-[#D29922]">{current.bound}</div>
          <p className="text-sm sm:text-base text-[#C9D1D9] max-w-2xl mx-auto">
            {current.summary}
          </p>
        </div>
      </div>

      <div className="text-center font-mono text-[11px] text-[#7D8590]">
        Select Collision, Preimage, or Quantum above · Click INFO for deeper cryptanalytic bounds
      </div>
    </div>
  );
}
