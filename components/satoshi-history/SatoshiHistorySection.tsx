'use client';

import { useState } from 'react';
import { ExternalLink, ChevronRight } from 'lucide-react';
import { SectionHeader } from '@/components/shared/SectionHeader';

const RECOVERY_TIMELINE = [
  {
    id: 'before',
    step: '01',
    label: 'BEFORE BREAK',
    title: 'Normal Operation & Cryptographic Assumptions',
    summary:
      'Nodes verify Proof-of-Work and block linkage using double-SHA-256. Honest chain history accumulates cumulative work and broad independent archival copies.',
    satoshiContext:
      'In June 2010, BitcoinTalk users asked what would happen if SHA-256 were suddenly broken like MD5.',
  },
  {
    id: 'detect',
    step: '02',
    label: 'DETECT CRYPTOGRAPHIC WEAKNESS',
    title: 'Distinguish Sudden Break vs. Gradual Weakening',
    summary:
      'Cryptographers analyze whether a practical real-time exploit already exists (sudden emergency) or whether reduced-round / structural weaknesses signal years of lead time (gradual transition).',
    satoshiContext:
      'Satoshi explicitly distinguished between a sudden catastrophic break and a gradual weakening over time.',
  },
  {
    id: 'trusted-block',
    step: '03',
    label: 'IDENTIFY LAST TRUSTED BLOCK',
    title: 'Social Consensus on the Last Honest State',
    summary:
      'If a break happens suddenly, operators agree on the last block timestamped and verified before the cryptographic failure could have been exploited.',
    satoshiContext:
      'Satoshi proposed agreeing on what the honest blockchain was before the problem started and locking that state in.',
  },
  {
    id: 'coordinate',
    step: '04',
    label: 'COORDINATE NETWORK UPGRADE',
    title: 'Predetermined Transition Block Height',
    summary:
      'If weakening develops gradually, developers and node operators can schedule a predetermined future block height where validation rules switch to the replacement hash.',
    satoshiContext:
      'Satoshi noted that with gradual weakening, software can be upgraded in advance so everyone transitions smoothly at a chosen block number.',
  },
  {
    id: 'replace-hash',
    step: '05',
    label: 'INTRODUCE REPLACEMENT HASH',
    title: 'Rehash & Commit Trusted Historical Blocks',
    summary:
      'Simply switching new blocks is insufficient if collisions let attackers substitute fake historical blocks with identical SHA-256 hashes. Historical blocks must be committed or rehashed using the replacement hash.',
    satoshiContext:
      'Satoshi emphasized locking in the old chain with the new hash so attackers could not swap old blocks with different colliding versions.',
  },
  {
    id: 'rebuild',
    step: '06',
    label: 'REBUILD TRUST',
    title: 'Continue Forward on the Upgraded Hash Foundation',
    summary:
      'Full nodes, wallets, and miners validate the re-committed historical checkpoint and mine new blocks exclusively under the unbroken replacement hash function.',
    satoshiContext:
      'Bitcoin’s value derives from verifiable consensus rules—not blind permanence of a single hash algorithm.',
  },
];

