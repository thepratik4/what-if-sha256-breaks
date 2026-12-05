'use client';

import { ArrowDownRight, Cpu, KeyRound, Network, ShieldAlert, History, Layers } from 'lucide-react';
import { StatusLabel } from '@/components/shared/StatusBadge';

const DEPENDENCY_DOMAINS = [
  {
    id: 'sha256-lab',
    href: '#sha256-lab',
    icon: Layers,
    title: 'SHA-256 Compression Core',
    meta: 'FIPS 180-4 · 256-bit Digest · 64 Rounds',
    status: 'secure' as const,
    statusText: 'CURRENTLY UNBROKEN',
    summary:
      'Inspect live Web Crypto SHA-256 digests, bit-level avalanche flips, message padding, and all 64 compression rounds.',
  },
  {
    id: 'attacks',
    href: '#attacks',
    icon: Cpu,
    title: 'Attack Simulation Lab',
    meta: 'Brute Force · 2^128 Collision · 2^256 Preimage · Grover',
    status: 'warning' as const,
    statusText: 'THEORETICAL BOUNDS',
    summary:
      'Contrast classical exhaustive search, birthday-bound collisions, and a 3D quantum qubit processor modeling Grover vs. Shor.',
  },
  {
    id: 'passwords',
    href: '#passwords',
    icon: KeyRound,
    title: 'Password Storage Lab',
    meta: 'Local Browser Analysis · Plain SHA-256 vs. Argon2id',
    status: 'compromised' as const,
    statusText: 'PLAIN SHA-256 UNSAFE',
    summary:
      'Test sample passwords locally, simulate dictionary cracks, and benchmark real RFC 9106 Argon2id memory-hard hashing.',
  },
  {
    id: 'bitcoin',
    href: '#bitcoin',
    icon: Network,
    title: 'Bitcoin Crisis Simulator',
    meta: '5 Distinct Failure Scenarios · SHA-256 vs. secp256k1',
    status: 'compromised' as const,
    statusText: 'SIMULATED CRISIS',
    summary:
      'Separate Proof-of-Work and Merkle hashing from ECDSA/Schnorr signatures across mining nodes, wallets, and exchanges.',
  },
  {
    id: 'satoshi',
    href: '#satoshi',
    icon: History,
    title: 'Satoshi’s 2010 Recovery Plan',
    meta: 'June 14, 2010 BitcoinTalk Archive · Transition Height',
    status: 'warning' as const,
    statusText: 'HISTORICAL RECORD',
    summary:
      'Examine what Satoshi Nakamoto actually proposed for replacing a broken hash function—and how it differs from modern PQC.',
  },
  {
    id: 'decision-simulator',
    href: '#decision-simulator',
    icon: ShieldAlert,
    title: 'Chief Architect Decision Sim',
    meta: '7 Strategic Decisions · 4 Hypothetical Endings',
    status: 'warning' as const,
    statusText: 'INTERACTIVE COMMAND',
    summary:
      'Direct an emergency global migration: weigh exchange freezes, checkpoints, SHA-3 agility, and historical block rehashing.',
  },
];

