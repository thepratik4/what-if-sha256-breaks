'use client';

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { computeSha256WebCrypto, hexToBinary } from '@/lib/crypto/sha256';

interface Screen02Props {
  skipAnimation: boolean;
  animKey: number;
}

export function Screen02InvisibleFoundation({
  skipAnimation,
  animKey,
}: Screen02Props) {
  const [text, setText] = useState('hello');
  const [digest, setDigest] = useState(
    '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
  );

  useEffect(() => {
    let cancelled = false;
    computeSha256WebCrypto(text).then((hex) => {
      if (!cancelled) setDigest(hex);
    });
    return () => {
      cancelled = true;
    };
  }, [text]);

  const inputBinary = useMemo(() => {
    const bytes = new TextEncoder().encode(text || ' ');
    return Array.from(bytes.slice(0, 12))
      .map((b) => b.toString(2).padStart(8, '0'))
      .join(' ');
  }, [text]);

  const digestBinaryPreview = useMemo(() => hexToBinary(digest).slice(0, 64), [digest]);

  return (
    <div
      key={animKey}
      className="w-full h-full flex flex-col justify-between max-w-[1280px] mx-auto px-4 sm:px-8 py-6 sm:py-8"
    >
      {/* Top Editorial Headline (Short, 20-30 words) */}
      <motion.div
        initial={skipAnimation ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="text-center space-y-2"
      >
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#F0F6FC]">
          Meet <span className="whitespace-nowrap">SHA-256.</span>
        </h1>
        <p className="text-base sm:text-xl text-[#9BA7B4]">
          One input. One unique digital fingerprint.
        </p>
      </motion.div>

      {/* Centerpiece Visual Pipeline (~65% of screen) */}
      <div className="my-auto py-4">
        <div className="grid grid-cols-1 lg:grid-cols-11 gap-5 items-center">
          {/* Stage 1: Interactive Input */}
          <motion.div
            initial={skipAnimation ? false : { opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: skipAnimation ? 0 : 0.15 }}
            className="lg:col-span-3 p-5 rounded-lg bg-[#0B1018] border border-white/[0.1] space-y-3"
          >
            <label
              htmlFor="scene02-sha-input"
              className="block font-mono text-[11px] tracking-wider text-[#2F81F7]"
            >
              INPUT
            </label>
            <input
              id="scene02-sha-input"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type anything..."
              className="w-full px-3.5 py-2.5 bg-[#05070A] border border-white/[0.16] focus:border-[#2F81F7] rounded font-mono text-base text-[#F0F6FC] focus:outline-none"
            />
            <div className="font-mono text-[11px] text-[#7D8590] truncate">
              {inputBinary}
            </div>
          </motion.div>

          {/* Animated Connection Stream -> SHA-256 Compression Core */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center relative py-2">
            <svg
              viewBox="0 0 360 150"
              className="w-full max-w-[360px] h-[135px] sm:h-[155px]"
              aria-hidden="true"
            >
              {/* Flowing binary stream lines entering core */}
              <motion.path
                d="M 8 45 C 75 45, 95 75, 138 75"
                fill="none"
                stroke="#2F81F7"
                strokeWidth="2"
                strokeDasharray="6 6"
                animate={skipAnimation ? undefined : { strokeDashoffset: [0, -24] }}
                transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }}
              />
              <motion.path
                d="M 8 105 C 75 105, 95 75, 138 75"
                fill="none"
                stroke="#58A6FF"
                strokeWidth="1.5"
                strokeDasharray="4 6"
                animate={skipAnimation ? undefined : { strokeDashoffset: [0, -20] }}
                transition={{ repeat: Infinity, duration: 1.3, ease: 'linear' }}
              />
              {/* Output stream lines leaving core */}
              <motion.path
                d="M 222 75 C 265 75, 285 45, 352 45"
                fill="none"
                stroke="#3FB950"
                strokeWidth="2"
                strokeDasharray="6 6"
                animate={skipAnimation ? undefined : { strokeDashoffset: [0, -24] }}
                transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }}
              />
              <motion.path
                d="M 222 75 C 265 75, 285 105, 352 105"
                fill="none"
                stroke="#3FB950"
                strokeWidth="1.5"
                strokeDasharray="4 6"
                animate={skipAnimation ? undefined : { strokeDashoffset: [0, -20] }}
                transition={{ repeat: Infinity, duration: 1.3, ease: 'linear' }}
              />
              {/* Central SHA-256 Compression Core */}
              <motion.polygon
                points="180,22 226,48 226,102 180,128 134,102 134,48"
                fill="#0B1018"
                stroke="#2F81F7"
                strokeWidth="2"
                animate={skipAnimation ? undefined : { scale: [1, 1.03, 1] }}
                transition={{ repeat: Infinity, duration: 2.6, ease: 'easeInOut' }}
                style={{ transformOrigin: '180px 75px' }}
              />
              <text
                x="180"
                y="70"
                textAnchor="middle"
                fill="#F0F6FC"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="600"
              >
                SHA-256
              </text>
              <text
                x="180"
                y="88"
                textAnchor="middle"
                fill="#7D8590"
                fontSize="10"
                fontFamily="monospace"
              >
                64 ROUNDS
              </text>
            </svg>
            <div className="font-mono text-[11px] text-[#7D8590] tracking-wider">
              BINARY STREAM → 64 MIXING ROUNDS → 256-BIT FINGERPRINT
            </div>
          </div>

          {/* Stage 3: Live 256-bit Hex Digest */}
          <motion.div
            initial={skipAnimation ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: skipAnimation ? 0 : 0.25 }}
            className="lg:col-span-4 p-5 rounded-lg bg-[#0B1018] border border-[#3FB950]/35 space-y-3"
          >
            <div className="flex items-center justify-between font-mono text-[11px]">
              <span className="text-[#3FB950]">256-BIT HEX DIGEST</span>
              <span className="text-[#7D8590]">LIVE WEB CRYPTO</span>
            </div>
            <motion.div
              key={digest}
              initial={{ opacity: 0.45 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2 }}
              data-testid="scene02-digest"
              className="p-3.5 rounded bg-[#05070A] border border-white/[0.08] font-mono text-sm sm:text-base text-[#3FB950] break-all leading-relaxed tracking-wider"
            >
              {digest}
            </motion.div>
            <div className="font-mono text-[10px] text-[#6E7681] truncate">
              BIN: {digestBinaryPreview}...
            </div>
          </motion.div>
        </div>
      </div>

      {/* Bottom Interactive Suggestion */}
      <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-xs text-[#7D8590]">
        <span>Try:</span>
        {['hello', 'Bitcoin', 'Trust', '2026'].map((sample) => (
          <button
            key={sample}
            type="button"
            onClick={() => setText(sample)}
            className="px-2.5 py-1 rounded border border-white/[0.1] bg-[#0B1018] text-[#C9D1D9] hover:border-[#2F81F7] transition-colors cursor-pointer"
          >
            {sample}
          </button>
        ))}
      </div>
    </div>
  );
}
