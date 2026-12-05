'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Copy,
  Check,
  ArrowRight,
} from 'lucide-react';
import {
  computeSha256WebCrypto,
  compareDigests,
  traceSha256Pipeline,
} from '@/lib/crypto/sha256';
import { SectionHeader } from '@/components/shared/SectionHeader';
import type { DigestComparison } from '@/types/simulation';

const HASH_PROPERTIES = [
  {
    id: 'definition',
    title: 'Cryptographic Hash Function',
    metric: 'Arbitrary input -> Fixed 256-bit output',
    detail:
      'Maps a message of virtually any length (up to 2^64 - 1 bits in SHA-256) into a deterministic 256-bit (64 hex character) fingerprint via 64 rounds of bitwise mixing and modular addition.',
  },
  {
    id: 'why-256',
    title: 'Why 256 Bits?',
    metric: '2^256 ≈ 1.15 × 10^77 possible outputs',
    detail:
      'A 256-bit output space provides a ~2^128 birthday collision bound and ~2^128 Grover quantum preimage bound—large enough to remain infeasible for both classical supercomputers and foreseeable quantum machines.',
  },
  {
    id: 'preimage',
    title: 'Preimage Resistance (One-Wayness)',
    metric: 'Classical bound: ~2^256 ops',
    detail:
      'Given only a digest H, it must be computationally infeasible to find any input M such that SHA-256(M) = H. Bitcoin Proof-of-Work relies on partial preimage hardness.',
  },
  {
    id: 'second-preimage',
    title: 'Second-Preimage Resistance',
    metric: 'Classical bound: ~2^256 ops',
    detail:
      'Given an existing input M1, it must be infeasible to find a different input M2 ≠ M1 with SHA-256(M2) = SHA-256(M1). Protects archived blocks and signed documents from silent replacement.',
  },
  {
    id: 'collision',
    title: 'Collision Resistance',
    metric: 'Birthday bound: ~2^128 ops',
    detail:
      'It must be infeasible to find ANY two distinct inputs M1 ≠ M2 producing the same digest. Crucial for Merkle trees, TLS certificates, Git commits, and digital signature commitments.',
  },
  {
    id: 'deterministic',
    title: 'Deterministic & Avalanche Effect',
    metric: 'Target flip rate: ~50% of bits',
    detail:
      'The exact same input always produces the exact same digest, yet flipping a single input bit cascades through 64 compression rounds so roughly half of the 256 output bits invert unpredictably.',
  },
];

const PIPELINE_STAGES = [
  { id: 'padding', label: '1. Message Padding' },
  { id: 'schedule', label: '2. Message Schedule (W0–W63)' },
  { id: 'compression', label: '3. 64 Compression Rounds' },
  { id: 'final', label: '4. Final Digest' },
] as const;

type PipelineStageId = (typeof PIPELINE_STAGES)[number]['id'];

