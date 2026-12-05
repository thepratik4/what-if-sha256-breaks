'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { computeSha256WebCrypto, compareDigests } from '@/lib/crypto/sha256';

interface Screen03Props {
  skipAnimation: boolean;
  animKey: number;
}

export function Screen03AvalancheEffect({
  skipAnimation,
  animKey,
}: Screen03Props) {
  const [inputA, setInputA] = useState('hello');
  const [inputB, setInputB] = useState('Hello');
  const [hashA, setHashA] = useState(
    '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
  );
  const [hashB, setHashB] = useState(
    '185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969',
  );

  useEffect(() => {
    let cancelled = false;
    computeSha256WebCrypto(inputA).then((d) => {
      if (!cancelled) setHashA(d);
    });
    return () => {
      cancelled = true;
    };
  }, [inputA]);

  useEffect(() => {
    let cancelled = false;
    computeSha256WebCrypto(inputB).then((d) => {
      if (!cancelled) setHashB(d);
    });
    return () => {
      cancelled = true;
    };
  }, [inputB]);

  const diff = useMemo(() => compareDigests(hashA, hashB), [hashA, hashB]);

  return (
    <div
      key={animKey}
      className="w-full h-full flex flex-col justify-between max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8"
    >
      {/* Headline */}
      <motion.div
        initial={skipAnimation ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="text-center space-y-1.5"
      >
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F0F6FC]">
          Change one letter. Change everything.
        </h1>
        <p className="text-sm sm:text-base text-[#9BA7B4]">
          A single character cascades across all 64 rounds into an unrecognizable fingerprint.
        </p>
      </motion.div>

      {/* Visual Side-by-Side Streams + 256-Bit Matrix */}
      <div className="my-auto space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* Stream A */}
          <div className="lg:col-span-5 p-4 rounded-lg bg-[#0B1018] border border-[#2F81F7]/30 space-y-2.5">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <label htmlFor="scene03-input-a" className="text-[#2F81F7]">
                STREAM A
              </label>
              <span className="text-[#7D8590]">SHA-256 OUTPUT</span>
            </div>
            <input
              id="scene03-input-a"
              type="text"
              value={inputA}
              onChange={(e) => setInputA(e.target.value)}
              className="w-full px-3 py-2 bg-[#05070A] border border-white/[0.14] rounded font-mono text-sm text-[#F0F6FC] focus:border-[#2F81F7] focus:outline-none"
            />
            <div className="font-mono text-xs text-[#79C0FF] break-all tracking-wider">
              {hashA}
            </div>
          </div>

          {/* Center Metric & Engine */}
          <div className="lg:col-span-2 flex flex-col items-center justify-center text-center py-1">
            <div
              data-testid="scene03-bits-changed"
              className="font-mono text-2xl sm:text-3xl font-bold text-[#F85149] tabular-nums"
            >
              {diff.differingBits} / 256
            </div>
            <div className="font-mono text-[11px] tracking-wider text-[#C9D1D9] mt-0.5">
              BITS CHANGED
            </div>
            <div className="font-mono text-xs text-[#2F81F7] tabular-nums mt-1">
              {diff.avalanchePercent.toFixed(1)}% AVALANCHE
            </div>
          </div>

          {/* Stream B */}
          <div className="lg:col-span-5 p-4 rounded-lg bg-[#0B1018] border border-[#F85149]/35 space-y-2.5">
            <div className="flex items-center justify-between font-mono text-[11px]">
              <label htmlFor="scene03-input-b" className="text-[#F85149]">
                STREAM B
              </label>
              <span className="text-[#7D8590]">DIVERGENT HEX CHARS IN RED</span>
            </div>
            <input
              id="scene03-input-b"
              type="text"
              value={inputB}
              onChange={(e) => setInputB(e.target.value)}
              className="w-full px-3 py-2 bg-[#05070A] border border-white/[0.14] rounded font-mono text-sm text-[#F0F6FC] focus:border-[#F85149] focus:outline-none"
            />
            <div className="font-mono text-xs break-all tracking-wider">
              {diff.hexB.split('').map((ch, idx) => (
                <span
                  key={idx}
                  className={diff.hexDiffMask[idx] ? 'text-[#F85149]' : 'text-[#3FB950]'}
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* 256-Bit Visual Matrix */}
        <div className="p-4 sm:p-5 rounded-lg bg-[#0B1018] border border-white/[0.08] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#8B949E]">
            <span>256-BIT VISUAL DIFF MATRIX (32 × 8)</span>
            <div className="flex items-center gap-4">
              <span className="text-[#F85149]">■ Bit Flipped</span>
              <span className="text-[#6E7681]">■ Bit Identical</span>
            </div>
          </div>
          <div
            className="grid gap-1 sm:gap-1.5"
            style={{ gridTemplateColumns: 'repeat(32, minmax(0, 1fr))' }}
            aria-label="256-bit avalanche visual matrix"
          >
            {diff.bitDiffMask.map((changed, idx) => (
              <motion.div
                key={idx}
                initial={skipAnimation ? false : { opacity: 0.2 }}
                animate={{ opacity: 1 }}
                transition={{
                  duration: 0.25,
                  delay: skipAnimation ? 0 : (idx % 32) * 0.012,
                }}
                className={`h-3.5 sm:h-5 rounded-[2px] transition-colors ${
                  changed ? 'bg-[#F85149]' : 'bg-white/[0.08]'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Quick Toggle Presets */}
      <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs text-[#7D8590]">
        <span>Compare:</span>
        {[
          { label: 'hello vs Hello', a: 'hello', b: 'Hello' },
          { label: '1.0 BTC vs 1.0 BTC.', a: '1.0 BTC', b: '1.0 BTC.' },
          { label: 'Identical (0 flips)', a: 'trust', b: 'trust' },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              setInputA(p.a);
              setInputB(p.b);
            }}
            className="px-2.5 py-1 rounded border border-white/[0.1] bg-[#0B1018] text-[#C9D1D9] hover:border-[#2F81F7] cursor-pointer"
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