export function SatoshiHistorySection() {
  const [activeIndex, setActiveIndex] = useState(2);
  const current = RECOVERY_TIMELINE[activeIndex];

  return (
    <section
      id="satoshi"
      className="py-20 sm:py-24 border-b border-white/[0.08]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-10">
        <SectionHeader
          chapter="CHAPTER 05"
          title="THE ORIGINAL PLAN: WHAT SATOSHI SAID"
          subtitle="In June 2010 on the BitcoinTalk forum, Bitcoin’s creator directly addressed what the network could do if SHA-256 were ever broken."
          epistemicNote="Historical Proposal · June 14, 2010 BitcoinTalk Archive"
        />

        {/* Historical Context + 5 Core Principles */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-5">
            <div className="space-y-1">
              <div className="text-xs font-mono text-[#2F81F7]">
                DOCUMENTED PRIMARY SOURCE · JUNE 14, 2010
              </div>
              <h3 className="text-lg font-semibold text-[#F0F6FC]">
                BitcoinTalk Thread: &quot;SHA-256&quot;
              </h3>
            </div>

            <blockquote className="p-4 rounded bg-[#05070A] border border-white/[0.08] text-sm text-[#C9D1D9] leading-relaxed italic">
              &quot;SHA-256 is very strong. It&apos;s not like the incremental step from MD5 to SHA1. It can last several decades unless there&apos;s some massive breakthrough attack. If SHA-256 became completely broken, I think we could come to some agreement about what the honest block chain was before the trouble started, lock that in and continue from there with a new hash function.&quot;
            </blockquote>

            <p className="text-xs text-[#9BA7B4] leading-relaxed">
              Source: Satoshi Nakamoto, BitcoinTalk forum (Topic #191, Post #1585, June 14, 2010). Satoshi further explained that if a hash weakness appeared gradually, the network could transition cleanly at a predetermined block number, and the software would commit to historical blocks under the new hash so old blocks could not be replaced with colliding substitutes.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="https://satoshi.nakamotoinstitute.org/posts/bitcointalk/126/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#2F81F7] hover:underline"
              >
                <span>Read June 2010 BitcoinTalk Archive</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <a
                href="https://bitcoin.org/bitcoin.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-mono text-[#2F81F7] hover:underline"
              >
                <span>Bitcoin Whitepaper (2008)</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-5">
            <h3 className="text-base font-semibold text-[#F0F6FC]">
              Five Pillars of Satoshi’s 2010 Hash-Replacement Outline
            </h3>

            <ol className="space-y-3 text-sm text-[#C9D1D9]">
              {[
                {
                  n: '01',
                  t: 'Identify and agree on the last honest blockchain state',
                  d: 'Social and node-operator verification establishes the exact pre-compromise block height.',
                },
                {
                  n: '02',
                  t: 'Preserve the trustworthy historical chain',
                  d: 'Lock in verified balances and block history rather than discarding years of valid transactions.',
                },
                {
                  n: '03',
                  t: 'Transition to a replacement hash function',
                  d: 'Adopt an unbroken cryptographic hash algorithm for subsequent Proof-of-Work and commitments.',
                },
                {
                  n: '04',
                  t: 'Use a predetermined transition block height if weakening is gradual',
                  d: 'Advance cryptanalytic warnings permit orderly software upgrades before activation.',
                },
                {
                  n: '05',
                  t: 'Rehash or commit historical blocks under the replacement hash',
                  d: 'Prevents an attacker from substituting forged historical blocks that share a compromised SHA-256 digest.',
                },
              ].map((item) => (
                <li
                  key={item.n}
                  className="flex gap-3.5 p-3 rounded bg-[#05070A] border border-white/[0.06]"
                >
                  <span className="font-mono text-xs text-[#2F81F7] pt-0.5 shrink-0">
                    {item.n}
                  </span>
                  <div>
                    <div className="font-medium text-[#F0F6FC]">{item.t}</div>
                    <p className="text-xs text-[#9BA7B4] mt-0.5 leading-relaxed">
                      {item.d}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Interactive 6-Stage Visual Recovery Timeline */}
        <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
          <div className="text-xs font-mono text-[#7D8590]">
            INTERACTIVE HISTORICAL RECOVERY TIMELINE (SELECT ANY STAGE)
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
            {RECOVERY_TIMELINE.map((stage, idx) => {
              const isSelected = idx === activeIndex;
              const isPast = idx < activeIndex;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`p-3.5 rounded-md border text-left transition-colors cursor-pointer space-y-1.5 ${
                    isSelected
                      ? 'bg-[#121926] border-[#2F81F7]'
                      : isPast
                        ? 'bg-[#05070A] border-[#3FB950]/30 hover:border-[#3FB950]/60'
                        : 'bg-[#05070A] border-white/[0.08] hover:border-white/[0.22]'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-[10px]">
                    <span className={isSelected ? 'text-[#2F81F7]' : 'text-[#7D8590]'}>
                      STAGE {stage.step}
                    </span>
                    <ChevronRight className="w-3 h-3 text-[#7D8590]" aria-hidden="true" />
                  </div>
                  <div className="font-mono text-[11px] font-semibold text-[#F0F6FC] leading-snug">
                    {stage.label}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 p-5 rounded bg-[#05070A] border border-white/[0.08]">
            <div className="lg:col-span-7 space-y-2">
              <div className="text-xs font-mono text-[#2F81F7]">
                STAGE {current.step} · {current.label}
              </div>
              <h4 className="text-xl font-semibold text-[#F0F6FC]">{current.title}</h4>
              <p className="text-sm text-[#C9D1D9] leading-relaxed">{current.summary}</p>
            </div>
            <div className="lg:col-span-5 p-4 rounded bg-[#0C1017] border border-white/[0.06] space-y-1.5">
              <div className="text-[11px] font-mono text-[#D29922]">
                HISTORICAL CONTEXT (2010)
              </div>
              <p className="text-xs text-[#9BA7B4] leading-relaxed">
                {current.satoshiContext}
              </p>
            </div>
          </div>

          {/* Explicit Modern Post-Quantum Distinction */}
          <div className="p-4 rounded bg-[#D29922]/8 border border-[#D29922]/30 text-sm text-[#C9D1D9] leading-relaxed">
            <strong className="text-[#D29922] font-mono text-xs block mb-1">
              IMPORTANT TECHNICAL DISTINCTION
            </strong>
            Satoshi Nakamoto’s June 2010 forum post addressed replacing a broken hash function (SHA-256) and preserving the honest blockchain. It is{' '}
            <strong className="text-[#F0F6FC]">not</strong> a complete modern post-quantum Bitcoin migration specification, nor did Satoshi endorse modern NIST standards (FIPS 203/204/205) finalized fourteen years later in 2024. Post-quantum signature migration involves distinct engineering challenges including large signature weights, dormant/lost coin policies, and mempool exposure.
          </div>
        </div>
      </div>
    </section>
  );
}