export function OverviewSection() {
  return (
    <section
      id="overview"
      className="relative pt-14 pb-20 sm:pt-20 sm:pb-24 border-b border-white/[0.08] bg-lab-grid"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Primary Editorial Hero Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#8B949E]">
              <span className="text-[#2F81F7]">CHAPTER 00</span>
              <span aria-hidden="true">·</span>
              <span>CRYPTOGRAPHIC DOSSIER & INTERACTIVE LAB</span>
              <span aria-hidden="true">·</span>
              <span>HYPOTHETICAL SCENARIO</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight text-[#F0F6FC] leading-[1.08]">
              WHAT IF <span className="whitespace-nowrap">SHA-256</span> BREAKS?
            </h1>

            <p className="text-xl text-[#C9D1D9] font-medium">
              The Day Digital Trust Dies — and how humanity could engineer its recovery.
            </p>

            <p className="text-base text-[#9BA7B4] leading-relaxed max-w-2xl">
              SHA-256 quietly anchors TLS certificates, Git software repositories, digital signatures, and Bitcoin’s Proof-of-Work. This laboratory does not predict an imminent collapse; instead, it lets you compute real hashes, model distinct cryptanalytic failures, separate hashing from elliptic-curve threats, and command a simulated global cryptographic migration.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#sha256-lab"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#F0F6FC] bg-[#2F81F7] hover:bg-[#388BFD] rounded-md transition-colors whitespace-nowrap"
              >
                <span>Open SHA-256 Laboratory</span>
                <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
              </a>
              <a
                href="#decision-simulator"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#E6EDF3] border border-white/[0.14] hover:bg-white/[0.05] rounded-md transition-colors whitespace-nowrap"
              >
                <span>Run Disaster Decision Simulator</span>
              </a>
            </div>
          </div>

          {/* Real-World Cryptographic Baseline Panel */}
          <div className="lg:col-span-5 bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-5">
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/[0.08]">
              <h2 className="text-sm font-mono font-semibold text-[#F0F6FC] tracking-wide">
                REAL-WORLD CRYPTOGRAPHIC BASELINE
              </h2>
              <StatusLabel state="secure" label="INTACT TODAY" compact />
            </div>

            <dl className="grid grid-cols-2 gap-4 font-mono">
              <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06]">
                <dt className="text-[11px] text-[#7D8590]">OUTPUT SIZE</dt>
                <dd className="mt-1 text-xl font-semibold text-[#F0F6FC] tabular-nums">
                  256 <span className="text-xs font-normal text-[#8B949E]">bits</span>
                </dd>
              </div>
              <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06]">
                <dt className="text-[11px] text-[#7D8590]">CLASSICAL PREIMAGE</dt>
                <dd className="mt-1 text-xl font-semibold text-[#F0F6FC] tabular-nums">
                  2<sup className="text-xs">256</sup> <span className="text-xs font-normal text-[#8B949E]">ops</span>
                </dd>
              </div>
              <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06]">
                <dt className="text-[11px] text-[#7D8590]">BIRTHDAY COLLISION</dt>
                <dd className="mt-1 text-xl font-semibold text-[#D29922] tabular-nums">
                  2<sup className="text-xs">128</sup> <span className="text-xs font-normal text-[#8B949E]">ops</span>
                </dd>
              </div>
              <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06]">
                <dt className="text-[11px] text-[#7D8590]">GROVER QUANTUM</dt>
                <dd className="mt-1 text-xl font-semibold text-[#2F81F7] tabular-nums">
                  2<sup className="text-xs">128</sup> <span className="text-xs font-normal text-[#8B949E]">queries</span>
                </dd>
              </div>
            </dl>

            <p className="text-xs text-[#9BA7B4] leading-relaxed">
              Standardized in NIST FIPS 180-4 (2001). Every attack and crisis timeline in this site clearly distinguishes established cryptographic facts from theoretical models and hypothetical simulations.
            </p>
          </div>
        </div>

        {/* Interactive Module Directory */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {DEPENDENCY_DOMAINS.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.id}
                href={item.href}
                className="group flex flex-col justify-between bg-[#0C1017] border border-white/[0.08] hover:border-[#2F81F7]/50 rounded-lg p-5 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <Icon
                      className="w-4 h-4 text-[#8B949E] group-hover:text-[#2F81F7] transition-colors"
                      aria-hidden="true"
                    />
                    <StatusLabel state={item.status} label={item.statusText} compact />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-[#F0F6FC] group-hover:text-white">
                      {item.title}
                    </h3>
                    <p className="mt-1 text-[11px] font-mono text-[#7D8590]">{item.meta}</p>
                  </div>
                  <p className="text-sm text-[#9BA7B4] leading-relaxed">{item.summary}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs font-mono text-[#2F81F7]">
                  <span>Inspect Module</span>
                  <ArrowDownRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" aria-hidden="true" />
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
