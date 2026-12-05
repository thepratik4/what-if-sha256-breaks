'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Play,
  Square,
  RotateCcw,
  Cpu,
  GitMerge,
  Search,
  Atom,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { StatusBanner } from '@/components/shared/StatusBadge';
import {
  QuantumProcessor3D,
  type QuantumVisualMode,
} from '@/components/attack-simulator/QuantumProcessor3D';

type AttackTab = 'brute-force' | 'collision' | 'preimage' | 'quantum';

const CHARSET = 'abcdefghijklmnopqrstuvwxyz0123456789';

const COMPLEXITY_CHART_DATA = [
  { name: 'Classical Preimage (SHA-256)', exponent: 256, color: '#3FB950', label: '2^256 classical ops' },
  { name: 'Birthday Collision (SHA-256)', exponent: 128, color: '#D29922', label: '2^128 classical ops' },
  { name: 'Grover Quantum (SHA-256)', exponent: 128, color: '#2F81F7', label: '2^128 quantum queries' },
  { name: 'Shor Quantum (secp256k1 ECC)', exponent: 36, color: '#F85149', label: 'Polynomial gates (breaks ECC)' },
];

function indexToCandidate(index: number, length: number): string {
  let n = index;
  let out = '';
  const base = CHARSET.length;
  for (let i = 0; i < length; i++) {
    out = CHARSET[n % base] + out;
    n = Math.floor(n / base);
  }
  return out;
}

