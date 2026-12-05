'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ExternalLink, Lock, ShieldCheck } from 'lucide-react';

interface Screen07Props {
  skipAnimation: boolean;
  animKey: number;
}

const RECOVERY_STEPS = [
  {
    step: 1,
    text: 'Find the last honest block.',
    caption: 'A corruption wave strikes the chain tip. Nodes locate the final uncompromised block.',
  },
  {
    step: 2,
    text: 'Preserve the trusted history.',
    caption: 'That last honest block is locked into an agreed cryptographic checkpoint.',
  },
  {
    step: 3,
    text: 'Agree on the upgrade.',
    caption: 'Operators and users coordinate social consensus on a replacement hash rule.',
  },
  {
    step: 4,
    text: 'Introduce a new hash.',
    caption: 'Legacy history is anchored under a fresh hash function so old blocks cannot be substituted.',
  },
  {
    step: 5,
    text: 'Rebuild network trust.',
    caption: 'New blocks connect cleanly from the checkpoint as consensus resumes.',
  },
] as const;

export function Screen07SatoshiRecovery({
  skipAnimation,
  animKey,
}: Screen07Props) {
  const [activeStep, setActiveStep] = useState(skipAnimation ? 4 : 0);
  const [userControlled, setUserControlled] = useState(false);

  useEffect(() => {
    if (skipAnimation || userControlled) return;
    const timer = window.setInterval(() => {
      setActiveStep((prev) => (prev < 4 ? prev + 1 : prev));
    }, 2400);
    return () => window.clearInterval(timer);
  }, [skipAnimation, userControlled]);

  const current = RECOVERY_STEPS[activeStep];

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
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#D29922] uppercase">
          Historical Proposal · June 14, 2010
        </p>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#F0F6FC]">
          Satoshi&apos;s recovery idea.
        </h1>
        <p className="text-sm sm:text-lg text-[#9BA7B4]">
          {current.caption}
        </p>
      </motion.div>

      {/* Centerpiece Animated Horizontal Blockchain Timeline (~55-65% of screen) */}
      <div className="my-auto py-3">
        <div className="relative rounded-lg border border-white/[0.09] bg-[#0B1018]/90 px-3 sm:px-6 py-6 sm:py-8 overflow-hidden">
          <svg
            viewBox="0 0 960 220"
            className="w-full h-[170px] sm:h-[225px]"
            role="img"
            aria-label={`Animated blockchain recovery timeline at step ${activeStep + 1}: ${current.text}`}
          >
            {/* Background subtle horizontal track */}
            <line
              x1="40"
              y1="115"
              x2="920"
              y2="115"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="2"
            />

            {/* Step 1: Red corruption wave advancing from the right (fades once locked & upgraded) */}
            <motion.rect
              x="470"
              y="32"
              width="455"
              height="160"
              rx="8"
              fill="rgba(248,81,73,0.11)"
              stroke="rgba(248,81,73,0.45)"
              strokeDasharray="6 6"
              initial={{ opacity: 1 }}
              animate={{
                opacity: activeStep <= 1 ? 1 : activeStep === 2 ? 0.35 : 0.08,
              }}
              transition={{ duration: 0.45 }}
            />
            {activeStep <= 2 && (
              <text
                x="700"
                y="54"
                textAnchor="middle"
                fill="#F85149"
                fontSize="11"
                fontFamily="monospace"
                letterSpacing="1.6"
              >
                CORRUPTED SHA-256 TIP (DISCARDED)
              </text>
            )}

            {/* Legacy Honest Blocks (#101, #102, #103) */}
            {[
              { x: 70, label: '#890101' },
              { x: 195, label: '#890102' },
              { x: 320, label: '#890103' },
            ].map((blk, i) => (
              <g key={blk.label}>
                <line
                  x1={blk.x + 84}
                  y1="115"
                  x2={blk.x + 125}
                  y2="115"
                  stroke="#2F81F7"
                  strokeWidth="2.5"
                />
                <rect
                  x={blk.x}
                  y="78"
                  width="84"
                  height="74"
                  rx="6"
                  fill="#05070A"
                  stroke={activeStep >= 3 ? '#3FB950' : '#2F81F7'}
                  strokeWidth="2"
                />
                <text
                  x={blk.x + 42}
                  y="112"
                  textAnchor="middle"
                  fill="#F0F6FC"
                  fontSize="12"
                  fontFamily="monospace"
                  fontWeight="600"
                >
                  {blk.label}
                </text>
                <text
                  x={blk.x + 42}
                  y="132"
                  textAnchor="middle"
                  fill="#8B949E"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  {i === 0 ? 'HONEST' : 'VERIFIED'}
                </text>
              </g>
            ))}

            {/* Last Honest Block (#890104) — Checkpoint Anchor */}
            <g>
              <motion.rect
                x="437"
                y="66"
                width="102"
                height="98"
                rx="9"
                fill="none"
                stroke={activeStep >= 1 ? '#D29922' : '#2F81F7'}
                strokeWidth={activeStep >= 1 ? '3' : '1.5'}
                initial={{ opacity: 0.45 }}
                animate={
                  activeStep === 1 && !skipAnimation
                    ? { opacity: [0.45, 1, 0.45] }
                    : { opacity: activeStep >= 1 ? 1 : 0.4 }
                }
                transition={{ repeat: activeStep === 1 ? Infinity : 0, duration: 1.4 }}
              />
              <rect
                x="445"
                y="74"
                width="86"
                height="82"
                rx="6"
                fill="#0D1522"
                stroke={activeStep >= 1 ? '#D29922' : '#2F81F7'}
                strokeWidth="2"
              />
              <text
                x="488"
                y="108"
                textAnchor="middle"
                fill="#F0F6FC"
                fontSize="12"
                fontFamily="monospace"
                fontWeight="700"
              >
                #890104
              </text>
              <text
                x="488"
                y="128"
                textAnchor="middle"
                fill="#D29922"
                fontSize="9"
                fontFamily="monospace"
                fontWeight="600"
              >
                {activeStep >= 1 ? 'CHECKPOINT' : 'LAST HONEST'}
              </text>
            </g>

            {/* Step 3: Consensus Activation Nodes above Checkpoint */}
            <motion.g
              initial={{ opacity: 0.12 }}
              animate={{ opacity: activeStep >= 2 ? 1 : 0.12 }}
              transition={{ duration: 0.4 }}
            >
              {[430, 488, 546].map((nx) => (
                <g key={nx}>
                  <line
                    x1={nx}
                    y1="38"
                    x2="488"
                    y2="66"
                    stroke="#2F81F7"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <circle cx={nx} cy="32" r="7" fill="#2F81F7" />
                </g>
              ))}
              <text
                x="488"
                y="17"
                textAnchor="middle"
                fill="#79C0FF"
                fontSize="10"
                fontFamily="monospace"
              >
                CONSENSUS ACTIVATION
              </text>
            </motion.g>

            {/* Step 4: Cryptographic Re-Anchor Arc under New Hash */}
            <motion.path
              d="M 112 162 Q 300 206 488 168"
              fill="none"
              stroke="#3FB950"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              initial={{ opacity: 0 }}
              animate={{ opacity: activeStep >= 3 ? 1 : 0 }}
              transition={{ duration: 0.45 }}
            />
            {activeStep >= 3 && (
              <text
                x="300"
                y="206"
                textAnchor="middle"
                fill="#3FB950"
                fontSize="10"
                fontFamily="monospace"
                fontWeight="600"
              >
                OLD HISTORY ANCHORED UNDER NEW HASH
              </text>
            )}

            {/* Step 4-5: New Post-Upgrade Blocks (#890105', #890106', #890107') */}
            {[
              { x: 590, label: "#890105'", showAt: 3 },
              { x: 715, label: "#890106'", showAt: 4 },
              { x: 840, label: "#890107'", showAt: 4 },
            ].map((nb) => {
              const visible = activeStep >= nb.showAt;
              return (
                <motion.g
                  key={nb.label}
                  initial={{ opacity: 0.1, y: 12 }}
                  animate={{
                    opacity: visible ? 1 : 0.1,
                    y: visible ? 0 : 12,
                  }}
                  transition={{ duration: 0.4 }}
                >
                  <line
                    x1={nb.x - 41}
                    y1="115"
                    x2={nb.x}
                    y2="115"
                    stroke="#3FB950"
                    strokeWidth="2.5"
                  />
                  <rect
                    x={nb.x}
                    y="78"
                    width="84"
                    height="74"
                    rx="6"
                    fill="#071810"
                    stroke="#3FB950"
                    strokeWidth="2"
                  />
                  <text
                    x={nb.x + 42}
                    y="112"
                    textAnchor="middle"
                    fill="#F0F6FC"
                    fontSize="12"
                    fontFamily="monospace"
                    fontWeight="600"
                  >
                    {nb.label}
                  </text>
                  <text
                    x={nb.x + 42}
                    y="132"
                    textAnchor="middle"
                    fill="#3FB950"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    NEW HASH
                  </text>
                </motion.g>
              );
            })}
          </svg>

          {/* Compact Legend Badges inside Timeline */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/[0.06] font-mono text-[11px] text-[#8B949E]">
            <div className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-[#D29922]" aria-hidden="true" />
              <span>Checkpoint #890104 freezes honest ledger state</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#3FB950]" aria-hidden="true" />
              <span>New hash commits legacy chain forward</span>
            </div>
          </div>
        </div>

        {/* Interactive 5-Step Scrubber */}
        <div
          role="tablist"
          aria-label="Satoshi recovery five-step sequence"
          className="grid grid-cols-1 sm:grid-cols-5 gap-2 pt-4"
        >
          {RECOVERY_STEPS.map((item, idx) => {
            const isActive = idx === activeStep;
            const isPast = idx < activeStep;
            return (
              <button
                key={item.step}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => {
                  setUserControlled(true);
                  setActiveStep(idx);
                }}
                className={`p-3 rounded-md border text-left transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#2F81F7]/15 border-[#2F81F7] text-[#F0F6FC]'
                    : isPast
                      ? 'bg-[#0B1018] border-[#3FB950]/35 text-[#C9D1D9]'
                      : 'bg-[#0B1018] border-white/[0.09] text-[#8B949E] hover:text-[#F0F6FC]'
                }`}
              >
                <div className="font-mono text-[10px] text-[#2F81F7] mb-1">
                  0{item.step}
                </div>
                <div className="text-xs font-medium leading-snug">
                  {item.step}. {item.text}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Authentic Historical Source Link */}
      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center font-mono text-[11px] text-[#8B949E]">
        <a
          href="https://satoshi.nakamotoinstitute.org/posts/bitcointalk/126/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-[#58A6FF] hover:underline"
        >
          <span>Historical Source: Satoshi Nakamoto, BitcoinTalk (June 14, 2010)</span>
          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        </a>
        <span className="text-white/20 hidden sm:inline" aria-hidden="true">·</span>
        <span className="text-[#7D8590]">
          2010 hash-replacement concept (distinct from modern NIST PQC signatures)
        </span>
      </div>
    </div>
  );
}