export function Sha256LabSection() {
  const [inputA, setInputA] = useState('hello');
  const [inputB, setInputB] = useState('Hello');
  const [hashA, setHashA] = useState(
    '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
  );
  const [hashB, setHashB] = useState(
    '185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969',
  );
  const [copiedKey, setCopiedKey] = useState<'A' | 'B' | null>(null);
  const [showBinary, setShowBinary] = useState(true);
  const [activeStage, setActiveStage] = useState<PipelineStageId>('compression');
  const [activeRound, setActiveRound] = useState(0);
  const [isPlayingRounds, setIsPlayingRounds] = useState(false);

  useEffect(() => {
    let cancelled = false;
    computeSha256WebCrypto(inputA).then((digest) => {
      if (!cancelled) setHashA(digest);
    });
    return () => {
      cancelled = true;
    };
  }, [inputA]);

  useEffect(() => {
    let cancelled = false;
    computeSha256WebCrypto(inputB).then((digest) => {
      if (!cancelled) setHashB(digest);
    });
    return () => {
      cancelled = true;
    };
  }, [inputB]);

  useEffect(() => {
    if (!isPlayingRounds) return;
    const id = window.setInterval(() => {
      setActiveRound((prev) => {
        if (prev >= 63) {
          setIsPlayingRounds(false);
          return 63;
        }
        return prev + 1;
      });
    }, 180);
    return () => window.clearInterval(id);
  }, [isPlayingRounds]);

  const comparison: DigestComparison = useMemo(
    () => compareDigests(hashA, hashB),
    [hashA, hashB],
  );

  const trace = useMemo(() => traceSha256Pipeline(inputA), [inputA]);
  const roundData = trace.rounds[activeRound] ?? trace.rounds[0];

  const handleCopy = async (which: 'A' | 'B', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(which);
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <section
      id="sha256-lab"
      className="py-20 sm:py-24 border-b border-white/[0.08]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
        <SectionHeader
          chapter="CHAPTER 01"
          title="SHA-256 Cryptographic Laboratory"
          subtitle="Compute genuine SHA-256 digests directly in your browser using the Web Crypto API, measure the bit-level avalanche effect, and step through the actual FIPS 180-4 compression rounds."
          epistemicNote="Established Cryptographic Fact · Live Web Crypto API"
        />

        {/* Quick Comparison Presets */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          <span className="text-xs font-mono text-[#7D8590] mr-1">
            Compare Presets:
          </span>
          {[
            { label: 'hello vs Hello', a: 'hello', b: 'Hello' },
            { label: '1-bit punctuation', a: 'Transfer 1.00 BTC', b: 'Transfer 1.00 BTC.' },
            { label: 'Identical inputs', a: 'satoshi', b: 'satoshi' },
            { label: 'Empty vs space', a: '', b: ' ' },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setInputA(preset.a);
                setInputB(preset.b);
              }}
              className="px-3 py-1.5 text-xs font-mono text-[#C9D1D9] bg-[#0C1017] hover:bg-[#161D29] border border-white/[0.1] rounded transition-colors cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {/* Dual Live Hash & Avalanche Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Input A Card */}
          <div className="lg:col-span-6 bg-[#0C1017] border border-white/[0.08] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sha256-input-a"
                className="text-xs font-mono font-semibold text-[#F0F6FC]"
              >
                INPUT A (PRIMARY PIPELINE MESSAGE)
              </label>
              <span className="text-xs font-mono text-[#7D8590] tabular-nums">
                {new TextEncoder().encode(inputA).length} bytes · {new TextEncoder().encode(inputA).length * 8} bits
              </span>
            </div>

            <input
              id="sha256-input-a"
              type="text"
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              placeholder="Enter any text to hash..."
              className="w-full px-3.5 py-2.5 bg-[#05070A] border border-white/[0.12] focus:border-[#2F81F7] rounded-md font-mono text-sm text-[#F0F6FC] focus:outline-none"
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#7D8590]">
                <span>SHA-256 HEX DIGEST (64 CHARS / 256 BITS)</span>
                <button
                  type="button"
                  onClick={() => handleCopy('A', hashA)}
                  className="inline-flex items-center gap-1 text-[#8B949E] hover:text-[#F0F6FC] cursor-pointer"
                  aria-label="Copy Input A SHA-256 digest"
                >
                  {copiedKey === 'A' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#3FB950]" />
                      <span className="text-[#3FB950]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <motion.div
                key={hashA}
                initial={{ opacity: 0.55 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                data-testid="sha256-digest-a"
                className="p-3.5 bg-[#05070A] border border-white/[0.08] rounded font-mono text-xs sm:text-sm break-all leading-relaxed tracking-wider text-[#3FB950]"
              >
                {hashA}
              </motion.div>
            </div>
          </div>

          {/* Input B Card */}
          <div className="lg:col-span-6 bg-[#0C1017] border border-white/[0.08] rounded-lg p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="sha256-input-b"
                className="text-xs font-mono font-semibold text-[#F0F6FC]"
              >
                INPUT B (AVALANCHE COMPARISON MESSAGE)
              </label>
              <span className="text-xs font-mono text-[#7D8590] tabular-nums">
                {new TextEncoder().encode(inputB).length} bytes · {new TextEncoder().encode(inputB).length * 8} bits
              </span>
            </div>

            <input
              id="sha256-input-b"
              type="text"
              value={inputB}
              onChange={(e) => setInputB(e.target.value)}
              placeholder="Modify one character to observe avalanche..."
              className="w-full px-3.5 py-2.5 bg-[#05070A] border border-white/[0.12] focus:border-[#2F81F7] rounded-md font-mono text-sm text-[#F0F6FC] focus:outline-none"
            />

            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#7D8590]">
                <span>SHA-256 HEX DIGEST (DIFF CHARS HIGHLIGHTED)</span>
                <button
                  type="button"
                  onClick={() => handleCopy('B', hashB)}
                  className="inline-flex items-center gap-1 text-[#8B949E] hover:text-[#F0F6FC] cursor-pointer"
                  aria-label="Copy Input B SHA-256 digest"
                >
                  {copiedKey === 'B' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#3FB950]" />
                      <span className="text-[#3FB950]">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <motion.div
                key={hashB}
                initial={{ opacity: 0.55 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                data-testid="sha256-digest-b"
                className="p-3.5 bg-[#05070A] border border-white/[0.08] rounded font-mono text-xs sm:text-sm break-all leading-relaxed tracking-wider"
              >
                {comparison.hexB.split('').map((char, idx) => (
                  <span
                    key={idx}
                    className={
                      comparison.hexDiffMask[idx]
                        ? 'text-[#F85149]'
                        : 'text-[#3FB950]'
                    }
                  >
                    {char}
                  </span>
                ))}
              </motion.div>
            </div>
          </div>
        </div>

        {/* Avalanche Bit-Diff Telemetry & Binary Matrix */}
        <div className="mt-6 bg-[#0C1017] border border-white/[0.08] rounded-lg p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
            <div>
              <h3 className="text-base font-semibold text-[#F0F6FC]">
                Avalanche Effect & 256-Bit Binary Matrix
              </h3>
              <p className="text-xs text-[#9BA7B4] mt-0.5">
                Comparing Input A and Input B across all 256 output bits. Ideal cryptographic diffusion flips ~50% of output bits for any input change.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-6 font-mono">
              <div>
                <div className="text-[11px] text-[#7D8590]">BITS FLIPPED</div>
                <div
                  data-testid="avalanche-bits"
                  className="text-xl font-semibold text-[#F0F6FC] tabular-nums"
                >
                  {comparison.differingBits}{' '}
                  <span className="text-xs text-[#7D8590]">/ 256</span>
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#7D8590]">AVALANCHE DELTA</div>
                <div
                  data-testid="avalanche-percent"
                  className={`text-xl font-semibold tabular-nums ${
                    comparison.differingBits === 0
                      ? 'text-[#3FB950]'
                      : 'text-[#2F81F7]'
                  }`}
                >
                  {comparison.avalanchePercent.toFixed(2)}%
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBinary((v) => !v)}
                className="px-3 py-1.5 text-xs text-[#C9D1D9] border border-white/[0.12] rounded hover:bg-white/[0.05] cursor-pointer"
              >
                {showBinary ? 'Hide 256-Bit Grid' : 'Show 256-Bit Grid'}
              </button>
            </div>
          </div>

          {showBinary && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 font-mono text-[11px]">
                <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06] space-y-1.5">
                  <div className="text-[#7D8590]">BINARY A (256 BITS)</div>
                  <div className="break-all leading-relaxed text-[#9BA7B4]">
                    {comparison.binaryA}
                  </div>
                </div>
                <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06] space-y-1.5">
                  <div className="text-[#7D8590]">BINARY B (CHANGED BITS IN RED)</div>
                  <div className="break-all leading-relaxed">
                    {comparison.binaryB.split('').map((bit, idx) => (
                      <span
                        key={idx}
                        className={
                          comparison.bitDiffMask[idx]
                            ? 'text-[#F85149]'
                            : 'text-[#6E7681]'
                        }
                      >
                        {bit}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Visual 32x8 Bit Diff Matrix */}
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-[#7D8590] mb-2">
                  <span>BITWISE DIFFERENCE HEATMAP (32 × 8 = 256 BITS)</span>
                  <div className="flex items-center gap-4">
                    <span className="text-[#F85149]">■ Bit Flipped</span>
                    <span className="text-[#6E7681]">■ Bit Unchanged</span>
                  </div>
                </div>
                <div
                  className="grid gap-1"
                  style={{ gridTemplateColumns: 'repeat(32, minmax(0, 1fr))' }}
                  aria-label="256-bit avalanche difference matrix"
                >
                  {comparison.bitDiffMask.map((diff, i) => (
                    <div
                      key={i}
                      title={`Bit ${i}: ${comparison.binaryA[i]} → ${comparison.binaryB[i]}`}
                      className={`h-3 rounded-[2px] transition-colors ${
                        diff ? 'bg-[#F85149]/85' : 'bg-white/[0.08]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Interactive FIPS 180-4 SHA-256 Processing Pipeline */}
        <div className="mt-8 bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
            <div>
              <h3 className="text-lg font-semibold text-[#F0F6FC]">
                Interactive FIPS 180-4 Processing Pipeline
              </h3>
              <p className="text-sm text-[#9BA7B4] mt-1">
                Inspecting live transformation of Input A (<span className="font-mono text-[#E6EDF3]">&quot;{inputA || '(empty)'}&quot;</span>) through padding, message scheduling, 64 rounds, and final digest addition.
              </p>
            </div>

            <div className="flex flex-wrap gap-1 p-1 bg-[#05070A] border border-white/[0.08] rounded-md">
              {PIPELINE_STAGES.map((stage) => (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveStage(stage.id)}
                  className={`px-3 py-1.5 text-xs font-mono rounded transition-colors cursor-pointer whitespace-nowrap ${
                    activeStage === stage.id
                      ? 'bg-[#2F81F7] text-[#F0F6FC]'
                      : 'text-[#8B949E] hover:text-[#E6EDF3]'
                  }`}
                >
                  {stage.label}
                </button>
              ))}
            </div>
          </div>

          {activeStage === 'padding' && (
            <div className="space-y-4">
              <p className="text-sm text-[#9BA7B4] leading-relaxed">
                SHA-256 processes fixed 512-bit (64-byte) blocks. It encodes the message in UTF-8, appends a single <span className="font-mono text-[#E6EDF3]">1</span> bit (<span className="font-mono text-[#E6EDF3]">0x80</span>), pads with zero bits until the length is congruent to 448 mod 512, and appends the original bit length as a 64-bit big-endian integer.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
                <div className="p-4 rounded bg-[#05070A] border border-white/[0.06]">
                  <div className="text-[#7D8590]">ORIGINAL MESSAGE LENGTH</div>
                  <div className="mt-1 text-lg text-[#F0F6FC] tabular-nums">
                    {trace.originalBitLength} bits
                  </div>
                </div>
                <div className="p-4 rounded bg-[#05070A] border border-white/[0.06]">
                  <div className="text-[#7D8590]">PADDED LENGTH</div>
                  <div className="mt-1 text-lg text-[#2F81F7] tabular-nums">
                    {trace.paddedBitLength} bits ({trace.blockCount} block{trace.blockCount > 1 ? 's' : ''})
                  </div>
                </div>
                <div className="p-4 rounded bg-[#05070A] border border-white/[0.06]">
                  <div className="text-[#7D8590]">UTF-8 INPUT BYTES</div>
                  <div className="mt-1 text-sm text-[#3FB950] break-all">
                    {trace.utf8BytesHex.length > 0
                      ? trace.utf8BytesHex.slice(0, 16).join(' ')
                      : '(empty byte sequence)'}
                  </div>
                </div>
              </div>
              <div className="p-4 rounded bg-[#05070A] border border-white/[0.06] font-mono text-xs">
                <div className="text-[#7D8590] mb-2">
                  FIRST 512-BIT PADDED BLOCK (HEX — DATA · 0x80 DELIMITER · ZEROS · 64-BIT LENGTH)
                </div>
                <div className="break-all leading-relaxed text-[#C9D1D9] tracking-wider">
                  {trace.paddedFirstBlockHex}
                </div>
              </div>
            </div>
          )}

          {activeStage === 'schedule' && (
            <div className="space-y-4">
              <p className="text-sm text-[#9BA7B4] leading-relaxed">
                The 512-bit block is split into 16 32-bit words <span className="font-mono text-[#E6EDF3]">W[0..15]</span>, then expanded into 64 words using bitwise rotations and shifts: <span className="font-mono text-[#2F81F7]">W[t] = σ1(W[t-2]) + W[t-7] + σ0(W[t-15]) + W[t-16] (mod 2^32)</span>.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 font-mono text-[11px]">
                {trace.scheduleWordsHex.map((word, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveRound(idx);
                      setActiveStage('compression');
                    }}
                    className={`p-2 rounded border text-left transition-colors cursor-pointer ${
                      idx < 16
                        ? 'bg-[#05070A] border-[#2F81F7]/30 hover:border-[#2F81F7]'
                        : 'bg-[#05070A] border-white/[0.06] hover:border-white/[0.25]'
                    }`}
                  >
                    <div className="text-[#7D8590] text-[10px]">W[{idx}]</div>
                    <div className="text-[#E6EDF3] tabular-nums">{word}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeStage === 'compression' && roundData && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (activeRound >= 63) setActiveRound(0);
                      setIsPlayingRounds((p) => !p);
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono text-[#F0F6FC] bg-[#2F81F7] hover:bg-[#388BFD] rounded cursor-pointer"
                  >
                    {isPlayingRounds ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>Pause Rounds</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        <span>Play 64 Rounds</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlayingRounds(false);
                      setActiveRound((r) => (r < 63 ? r + 1 : 0));
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-[#C9D1D9] border border-white/[0.12] rounded hover:bg-white/[0.05] cursor-pointer"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>Step</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsPlayingRounds(false);
                      setActiveRound(0);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-[#C9D1D9] border border-white/[0.12] rounded hover:bg-white/[0.05] cursor-pointer"
                    aria-label="Reset compression round to 0"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                </div>

                <div className="flex items-center gap-3 font-mono text-xs">
                  <label htmlFor="round-slider" className="text-[#8B949E]">
                    Round {activeRound} / 63
                  </label>
                  <input
                    id="round-slider"
                    type="range"
                    min={0}
                    max={63}
                    value={activeRound}
                    onChange={(e) => {
                      setIsPlayingRounds(false);
                      setActiveRound(Number(e.target.value));
                    }}
                    className="w-40 accent-[#2F81F7]"
                  />
                </div>
              </div>

              {/* Active Round Inputs & Working Registers */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                <div className="lg:col-span-4 p-4 rounded bg-[#05070A] border border-white/[0.06] space-y-3 font-mono text-xs">
                  <div className="text-[#2F81F7] font-semibold">
                    ROUND {roundData.round} CONSTANTS
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7D8590]">Schedule Word W[{roundData.round}]</span>
                    <span className="text-[#F0F6FC] tabular-nums">{roundData.wHex}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7D8590]">Cube-Root Constant K[{roundData.round}]</span>
                    <span className="text-[#D29922] tabular-nums">{roundData.kHex}</span>
                  </div>
                  <div className="pt-2 border-t border-white/[0.06] text-[11px] text-[#8B949E] leading-relaxed">
                    Each round mixes non-linear functions Ch(e,f,g), Maj(a,b,c), Σ0(a), Σ1(e), K[t], and W[t] mod 2^32.
                  </div>
                </div>

                <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
                  {(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'] as const).map((reg) => (
                    <div
                      key={reg}
                      className={`p-3 rounded bg-[#05070A] border ${
                        reg === 'a' || reg === 'e'
                          ? 'border-[#2F81F7]/40'
                          : 'border-white/[0.06]'
                      }`}
                    >
                      <div className="text-[11px] text-[#7D8590]">
                        Register {reg} {reg === 'a' || reg === 'e' ? '· Updated' : '· Shifted'}
                      </div>
                      <div className="mt-1 text-sm text-[#F0F6FC] tabular-nums">
                        {roundData[reg]}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeStage === 'final' && (
            <div className="space-y-4">
              <p className="text-sm text-[#9BA7B4] leading-relaxed">
                After round 63, the eight 32-bit working registers <span className="font-mono text-[#E6EDF3]">(a..h)</span> are added modulo 2^32 back into the running state <span className="font-mono text-[#E6EDF3]">H[0..7]</span> (Davies–Meyer feed-forward). Concatenating the eight 32-bit words yields the 256-bit digest.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center font-mono text-xs">
                <div className="p-4 rounded bg-[#05070A] border border-white/[0.06]">
                  <div className="text-[#7D8590] mb-1">INITIAL STATE H0..H7</div>
                  <div className="text-[#8B949E] break-all">{trace.initialHashHex.join('')}</div>
                </div>
                <div className="flex justify-center text-[#2F81F7]">
                  <div className="inline-flex items-center gap-2">
                    <span>+ Round 63 (mod 2^32)</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
                <div className="p-4 rounded bg-[#05070A] border border-[#3FB950]/35">
                  <div className="text-[#3FB950] mb-1">FINAL SHA-256 DIGEST</div>
                  <div className="text-[#F0F6FC] break-all">{trace.finalDigestHex}</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Core Cryptographic Guarantees Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {HASH_PROPERTIES.map((prop) => (
            <div
              key={prop.id}
              className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-5 space-y-2.5"
            >
              <h3 className="text-base font-semibold text-[#F0F6FC]">{prop.title}</h3>
              <div className="text-xs font-mono text-[#2F81F7]">{prop.metric}</div>
              <p className="text-sm text-[#9BA7B4] leading-relaxed">{prop.detail}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