export function AttackLabSection() {
  const [activeTab, setActiveTab] = useState<AttackTab>('brute-force');

  // Brute-force state (strictly tiny 2-3 char demo input space)
  const [bfTarget, setBfTarget] = useState('b7');
  const [bfRunning, setBfRunning] = useState(false);
  const [bfAttempts, setBfAttempts] = useState(0);
  const [bfRate, setBfRate] = useState(0);
  const [bfCurrent, setBfCurrent] = useState('--');
  const [bfFound, setBfFound] = useState<string | null>(null);
  const bfCancelRef = useRef(false);

  // Collision animation toggle
  const [collisionConverged, setCollisionConverged] = useState(true);

  // Preimage scatter animation state
  const [preimageTrials, setPreimageTrials] = useState(0);
  const [preimageRunning, setPreimageRunning] = useState(false);
  const [preimageSample, setPreimageSample] = useState({
    candidate: 'nonce_00001',
    digest: 'a394c8e1d9b4f2014c81e0b8c1d452a9f7014c93a84f0192b1d2f990218a33e1',
  });

  // Quantum visualization mode
  const [quantumMode, setQuantumMode] = useState<QuantumVisualMode>('grover');

  const sanitizedTarget = bfTarget.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 3) || 'a1';
  const targetDigest = bytesToHex(sha256(utf8ToBytes(sanitizedTarget)));
  const searchSpace = Math.pow(CHARSET.length, sanitizedTarget.length);

  useEffect(() => {
    return () => {
      bfCancelRef.current = true;
    };
  }, []);

  useEffect(() => {
    if (!preimageRunning) return;
    const id = window.setInterval(() => {
      setPreimageTrials((prev) => {
        const next = prev + 1250;
        const candidate = `try_${next}_${(next % 997).toString(16)}`;
        const digest = bytesToHex(sha256(utf8ToBytes(candidate)));
        setPreimageSample({ candidate, digest });
        return next;
      });
    }, 120);
    return () => window.clearInterval(id);
  }, [preimageRunning]);

  const startBruteForce = () => {
    bfCancelRef.current = false;
    setBfRunning(true);
    setBfFound(null);
    setBfAttempts(0);
    setBfRate(0);

    const startTime = performance.now();
    let idx = 0;
    const len = sanitizedTarget.length;
    const batchSize = len <= 2 ? 120 : 850;

    const runBatch = () => {
      if (bfCancelRef.current) {
        setBfRunning(false);
        return;
      }

      const end = Math.min(idx + batchSize, searchSpace);
      let lastCandidate = '';
      for (; idx < end; idx++) {
        const cand = indexToCandidate(idx, len);
        lastCandidate = cand;
        const digest = bytesToHex(sha256(utf8ToBytes(cand)));
        if (digest === targetDigest) {
          const elapsedSec = Math.max((performance.now() - startTime) / 1000, 0.001);
          setBfAttempts(idx + 1);
          setBfCurrent(cand);
          setBfRate(Math.round((idx + 1) / elapsedSec));
          setBfFound(cand);
          setBfRunning(false);
          return;
        }
      }

      const elapsedSec = Math.max((performance.now() - startTime) / 1000, 0.001);
      setBfAttempts(idx);
      setBfCurrent(lastCandidate);
      setBfRate(Math.round(idx / elapsedSec));

      if (idx < searchSpace) {
        window.setTimeout(runBatch, 16);
      } else {
        setBfRunning(false);
      }
    };

    window.setTimeout(runBatch, 16);
  };

  const stopBruteForce = () => {
    bfCancelRef.current = true;
    setBfRunning(false);
  };

  const resetBruteForce = () => {
    bfCancelRef.current = true;
    setBfRunning(false);
    setBfAttempts(0);
    setBfRate(0);
    setBfCurrent('--');
    setBfFound(null);
  };

  const progressPct = Math.min(100, (bfAttempts / Math.max(searchSpace, 1)) * 100);

  return (
    <section
      id="attacks"
      className="py-20 sm:py-24 border-b border-white/[0.08] bg-lab-grid"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
        <SectionHeader
          chapter="CHAPTER 02"
          title="Attack Simulation Laboratory"
          subtitle="Examine four distinct attack models against cryptographic hash functions—from tiny-space brute force to birthday collisions, classical preimages, and quantum computing."
          epistemicNote="Theoretical Attack Models · Distinct from Practical Real-World Breaks"
        />

        {/* Module Selector Tabs */}
        <div
          role="tablist"
          aria-label="Cryptographic attack modules"
          className="flex flex-wrap gap-2 mb-6"
        >
          {[
            { id: 'brute-force' as const, label: 'A. Brute-Force', icon: Cpu },
            { id: 'collision' as const, label: 'B. Collision Attack', icon: GitMerge },
            { id: 'preimage' as const, label: 'C. Preimage Attack', icon: Search },
            { id: 'quantum' as const, label: 'D. Quantum Attack', icon: Atom },
          ].map((tab) => {
            const Icon = tab.icon;
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={selected}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'bg-[#2F81F7] border-[#2F81F7] text-[#F0F6FC]'
                    : 'bg-[#0C1017] border-white/[0.1] text-[#9BA7B4] hover:text-[#F0F6FC]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* MODULE A: BRUTE-FORCE */}
        {activeTab === 'brute-force' && (
          <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
            <StatusBanner
              state="warning"
              label="EDUCATIONAL TOY SEARCH SPACE ONLY"
              detail="This simulator only searches short 2–3 character alphanumeric strings (max 46,656 possibilities). It does NOT break SHA-256."
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 space-y-4">
                <div>
                  <label
                    htmlFor="bf-target-input"
                    className="block text-xs font-mono text-[#8B949E] mb-2"
                  >
                    SHORT DEMO TARGET STRING (1–3 ALPHANUMERIC CHARS)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="bf-target-input"
                      type="text"
                      maxLength={3}
                      value={bfTarget}
                      disabled={bfRunning}
                      onChange={(e) => {
                        setBfTarget(e.target.value);
                        resetBruteForce();
                      }}
                      className="flex-1 px-3.5 py-2 bg-[#05070A] border border-white/[0.12] rounded font-mono text-sm text-[#F0F6FC]"
                    />
                    {['b7', 'k9', 'cat'].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        disabled={bfRunning}
                        onClick={() => {
                          setBfTarget(preset);
                          resetBruteForce();
                        }}
                        className="px-3 py-2 text-xs font-mono bg-[#05070A] border border-white/[0.1] hover:border-[#2F81F7] rounded text-[#C9D1D9] cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06] font-mono text-xs">
                  <div className="text-[#7D8590] mb-1">TARGET SHA-256 DIGEST</div>
                  <div className="text-[#F85149] break-all">{targetDigest}</div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {!bfRunning ? (
                    <button
                      type="button"
                      onClick={startBruteForce}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono font-medium bg-[#F85149] hover:bg-[#ff665e] text-white rounded cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Start Brute-Force Demo</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={stopBruteForce}
                      className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono font-medium bg-[#D29922] text-[#05070A] rounded cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5" />
                      <span>Stop</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={resetBruteForce}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono text-[#C9D1D9] border border-white/[0.12] rounded hover:bg-white/[0.05] cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
                  <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06]">
                    <div className="text-[11px] text-[#7D8590]">ATTEMPTS</div>
                    <div
                      data-testid="bf-attempts"
                      className="mt-1 text-lg font-semibold text-[#F0F6FC] tabular-nums"
                    >
                      {bfAttempts.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06]">
                    <div className="text-[11px] text-[#7D8590]">SPEED</div>
                    <div className="mt-1 text-lg font-semibold text-[#2F81F7] tabular-nums">
                      {bfRate.toLocaleString()} <span className="text-[11px] font-normal">/s</span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06]">
                    <div className="text-[11px] text-[#7D8590]">DEMO SPACE</div>
                    <div className="mt-1 text-lg font-semibold text-[#D29922] tabular-nums">
                      {searchSpace.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06]">
                    <div className="text-[11px] text-[#7D8590]">TESTING</div>
                    <div className="mt-1 text-lg font-semibold text-[#F0F6FC] tabular-nums">
                      {bfCurrent}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono text-[#8B949E]">
                    <span>DEMO SPACE PROGRESS</span>
                    <span className="tabular-nums">{progressPct.toFixed(1)}%</span>
                  </div>
                  <div className="h-2.5 w-full rounded bg-[#05070A] border border-white/[0.08] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-150 ${
                        bfFound ? 'bg-[#3FB950]' : 'bg-[#F85149]'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {bfFound ? (
                  <div
                    data-testid="bf-found-banner"
                    className="p-4 rounded bg-[#3FB950]/10 border border-[#3FB950]/35 font-mono text-xs text-[#3FB950]"
                  >
                    MATCH FOUND IN TOY SPACE: &quot;{bfFound}&quot; matched after{' '}
                    {bfAttempts.toLocaleString()} hashes. Scaling from a {sanitizedTarget.length}-character alphanumeric string ({searchSpace.toLocaleString()} states) to a full 256-bit key multiplies work by ~10^72.
                  </div>
                ) : (
                  <p className="text-xs text-[#9BA7B4] leading-relaxed">
                    Estimated full 256-bit complexity: <span className="font-mono text-[#E6EDF3]">2^256 ≈ 1.15 × 10^77</span> candidates. Even checking 1 trillion hashes per second across 1 billion machines would require over <span className="font-mono text-[#E6EDF3]">10^48</span> years.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* MODULE B: COLLISION ATTACK */}
        {activeTab === 'collision' && (
          <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-[#F0F6FC]">
                  Theoretical Collision Convergence (M1 ≠ M2, H(M1) = H(M2))
                </h3>
                <p className="text-sm text-[#9BA7B4] mt-1">
                  Because SHA-256 maps an infinite input domain into 2^256 finite outputs, collisions mathematically exist—but finding one generically requires ~2^128 operations (the birthday bound).
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCollisionConverged((v) => !v)}
                className="px-4 py-2 text-xs font-mono bg-[#05070A] border border-white/[0.14] hover:border-[#2F81F7] rounded text-[#F0F6FC] cursor-pointer"
              >
                {collisionConverged ? 'Show Unbroken Divergence' : 'Simulate Hypothetical Collision'}
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center bg-[#05070A] border border-white/[0.08] rounded-md p-6">
              <div className="lg:col-span-4 space-y-4 font-mono text-xs">
                <div className="p-4 rounded bg-[#0C1017] border border-[#2F81F7]/40">
                  <div className="text-[#2F81F7] mb-1">INPUT STREAM A (LEGITIMATE)</div>
                  <div className="text-[#F0F6FC]">Contract: Pay Alice 1.00 BTC</div>
                </div>
                <div className="p-4 rounded bg-[#0C1017] border border-[#F85149]/40">
                  <div className="text-[#F85149] mb-1">INPUT STREAM B (FORGED)</div>
                  <div className="text-[#F0F6FC]">Contract: Pay Mallory 100.00 BTC</div>
                </div>
              </div>

              <div className="lg:col-span-4 flex flex-col items-center justify-center py-4">
                <svg viewBox="0 0 260 140" className="w-full max-w-[260px] h-36" aria-hidden="true">
                  <motion.path
                    d={collisionConverged ? 'M 10 30 C 120 30, 140 70, 245 70' : 'M 10 30 C 120 30, 140 30, 245 30'}
                    fill="none"
                    stroke="#2F81F7"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                    animate={{ strokeDashoffset: [0, -20] }}
                    transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                  />
                  <motion.path
                    d={collisionConverged ? 'M 10 110 C 120 110, 140 70, 245 70' : 'M 10 110 C 120 110, 140 110, 245 110'}
                    fill="none"
                    stroke="#F85149"
                    strokeWidth="2.5"
                    strokeDasharray="6 4"
                    animate={{ strokeDashoffset: [0, -20] }}
                    transition={{ repeat: Infinity, duration: 1.2, ease: 'linear' }}
                  />
                  <circle cx="245" cy={collisionConverged ? 70 : 30} r="5" fill={collisionConverged ? '#F85149' : '#3FB950'} />
                  {!collisionConverged && <circle cx="245" cy="110" r="5" fill="#2F81F7" />}
                </svg>
                <span className={`font-mono text-[11px] ${collisionConverged ? 'text-[#F85149]' : 'text-[#3FB950]'}`}>
                  {collisionConverged
                    ? 'HYPOTHETICAL COLLISION: SAME DIGEST'
                    : 'UNBROKEN SHA-256: DISJOINT DIGESTS'}
                </span>
              </div>

              <div className="lg:col-span-4 space-y-3 font-mono text-xs">
                {collisionConverged ? (
                  <div className="p-4 rounded bg-[#F85149]/10 border border-[#F85149]/40">
                    <div className="text-[#F85149] mb-1">SHARED COLLIDING DIGEST (HYPOTHETICAL)</div>
                    <div className="text-[#F0F6FC] break-all">
                      8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="p-3 rounded bg-[#0C1017] border border-[#3FB950]/30">
                      <div className="text-[#3FB950] text-[10px]">DIGEST A</div>
                      <div className="text-[#C9D1D9] break-all">4d9e8a1b7c23...91f0a2</div>
                    </div>
                    <div className="p-3 rounded bg-[#0C1017] border border-[#2F81F7]/30">
                      <div className="text-[#2F81F7] text-[10px]">DIGEST B</div>
                      <div className="text-[#C9D1D9] break-all">c7120f5e9a88...34b8e1</div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-[#9BA7B4]">
              <div className="p-4 rounded bg-[#05070A] border border-white/[0.06]">
                <div className="font-mono text-xs text-[#D29922] mb-1">BIRTHDAY BOUND: ~2^128</div>
                Generic collision search takes the square root of the output space: √(2^256) = 2^128 ≈ 3.4 × 10^38 hashes.
              </div>
              <div className="p-4 rounded bg-[#05070A] border border-white/[0.06]">
                <div className="font-mono text-xs text-[#F0F6FC] mb-1">HISTORICAL PRECEDENT</div>
                MD5 (2004) and SHA-1 (SHAttered, 2017) fell to structural cryptanalytic shortcuts far below their birthday bounds—never to brute force.
              </div>
              <div className="p-4 rounded bg-[#05070A] border border-white/[0.06]">
                <div className="font-mono text-xs text-[#3FB950] mb-1">REAL-WORLD STATUS</div>
                No practical collision attack against full 64-round SHA-256 is publicly known.
              </div>
            </div>
          </div>
        )}

        {/* MODULE C: PREIMAGE ATTACK */}
        {activeTab === 'preimage' && (
          <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-[#F0F6FC]">
                  Preimage Search: Inverting a Known 256-Bit Digest
                </h3>
                <p className="text-sm text-[#9BA7B4] mt-1">
                  Given a fixed digest H, an attacker has no mathematical shortcut to reverse the 64 non-linear compression rounds and must probe inputs across a 2^256 space.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreimageRunning((r) => !r)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-mono bg-[#2F81F7] hover:bg-[#388BFD] text-white rounded cursor-pointer"
              >
                {preimageRunning ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{preimageRunning ? 'Pause Probing' : 'Simulate Classical Probing'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 font-mono text-xs">
              <div className="p-4 rounded bg-[#05070A] border border-[#3FB950]/35 space-y-2">
                <div className="text-[#3FB950]">FIXED TARGET DIGEST H</div>
                <div className="text-[#F0F6FC] break-all">
                  000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f
                </div>
                <div className="text-[#7D8590]">
                  (Bitcoin Genesis Block Hash — finding an alternative preimage requires ~2^256 work)
                </div>
              </div>
              <div className="p-4 rounded bg-[#05070A] border border-white/[0.08] space-y-2">
                <div className="flex justify-between text-[#8B949E]">
                  <span>LATEST CANDIDATE: {preimageSample.candidate}</span>
                  <span className="tabular-nums text-[#D29922]">
                    {preimageTrials.toLocaleString()} probes
                  </span>
                </div>
                <div className="text-[#F85149] break-all">{preimageSample.digest}</div>
                <div className="text-[#7D8590]">
                  Probability of match per probe: 1 / 2^256 (effectively zero).
                </div>
              </div>
            </div>
          </div>
        )}

        {/* MODULE D: QUANTUM ATTACK (3D THREE.JS + RECHARTS) */}
        {activeTab === 'quantum' && (
          <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-[#F0F6FC]">
                  Quantum Cryptanalysis: Grover’s Search vs. Shor’s Algorithm
                </h3>
                <p className="text-sm text-[#9BA7B4] mt-1">
                  Toggle the 3D superconducting dilution processor to contrast Grover’s quadratic speedup on SHA-256 against Shor’s exponential threat to elliptic-curve signatures.
                </p>
              </div>
              <div className="flex gap-1 p-1 bg-[#05070A] border border-white/[0.08] rounded-md">
                <button
                  type="button"
                  onClick={() => setQuantumMode('grover')}
                  className={`px-3 py-1.5 text-xs font-mono rounded cursor-pointer transition-colors ${
                    quantumMode === 'grover'
                      ? 'bg-[#2F81F7] text-white'
                      : 'text-[#8B949E] hover:text-white'
                  }`}
                >
                  Grover vs. SHA-256
                </button>
                <button
                  type="button"
                  onClick={() => setQuantumMode('shor')}
                  className={`px-3 py-1.5 text-xs font-mono rounded cursor-pointer transition-colors ${
                    quantumMode === 'shor'
                      ? 'bg-[#F85149] text-white'
                      : 'text-[#8B949E] hover:text-white'
                  }`}
                >
                  Shor vs. secp256k1 ECC
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-6 space-y-3">
                <QuantumProcessor3D mode={quantumMode} />
                <div className="flex items-center justify-between text-xs font-mono text-[#7D8590] px-1">
                  <span>
                    MODE:{' '}
                    <span className={quantumMode === 'grover' ? 'text-[#2F81F7]' : 'text-[#F85149]'}>
                      {quantumMode === 'grover'
                        ? 'GROVER AMPLITUDE AMPLIFICATION (QUADRATIC)'
                        : 'SHOR QUANTUM FOURIER TRANSFORM (EXPONENTIAL)'}
                    </span>
                  </span>
                  <span>3D DILUTION CRYOSTAT</span>
                </div>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div className="p-4 rounded bg-[#05070A] border border-white/[0.08] space-y-2.5">
                  <div className="font-mono text-xs text-[#2F81F7]">
                    COMPLEXITY EXPONENT COMPARISON (LOG2 OPERATIONS)
                  </div>
                  <div className="h-[200px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={COMPLEXITY_CHART_DATA}
                        layout="vertical"
                        margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                      >
                        <XAxis
                          type="number"
                          domain={[0, 260]}
                          tick={{ fill: '#8B949E', fontSize: 11, fontFamily: 'monospace' }}
                          stroke="#30363D"
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={165}
                          tick={{ fill: '#C9D1D9', fontSize: 11 }}
                          stroke="#30363D"
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0C1017',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '6px',
                            fontSize: '12px',
                            color: '#F0F6FC',
                          }}
                          formatter={(value) => [`2^${value} ops`, 'Complexity Bound']}
                        />
                        <Bar dataKey="exponent" radius={[0, 4, 4, 0]}>
                          {COMPLEXITY_CHART_DATA.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="space-y-3 text-sm text-[#9BA7B4] leading-relaxed">
                  <p>
                    <strong className="text-[#F0F6FC]">Grover’s Algorithm (SHA-256):</strong>{' '}
                    Provides a theoretical quadratic speedup from <span className="font-mono text-[#E6EDF3]">2^256</span> classical steps to roughly <span className="font-mono text-[#2F81F7]">2^128</span> sequential quantum oracle queries. Because Grover iterations cannot be parallelized cleanly without losing speedup, <span className="font-mono text-[#E6EDF3]">2^128</span> sequential quantum operations remains completely infeasible for existing or near-term quantum computers.
                  </p>
                  <p>
                    <strong className="text-[#F0F6FC]">Shor’s Algorithm (Elliptic Curves):</strong>{' '}
                    Solves discrete logarithms on secp256k1 in polynomial time once a large, fault-tolerant quantum computer exists. That is why post-quantum cryptography focuses primarily on replacing public-key signatures (ECDSA/Schnorr/RSA) rather than panicking over SHA-256.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
