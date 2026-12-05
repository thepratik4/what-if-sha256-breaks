'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from 'recharts';
import { RefreshCw, ShieldCheck, Layers, Cpu } from 'lucide-react';
import {
  computeSha256WebCrypto,
  computeAlternativeHashes,
} from '@/lib/crypto/sha256';
import { SectionHeader } from '@/components/shared/SectionHeader';

type SolutionTab = 'hash-replace' | 'pqc' | 'blockchain-recovery' | 'agility';

const PQC_STANDARDS = [
  {
    standard: 'NIST FIPS 204',
    algorithm: 'ML-DSA (Dilithium)',
    role: 'Digital Signatures',
    family: 'Module Lattice',
    pubKeyBytes: 1312,
    sigOrCtBytes: 2420,
    verification: 'Fast (~0.1 ms)',
    tradeoff:
      'Primary NIST post-quantum signature standard. Signatures are ~38× larger than 64-byte Bitcoin Schnorr signatures, impacting block weight and bandwidth.',
  },
  {
    standard: 'NIST FIPS 205',
    algorithm: 'SLH-DSA (SPHINCS+)',
    role: 'Digital Signatures',
    family: 'Stateless Hash-Based',
    pubKeyBytes: 32,
    sigOrCtBytes: 7856,
    verification: 'Moderate (~1–3 ms)',
    tradeoff:
      'Conservative backup relying strictly on hash security rather than lattices. Tiny public keys (32 B) but very large signatures (~7.8 KB+ for small parameter sets).',
  },
  {
    standard: 'NIST FIPS 203',
    algorithm: 'ML-KEM (Kyber)',
    role: 'Key Establishment (KEM)',
    family: 'Module Lattice',
    pubKeyBytes: 1184,
    sigOrCtBytes: 1088,
    verification: 'Very Fast (<0.05 ms)',
    tradeoff:
      'Addresses key encapsulation / encrypted transport (TLS, VPNs, peer channels)—NOT transaction digital signatures.',
  },
];

const PQC_CHART_DATA = [
  { name: 'Schnorr (Classical)', publicKey: 32, signatureOrCt: 64 },
  { name: 'ML-KEM-768 (KEM)', publicKey: 1184, signatureOrCt: 1088 },
  { name: 'ML-DSA-44 (Sig)', publicKey: 1312, signatureOrCt: 2420 },
  { name: 'SLH-DSA-128s (Sig)', publicKey: 32, signatureOrCt: 7856 },
];

const RECOVERY_STEPS = [
  {
    id: 0,
    label: '1. Last Trusted Block',
    detail:
      'Archive nodes and community auditors agree on Block #H_trust—the last verified pre-break block before forged commitments appeared.',
  },
  {
    id: 1,
    label: '2. New Cryptographic Commitment',
    detail:
      'Full nodes hash all historical headers [0 .. H_trust] using the replacement hash (e.g., SHA3-256), sealing history against SHA-256 collision substitution.',
  },
  {
    id: 2,
    label: '3. Replacement Block Hashing',
    detail:
      'Block #(H_trust + 1) embeds the new historical commitment root and switches Proof-of-Work and Merkle trees to the unbroken algorithm.',
  },
  {
    id: 3,
    label: '4. Network Consensus',
    detail:
      'Economic nodes, exchanges, and updated miners enforce the new consensus rules and reject legacy SHA-256 chains past the transition height.',
  },
  {
    id: 4,
    label: '5. Node & Wallet Upgrades',
    detail:
      'Wallets release firmware updates migrating hash-locked scripts and preparing versioned address outputs for future cryptographic agility.',
  },
];

