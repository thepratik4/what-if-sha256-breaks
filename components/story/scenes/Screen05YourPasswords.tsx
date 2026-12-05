'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Database, ShieldAlert, ShieldCheck, Zap } from 'lucide-react';
import { computeSha256WebCrypto } from '@/lib/crypto/sha256';
import {
  analyzePasswordStrength,
  deriveArgon2idSample,
  generateSaltHex,
} from '@/lib/crypto/password';

interface Screen05Props {
  skipAnimation: boolean;
  animKey: number;
}

const ESSENTIAL_FACTS = [
  'SHA-256 is extremely fast.',
  'Fast hashing is unsuitable for password storage.',
  'Argon2id is designed for password security.',
] as const;

export function Screen05YourPasswords({
  skipAnimation,
  animKey,
}: Screen05Props) {
  const [samplePassword, setSamplePassword] = useState('password123');
  const [shaDigest, setShaDigest] = useState(
    'ef92b778bafe771e89245b89ecbc08a44a4e166c06659911881f383d4473e94f',
  );
  const [argonEncoded, setArgonEncoded] = useState(
    '$argon2id$v=19$m=8192,t=2,p=1$computing...',
  );
  const [argonMs, setArgonMs] = useState<number | null>(null);
  const [argonRunning, setArgonRunning] = useState(false);
  const [breachCount, setBreachCount] = useState(1);
  const [shaAttempts, setShaAttempts] = useState(100_000_000_000);
  const reqIdRef = useRef(0);

  const analysis = useMemo(
    () => analyzePasswordStrength(samplePassword),
    [samplePassword],
  );

  const runLocalComparison = useCallback(async (pwd: string) => {
    const reqId = ++reqIdRef.current;
    const effective = pwd.length > 0 ? pwd : ' ';

    // 1. Real Web Crypto SHA-256
    const hex = await computeSha256WebCrypto(effective);
    if (reqId !== reqIdRef.current) return;
    setShaDigest(hex);

    // 2. Real local RFC 9106 Argon2id with unique random salt
    setArgonRunning(true);
    try {
      const salt = generateSaltHex(12);
      const res = await deriveArgon2idSample(effective, salt, {
        mKiB: 8192,
        t: 2,
        p: 1,
      });
      if (reqId !== reqIdRef.current) return;
      setArgonEncoded(res.encodedString);
      setArgonMs(res.durationMs);
    } finally {
      if (reqId === reqIdRef.current) {
        setArgonRunning(false);
      }
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void runLocalComparison(samplePassword);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [samplePassword, breachCount, runLocalComparison]);

  // Animate rapid GPU guess counter on breach trigger
  useEffect(() => {
    if (skipAnimation) {
      return;
    }
    let frame = 0;
    const target = 100_000_000_000;
    const interval = window.setInterval(() => {
      frame += 1;
      const progress = Math.min(1, frame / 18);
      setShaAttempts(Math.round(target * progress));
      if (progress >= 1) window.clearInterval(interval);
    }, 45);
    return () => window.clearInterval(interval);
  }, [breachCount, skipAnimation]);

  const handleTriggerBreach = () => {
    setBreachCount((c) => c + 1);
  };

  return (
    <div
      key={animKey}
      className="w-full h-full flex flex-col justify-between max-w-[1260px] mx-auto px-4 sm:px-8 py-5 sm:py-7"
    >
      {/* Top Headline */}
      <motion.div
        initial={skipAnimation ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="text-center space-y-1.5"
      >
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F0F6FC]">
          Your passwords.
        </h1>
        <p className="text-sm sm:text-lg text-[#9BA7B4]">
          When a server database leaks, hashing speed becomes the attacker&apos;s weapon.
        </p>
      </motion.div>

      {/* Centerpiece Visual: Database Breach -> Dual Attacker Pipelines */}
      <div className="my-auto py-3 space-y-4">
        {/* Top Animated Breach Conduit Strip */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-5">
          <div className="flex items-center gap-2.5 px-4 py-2 rounded-md bg-[#0B1018] border border-[#F85149]/40 font-mono text-xs text-[#F0F6FC]">
            <Database className="w-4 h-4 text-[#F85149] shrink-0" aria-hidden="true" />
            <span>LEAKED DATABASE</span>
            <span className="text-[#F85149]">BREACH #{breachCount}</span>
          </div>

          {/* Animated SVG Flow Line */}
          <svg
            viewBox="0 0 180 28"
            className="w-32 sm:w-44 h-6 shrink-0"
            aria-hidden="true"
          >
            <line
              x1="4"
              y1="14"
              x2="176"
              y2="14"
              stroke="rgba(248,81,73,0.28)"
              strokeWidth="2"
            />
            <motion.line
              key={`flow-${breachCount}`}
              x1="4"
              y1="14"
              x2="176"
              y2="14"
              stroke="#F85149"
              strokeWidth="2.5"
              strokeDasharray="10 10"
              animate={skipAnimation ? undefined : { strokeDashoffset: [0, -40] }}
              transition={{ repeat: Infinity, duration: 0.85, ease: 'linear' }}
            />
          </svg>

          <button
            type="button"
            onClick={handleTriggerBreach}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#F85149]/15 hover:bg-[#F85149]/25 border border-[#F85149]/50 text-[#FFB4AE] font-mono text-xs font-semibold tracking-wider transition-colors cursor-pointer whitespace-nowrap"
          >
            <Zap className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>SIMULATE BREACH</span>
          </button>
        </div>

        {/* Side-by-Side Live Comparison */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {/* Left: Unsalted SHA-256 (Fast / Vulnerable) */}
          <motion.div
            key={`sha-${breachCount}`}
            initial={skipAnimation ? false : { opacity: 0.7, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
            data-testid="scene05-sha256-panel"
            className="p-5 rounded-lg bg-[#0B1018] border border-[#F85149]/40 flex flex-col justify-between space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#F85149] shrink-0" aria-hidden="true" />
                <span className="font-mono text-xs sm:text-sm font-semibold text-[#F85149] tracking-wide">
                  UNSALTED SHA-256
                </span>
              </div>
              <span className="font-mono text-[11px] text-[#FFB4AE] tabular-nums">
                ~{(shaAttempts / 1e9).toFixed(0)}B GUESSES / SEC
              </span>
            </div>

            {/* Animated Cracking Bar */}
            <div className="space-y-2">
              <div className="h-2.5 w-full rounded-sm bg-[#05070A] overflow-hidden border border-white/[0.06]">
                <motion.div
                  key={`bar-sha-${breachCount}-${samplePassword}`}
                  initial={skipAnimation ? { width: '100%' } : { width: '8%' }}
                  animate={{ width: '100%' }}
                  transition={{ duration: skipAnimation ? 0 : 0.75, ease: 'easeOut' }}
                  className="h-full bg-[#F85149]"
                />
              </div>
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#8B949E]">GPU CRACK ESTIMATE</span>
                <span
                  data-testid="scene05-sha256-crack"
                  className="text-[#F85149] font-semibold tabular-nums"
                >
                  {analysis.inSampleDictionary
                    ? 'INSTANT (LEAKED DICTIONARY)'
                    : analysis.estimatedSha256GpuCrack}
                </span>
              </div>
            </div>

            <div className="p-3 rounded bg-[#05070A] border border-white/[0.07] font-mono text-xs text-[#FFB4AE] break-all leading-relaxed">
              {shaDigest}
            </div>
          </motion.div>

          {/* Right: Salted Argon2id (Memory-Hard / Defended) */}
          <motion.div
            key={`argon-${breachCount}`}
            initial={skipAnimation ? false : { opacity: 0.7, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
            data-testid="scene05-argon2-panel"
            className="p-5 rounded-lg bg-[#0B1018] border border-[#3FB950]/40 flex flex-col justify-between space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#3FB950] shrink-0" aria-hidden="true" />
                <span className="font-mono text-xs sm:text-sm font-semibold text-[#3FB950] tracking-wide">
                  SALTED ARGON2ID (RFC 9106)
                </span>
              </div>
              <span
                data-testid="scene05-argon2-ms"
                className="font-mono text-[11px] text-[#7EE787] tabular-nums"
              >
                {argonRunning
                  ? 'COMPUTING 8 MiB RAM...'
                  : argonMs !== null
                    ? `${argonMs} ms / SINGLE GUESS`
                    : 'MEMORY-HARD'}
              </span>
            </div>

            {/* Slow Resistance Bar */}
            <div className="space-y-2">
              <div className="h-2.5 w-full rounded-sm bg-[#05070A] overflow-hidden border border-white/[0.06]">
                <motion.div
                  key={`bar-argon-${breachCount}-${samplePassword}`}
                  initial={skipAnimation ? { width: '16%' } : { width: '2%' }}
                  animate={{ width: '16%' }}
                  transition={{ duration: skipAnimation ? 0 : 1.8, ease: 'easeOut' }}
                  className="h-full bg-[#3FB950]"
                />
              </div>
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#8B949E]">DEFENDED CRACK ESTIMATE</span>
                <span
                  data-testid="scene05-argon2-crack"
                  className="text-[#3FB950] font-semibold tabular-nums"
                >
                  {analysis.inSampleDictionary
                    ? '~40 ms (use stronger passphrase)'
                    : analysis.estimatedArgon2idCrack}
                </span>
              </div>
            </div>

            <div
              data-testid="scene05-argon2-digest"
              className="p-3 rounded bg-[#05070A] border border-white/[0.07] font-mono text-xs text-[#7EE787] break-all leading-relaxed"
            >
              {argonEncoded}
            </div>
          </motion.div>
        </div>

        {/* Interactive Sample Input Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
          <div className="flex items-center gap-3 px-4 py-2 rounded-md bg-[#0B1018] border border-white/[0.12] w-full sm:w-auto sm:min-w-[380px]">
            <label
              htmlFor="scene05-sample-password"
              className="font-mono text-[11px] text-[#8B949E] uppercase whitespace-nowrap"
            >
              SAMPLE PASSWORD
            </label>
            <input
              id="scene05-sample-password"
              type="text"
              value={samplePassword}
              onChange={(e) => setSamplePassword(e.target.value)}
              placeholder="Try a sample phrase..."
              className="flex-1 min-w-0 bg-transparent font-mono text-sm text-[#F0F6FC] focus:outline-none"
            />
          </div>
          <div className="flex items-center justify-center gap-2 font-mono text-[11px] text-[#7D8590]">
            {['password123', 'C0rrect!Horse9', 'satoshi'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setSamplePassword(preset)}
                className="px-2.5 py-1.5 rounded border border-white/[0.1] bg-[#0B1018] text-[#C9D1D9] hover:border-[#2F81F7] transition-colors cursor-pointer"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Strictly the 3 Essential Facts + Local Safety Whisper */}
      <div className="space-y-2 text-center">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-4 max-w-4xl mx-auto">
          {ESSENTIAL_FACTS.map((fact) => (
            <div
              key={fact}
              className="py-2 px-3 rounded border border-white/[0.08] bg-[#0B1018]/90 text-xs sm:text-sm text-[#E6EDF3] font-medium"
            >
              {fact}
            </div>
          ))}
        </div>
        <p className="font-mono text-[11px] text-[#7D8590]">
          Sample passwords only · Computed locally in your browser · Never enter real credentials
        </p>
      </div>
    </div>
  );
}