export function RecoveryLabSection() {
  const [activeTab, setActiveTab] = useState<SolutionTab>('hash-replace');
  const [sampleInput, setSampleInput] = useState('block_header_900001:merkle_root');
  const [sha256Hex, setSha256Hex] = useState('');
  const [recoveryStep, setRecoveryStep] = useState(1);
  const [agileVersion, setAgileVersion] = useState<'v1-sha256' | 'v2-sha3' | 'v3-blake3'>('v2-sha3');

  useEffect(() => {
    let cancelled = false;
    computeSha256WebCrypto(sampleInput).then((hex) => {
      if (!cancelled) setSha256Hex(hex);
    });
    return () => {
      cancelled = true;
    };
  }, [sampleInput]);

  const alternatives = useMemo(
    () => computeAlternativeHashes(sampleInput),
    [sampleInput],
  );

  return (
    <section
      id="solutions"
      className="py-20 sm:py-24 border-b border-white/[0.08] bg-lab-grid"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-8">
        <SectionHeader
          chapter="CHAPTER 06"
          title="The Cryptographic Recovery Laboratory"
          subtitle="Explore how modern cryptography replaces weakened primitives—from structurally independent hash functions to finalized NIST post-quantum standards and cryptographically agile architectures."
          epistemicNote="Established NIST Standards (FIPS 203, 204, 205) & Protocol Engineering"
        />

        {/* Solution Tabs */}
        <div
          role="tablist"
          aria-label="Cryptographic recovery solutions"
          className="flex flex-wrap gap-2"
        >
          {[
            { id: 'hash-replace' as const, label: 'Solution A: Replace Hash', icon: RefreshCw },
            { id: 'pqc' as const, label: 'Solution B: Post-Quantum (NIST)', icon: ShieldCheck },
            { id: 'blockchain-recovery' as const, label: 'Solution C: Blockchain Recovery', icon: Layers },
            { id: 'agility' as const, label: 'Solution D: Cryptographic Agility', icon: Cpu },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-mono rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                  active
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

        {/* SOLUTION A: REPLACE HASH */}
        {activeTab === 'hash-replace' && (
          <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
            <div className="space-y-2 max-w-3xl">
              <h3 className="text-xl font-semibold text-[#F0F6FC]">
                Migrating from Merkle–Damgård (SHA-256) to Independent Constructions
              </h3>
              <p className="text-sm text-[#9BA7B4] leading-relaxed">
                If SHA-256 suffered a structural cryptanalytic break, replacing it with a different internal architecture—such as the Keccak sponge construction in NIST <strong className="text-[#F0F6FC]">SHA3-256</strong> or the ChaCha-derived tree hash <strong className="text-[#F0F6FC]">BLAKE3</strong>—avoids shared structural failure modes. Test live outputs below:
              </p>
            </div>

            <div>
              <label
                htmlFor="recovery-hash-input"
                className="block text-xs font-mono text-[#7D8590] mb-2"
              >
                LIVE MESSAGE FOR MULTI-ALGORITHM COMPARISON
              </label>
              <input
                id="recovery-hash-input"
                type="text"
                value={sampleInput}
                onChange={(e) => setSampleInput(e.target.value)}
                className="w-full max-w-2xl px-3.5 py-2.5 bg-[#05070A] border border-white/[0.12] rounded font-mono text-sm text-[#F0F6FC]"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 font-mono text-xs">
              <div className="p-4 rounded bg-[#05070A] border border-[#F85149]/35 space-y-2">
                <div className="flex justify-between text-[#F85149]">
                  <span>LEGACY: SHA-256</span>
                  <span>Merkle–Damgård</span>
                </div>
                <div className="text-[#C9D1D9] break-all">{sha256Hex}</div>
                <p className="font-sans text-xs text-[#8B949E]">
                  Hypothetically compromised primitive being phased out in this scenario.
                </p>
              </div>

              <div className="p-4 rounded bg-[#05070A] border border-[#3FB950]/40 space-y-2">
                <div className="flex justify-between text-[#3FB950]">
                  <span>REPLACEMENT: SHA3-256</span>
                  <span>Keccak Sponge (FIPS 202)</span>
                </div>
                <div className="text-[#F0F6FC] break-all">{alternatives.sha3_256}</div>
                <p className="font-sans text-xs text-[#8B949E]">
                  Completely independent sponge design standardized by NIST specifically as a structural backup to SHA-2.
                </p>
              </div>

              <div className="p-4 rounded bg-[#05070A] border border-[#2F81F7]/40 space-y-2">
                <div className="flex justify-between text-[#2F81F7]">
                  <span>REPLACEMENT: BLAKE3</span>
                  <span>Merkle Tree / ARX</span>
                </div>
                <div className="text-[#F0F6FC] break-all">{alternatives.blake3}</div>
                <p className="font-sans text-xs text-[#8B949E]">
                  Ultra-fast parallelizable tree hash design derived from BLAKE2/ChaCha with native Merkle verification.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* SOLUTION B: POST-QUANTUM CRYPTOGRAPHY */}
        {activeTab === 'pqc' && (
          <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
            <div className="space-y-2 max-w-3xl">
              <h3 className="text-xl font-semibold text-[#F0F6FC]">
                Finalized NIST Post-Quantum Standards (August 2024)
              </h3>
              <p className="text-sm text-[#9BA7B4] leading-relaxed">
                Post-quantum cryptography addresses two distinct tasks: <strong className="text-[#F0F6FC]">digital signatures</strong> (FIPS 204 ML-DSA and FIPS 205 SLH-DSA) and <strong className="text-[#F0F6FC]">key establishment</strong> (FIPS 203 ML-KEM). Replacing compact 64-byte elliptic-curve signatures introduces real engineering trade-offs in byte size and throughput.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 p-4 rounded bg-[#05070A] border border-white/[0.08] space-y-3">
                <div className="font-mono text-xs text-[#2F81F7]">
                  SIZE COMPARISON (BYTES — SMALLER IS MORE COMPACT)
                </div>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={PQC_CHART_DATA}
                      margin={{ top: 8, right: 12, left: 0, bottom: 20 }}
                    >
                      <XAxis
                        dataKey="name"
                        tick={{ fill: '#9BA7B4', fontSize: 10 }}
                        stroke="#30363D"
                        interval={0}
                        angle={-14}
                        textAnchor="end"
                      />
                      <YAxis
                        tick={{ fill: '#8B949E', fontSize: 11, fontFamily: 'monospace' }}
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
                      />
                      <Legend wrapperStyle={{ fontSize: '11px' }} />
                      <Bar dataKey="publicKey" name="Public Key (bytes)" fill="#2F81F7" radius={[3, 3, 0, 0]} />
                      <Bar dataKey="signatureOrCt" name="Signature / Ciphertext (bytes)" fill="#D29922" radius={[3, 3, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-4">
                {PQC_STANDARDS.map((item) => (
                  <div
                    key={item.standard}
                    className="p-4 rounded bg-[#05070A] border border-white/[0.08] space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                      <span className="text-[#F0F6FC] font-semibold">
                        {item.algorithm} · {item.standard}
                      </span>
                      <span
                        className={
                          item.role === 'Digital Signatures'
                            ? 'text-[#3FB950]'
                            : 'text-[#2F81F7]'
                        }
                      >
                        {item.role}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 font-mono text-[11px] text-[#8B949E] tabular-nums">
                      <span>Family: {item.family}</span>
                      <span>Public Key: {item.pubKeyBytes.toLocaleString()} B</span>
                      <span>
                        {item.role === 'Digital Signatures' ? 'Signature' : 'Ciphertext'}:{' '}
                        {item.sigOrCtBytes.toLocaleString()} B
                      </span>
                      <span>Verify: {item.verification}</span>
                    </div>
                    <p className="text-xs text-[#9BA7B4] leading-relaxed">{item.tradeoff}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* SOLUTION C: BLOCKCHAIN RECOVERY */}
        {activeTab === 'blockchain-recovery' && (
          <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
            <div className="space-y-2 max-w-3xl">
              <h3 className="text-xl font-semibold text-[#F0F6FC]">
                Step-by-Step Blockchain Re-Commitment & Consensus Recovery
              </h3>
              <p className="text-sm text-[#9BA7B4] leading-relaxed">
                Step through how a decentralized ledger isolates a compromised hash function without forfeiting its honest historical state.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              {RECOVERY_STEPS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setRecoveryStep(st.id)}
                  className={`p-3.5 rounded-md border text-left font-mono text-xs transition-colors cursor-pointer ${
                    recoveryStep === st.id
                      ? 'bg-[#121926] border-[#3FB950] text-[#F0F6FC]'
                      : recoveryStep > st.id
                        ? 'bg-[#05070A] border-[#3FB950]/30 text-[#9BA7B4]'
                        : 'bg-[#05070A] border-white/[0.08] text-[#7D8590]'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center p-5 rounded bg-[#05070A] border border-white/[0.08]">
              <div className="lg:col-span-7 space-y-2">
                <div className="font-mono text-xs text-[#3FB950]">
                  ACTIVE RECOVERY PHASE
                </div>
                <h4 className="text-lg font-semibold text-[#F0F6FC]">
                  {RECOVERY_STEPS[recoveryStep].label}
                </h4>
                <p className="text-sm text-[#C9D1D9] leading-relaxed">
                  {RECOVERY_STEPS[recoveryStep].detail}
                </p>
              </div>
              <div className="lg:col-span-5 font-mono text-xs space-y-2.5 p-4 rounded bg-[#0C1017] border border-white/[0.06]">
                <div className="flex justify-between">
                  <span className="text-[#7D8590]">Blocks #0 .. #H_trust</span>
                  <span className={recoveryStep >= 1 ? 'text-[#3FB950]' : 'text-[#F85149]'}>
                    {recoveryStep >= 1 ? 'RE-COMMITTED (SHA3)' : 'LEGACY SHA-256'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7D8590]">Block #(H_trust + 1)</span>
                  <span className={recoveryStep >= 2 ? 'text-[#3FB950]' : 'text-[#D29922]'}>
                    {recoveryStep >= 2 ? 'NEW POW + MERKLE' : 'PENDING UPGRADE'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#7D8590]">Full Nodes & Wallets</span>
                  <span className={recoveryStep >= 4 ? 'text-[#3FB950]' : 'text-[#2F81F7]'}>
                    {recoveryStep >= 4 ? 'MIGRATED' : 'COORDINATING'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* SOLUTION D: CRYPTOGRAPHIC AGILITY */}
        {activeTab === 'agility' && (
          <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6">
            <div className="space-y-2 max-w-3xl">
              <h3 className="text-xl font-semibold text-[#F0F6FC]">
                Cryptographic Agility: Designing Systems That Expect Change
              </h3>
              <p className="text-sm text-[#9BA7B4] leading-relaxed">
                Hard-coding a single hash or signature algorithm into every data structure makes emergencies slow and fragile. Cryptographic agility attaches explicit versioned algorithm identifiers to every envelope—though real-world migration still requires rigorous consensus, protocol engineering, testing, and ecosystem coordination.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-mono text-[#7D8590] mr-1">
                Active Protocol Envelope Version:
              </span>
              {[
                { id: 'v1-sha256' as const, label: 'v1: SHA-256 (Deprecated)' },
                { id: 'v2-sha3' as const, label: 'v2: SHA3-256 + ML-DSA' },
                { id: 'v3-blake3' as const, label: 'v3: BLAKE3 + SLH-DSA' },
              ].map((ver) => (
                <button
                  key={ver.id}
                  type="button"
                  onClick={() => setAgileVersion(ver.id)}
                  className={`px-3.5 py-1.5 text-xs font-mono rounded border cursor-pointer transition-colors ${
                    agileVersion === ver.id
                      ? 'bg-[#2F81F7] border-[#2F81F7] text-white'
                      : 'bg-[#05070A] border-white/[0.1] text-[#9BA7B4] hover:text-white'
                  }`}
                >
                  {ver.label}
                </button>
              ))}
            </div>

            <div className="p-5 rounded bg-[#05070A] border border-white/[0.08] font-mono text-xs space-y-3">
              <div className="text-[#2F81F7]">VERSIONED CRYPTOGRAPHIC ENVELOPE PAYLOAD</div>
              <pre className="text-[#C9D1D9] overflow-x-auto leading-relaxed">
{`{
  "envelope_version": "${agileVersion === 'v1-sha256' ? '1.0' : agileVersion === 'v2-sha3' ? '2.0' : '3.0'}",
  "hash_primitive": "${agileVersion === 'v1-sha256' ? 'sha256 (DEPRECATED)' : agileVersion === 'v2-sha3' ? 'sha3-256 (FIPS 202)' : 'blake3-256'}",
  "signature_scheme": "${agileVersion === 'v1-sha256' ? 'secp256k1-schnorr' : agileVersion === 'v2-sha3' ? 'hybrid-schnorr+ml-dsa-44' : 'slh-dsa-sha2-128s'}",
  "digest": "${agileVersion === 'v1-sha256' ? sha256Hex : agileVersion === 'v2-sha3' ? alternatives.sha3_256 : alternatives.blake3}"
}`}
              </pre>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
