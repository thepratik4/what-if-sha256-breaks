'use client';

import { useEffect, useMemo, useState } from 'react';
import { ShieldAlert, Play, RefreshCw, KeyRound, CheckCircle2, XCircle } from 'lucide-react';
import { computeSha256WebCrypto, compareDigests } from '@/lib/crypto/sha256';
import {
  SAMPLE_DICTIONARY,
  PASSWORD_KDF_COMPARISON,
  analyzePasswordStrength,
  deriveArgon2idSample,
  generateSaltHex,
} from '@/lib/crypto/password';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { StatusBanner, StatusLabel } from '@/components/shared/StatusBadge';

export function PasswordLabSection() {
  const [samplePassword, setSamplePassword] = useState('password123');
  const [shaDigest, setShaDigest] = useState('');
  const [mutatedDigest, setMutatedDigest] = useState('');
  const [shaLatencyMs, setShaLatencyMs] = useState(0.05);

  // Dictionary simulation state
  const [dictStatus, setDictStatus] = useState<'idle' | 'running' | 'cracked' | 'survived'>('idle');
  const [dictCheckedCount, setDictCheckedCount] = useState(0);
  const [dictMatchedWord, setDictMatchedWord] = useState<string | null>(null);

  // Real local Argon2id benchmark state
  const [saltHex, setSaltHex] = useState('4f9c2a8e11b7d30482a9f10c6e553b12');
  const [argonResult, setArgonResult] = useState<{
    derivedHex: string;
    encodedString: string;
    durationMs: number;
  } | null>(null);
  const [argonRunning, setArgonRunning] = useState(false);

  // Scenario A vs B toggle
  const [dbScenario, setDbScenario] = useState<'A' | 'B'>('A');

  const analysis = useMemo(
    () => analyzePasswordStrength(samplePassword),
    [samplePassword],
  );

  const mutatedSample = samplePassword.length > 0 ? `${samplePassword}!` : '!';

  useEffect(() => {
    let cancelled = false;
    const t0 = performance.now();
    Promise.all([
      computeSha256WebCrypto(samplePassword),
      computeSha256WebCrypto(mutatedSample),
    ]).then(([d1, d2]) => {
      if (cancelled) return;
      const elapsed = Number(Math.max(0.02, performance.now() - t0).toFixed(2));
      setShaDigest(d1);
      setMutatedDigest(d2);
      setShaLatencyMs(elapsed);
    });
    return () => {
      cancelled = true;
    };
  }, [samplePassword, mutatedSample]);

  const mutationDiff = useMemo(
    () => compareDigests(shaDigest || '0'.repeat(64), mutatedDigest || '0'.repeat(64)),
    [shaDigest, mutatedDigest],
  );

  const runDictionaryDemo = async () => {
    setDictStatus('running');
    setDictCheckedCount(0);
    setDictMatchedWord(null);
    const targetHash = await computeSha256WebCrypto(samplePassword);

    for (let i = 0; i < SAMPLE_DICTIONARY.length; i++) {
      const candidate = SAMPLE_DICTIONARY[i];
      const candidateHash = await computeSha256WebCrypto(candidate);
      setDictCheckedCount(i + 1);
      if (candidateHash === targetHash) {
        setDictMatchedWord(candidate);
        setDictStatus('cracked');
        return;
      }
      await new Promise((r) => window.setTimeout(r, 18));
    }
    setDictStatus('survived');
  };

  const runArgon2Benchmark = async (customSalt?: string) => {
    const activeSalt = customSalt ?? saltHex;
    setArgonRunning(true);
    try {
      const res = await deriveArgon2idSample(samplePassword || 'sample', activeSalt, {
        mKiB: 8192, // 8 MiB real memory-hard local run
        t: 2,
        p: 1,
      });
      setArgonResult(res);
    } finally {
      setArgonRunning(false);
    }
  };

  const handleRegenerateSalt = () => {
    const freshSalt = generateSaltHex(16);
    setSaltHex(freshSalt);
    runArgon2Benchmark(freshSalt);
  };

  return (
    <section
      id="passwords"
      className="py-20 sm:py-24 border-b border-white/[0.08]"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-8">
        <SectionHeader
          chapter="CHAPTER 03"
          title="Password Security Laboratory"
          subtitle="Even when SHA-256 itself is unbroken, using plain SHA-256 to store user passwords is a critical vulnerability. Test sample inputs locally and compare plain SHA-256 against salted, memory-hard Argon2id."
          epistemicNote="100% Local Browser Execution · Real RFC 9106 Argon2id"
        />

        {/* Mandatory Local-Only Privacy Notice */}
        <StatusBanner
          state="warning"
          label="DO NOT ENTER REAL PASSWORDS"
          detail="Use sample passwords only. Every hash calculation executes strictly inside your browser; zero inputs are ever transmitted or stored."
        />

        {/* Main Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Sample Input & Local SHA-256 + Dictionary Test */}
          <div className="lg:col-span-6 bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="sample-password-input"
                className="text-xs font-mono font-semibold text-[#F0F6FC]"
              >
                SAMPLE PASSWORD INPUT (LOCAL ONLY)
              </label>
              <StatusLabel state={analysis.ratingState} label={analysis.rating.toUpperCase()} compact />
            </div>

            <input
              id="sample-password-input"
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={samplePassword}
              onChange={(e) => {
                setSamplePassword(e.target.value);
                setDictStatus('idle');
                setDictMatchedWord(null);
              }}
              placeholder="Enter a sample password..."
              className="w-full px-3.5 py-2.5 bg-[#05070A] border border-white/[0.12] focus:border-[#2F81F7] rounded-md font-mono text-sm text-[#F0F6FC] focus:outline-none"
            />

            <div className="flex flex-wrap gap-2">
              {['password123', 'bitcoin', 'P@ssw0rd', 'v3lvet-Qu4ntum#94!'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => {
                    setSamplePassword(sample);
                    setDictStatus('idle');
                    setDictMatchedWord(null);
                  }}
                  className="px-2.5 py-1 text-xs font-mono text-[#C9D1D9] bg-[#05070A] border border-white/[0.1] hover:border-[#2F81F7] rounded cursor-pointer"
                >
                  {sample}
                </button>
              ))}
            </div>

            {/* Local SHA-256 & 1-Char Mutation */}
            <div className="space-y-3 font-mono text-xs">
              <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06] space-y-1">
                <div className="flex justify-between text-[#7D8590]">
                  <span>LOCAL SHA-256 DIGEST</span>
                  <span className="text-[#F85149] tabular-nums">~{shaLatencyMs} ms (Too fast!)</span>
                </div>
                <div className="text-[#C9D1D9] break-all">{shaDigest}</div>
              </div>

              <div className="p-3.5 rounded bg-[#05070A] border border-white/[0.06] space-y-1">
                <div className="flex justify-between text-[#7D8590]">
                  <span>APPEND 1 CHAR (&quot;{mutatedSample}&quot;)</span>
                  <span className="text-[#2F81F7] tabular-nums">
                    {mutationDiff.differingBits}/256 bits flipped ({mutationDiff.avalanchePercent}%)
                  </span>
                </div>
                <div className="text-[#8B949E] break-all">{mutatedDigest}</div>
              </div>
            </div>

            {/* Entropy & Search-Space Metrics */}
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono">
              <div className="p-3 rounded bg-[#05070A] border border-white/[0.06]">
                <dt className="text-[10px] text-[#7D8590]">ENTROPY</dt>
                <dd className="mt-1 text-base font-semibold text-[#F0F6FC] tabular-nums">
                  {analysis.entropyBits} <span className="text-[11px] font-normal">bits</span>
                </dd>
              </div>
              <div className="p-3 rounded bg-[#05070A] border border-white/[0.06]">
                <dt className="text-[10px] text-[#7D8590]">SEARCH SPACE</dt>
                <dd className="mt-1 text-base font-semibold text-[#F0F6FC] tabular-nums">
                  10<sup>{analysis.searchSpaceLog10}</sup>
                </dd>
              </div>
              <div className="p-3 rounded bg-[#05070A] border border-white/[0.06]">
                <dt className="text-[10px] text-[#7D8590]">PLAIN SHA-256 GPU</dt>
                <dd className="mt-1 text-xs font-semibold text-[#F85149] leading-tight">
                  {analysis.estimatedSha256GpuCrack}
                </dd>
              </div>
              <div className="p-3 rounded bg-[#05070A] border border-white/[0.06]">
                <dt className="text-[10px] text-[#7D8590]">SALTED ARGON2ID</dt>
                <dd className="mt-1 text-xs font-semibold text-[#3FB950] leading-tight">
                  {analysis.estimatedArgon2idCrack}
                </dd>
              </div>
            </dl>

            {/* Built-in Sample Dictionary Attack Simulator */}
            <div className="pt-4 border-t border-white/[0.08] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-mono text-[#C9D1D9]">
                  BUILT-IN SAMPLE DICTIONARY TEST ({SAMPLE_DICTIONARY.length} COMMON SAMPLES)
                </div>
                <button
                  type="button"
                  disabled={dictStatus === 'running'}
                  onClick={runDictionaryDemo}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-mono bg-[#F85149] hover:bg-[#ff665e] text-white rounded cursor-pointer disabled:opacity-50"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>{dictStatus === 'running' ? 'Testing...' : 'Run Dictionary Attack'}</span>
                </button>
              </div>

              {dictStatus !== 'idle' && (
                <div
                  data-testid="dictionary-result"
                  className={`p-3.5 rounded border font-mono text-xs ${
                    dictStatus === 'cracked'
                      ? 'bg-[#F85149]/10 border-[#F85149]/40 text-[#F85149]'
                      : dictStatus === 'survived'
                        ? 'bg-[#3FB950]/10 border-[#3FB950]/40 text-[#3FB950]'
                        : 'bg-[#05070A] border-white/[0.08] text-[#9BA7B4]'
                  }`}
                >
                  {dictStatus === 'running' &&
                    `Hashing sample list locally... Checked ${dictCheckedCount} / ${SAMPLE_DICTIONARY.length}`}
                  {dictStatus === 'cracked' &&
                    `FOUND IN SAMPLE DICTIONARY ("${dictMatchedWord}") after ${dictCheckedCount} guesses. Note: This matched a weak dictionary entry—SHA-256 itself was not broken.`}
                  {dictStatus === 'survived' &&
                    `Not in this ${SAMPLE_DICTIONARY.length}-word sample list. Real attackers use billion-entry breached password lists against unsalted fast hashes.`}
                </div>
              )}
            </div>
          </div>

          {/* Right: Real RFC 9106 Argon2id Local Benchmark + Scenario A vs B */}
          <div className="lg:col-span-6 bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-[#F0F6FC]">
                  Live Local Argon2id (RFC 9106) Derivation
                </h3>
                <p className="text-xs text-[#9BA7B4] mt-0.5">
                  Executes real memory-hard Argon2id (8 MiB RAM, t=2) locally via @noble/hashes.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={argonRunning}
                  onClick={() => runArgon2Benchmark()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-mono bg-[#3FB950] hover:bg-[#4ac95c] text-[#05070A] font-semibold rounded cursor-pointer disabled:opacity-50"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>{argonRunning ? 'Deriving...' : 'Run Argon2id'}</span>
                </button>
                <button
                  type="button"
                  disabled={argonRunning}
                  onClick={handleRegenerateSalt}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono text-[#C9D1D9] border border-white/[0.12] rounded hover:bg-white/[0.05] cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>New Salt</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded bg-[#05070A] border border-white/[0.06] font-mono text-xs space-y-2.5">
              <div className="flex justify-between text-[#7D8590]">
                <span>UNIQUE 128-BIT RANDOM SALT</span>
                <span className="text-[#2F81F7]">Defeats Rainbow Tables</span>
              </div>
              <div className="text-[#C9D1D9] break-all">{saltHex}</div>

              {argonResult ? (
                <div className="pt-2.5 border-t border-white/[0.06] space-y-2">
                  <div className="flex justify-between">
                    <span className="text-[#3FB950]">ARGON2ID ENCODED OUTPUT</span>
                    <span
                      data-testid="argon2-duration"
                      className="text-[#3FB950] tabular-nums"
                    >
                      {argonResult.durationMs} ms (Memory-Hard)
                    </span>
                  </div>
                  <div className="text-[#F0F6FC] break-all">
                    {argonResult.encodedString}
                  </div>
                </div>
              ) : (
                <div className="pt-2.5 border-t border-white/[0.06] text-[#8B949E]">
                  Click &quot;Run Argon2id&quot; to measure real local memory-hard wall-clock latency versus near-instant Web Crypto SHA-256.
                </div>
              )}
            </div>

            {/* Scenario A vs Scenario B Breach Comparison */}
            <div className="pt-4 border-t border-white/[0.08] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-semibold text-[#F0F6FC]">
                  Database Breach Comparison
                </h4>
                <div className="flex gap-1 p-1 bg-[#05070A] border border-white/[0.08] rounded">
                  <button
                    type="button"
                    onClick={() => setDbScenario('A')}
                    className={`px-3 py-1 text-xs font-mono rounded cursor-pointer ${
                      dbScenario === 'A'
                        ? 'bg-[#F85149] text-white'
                        : 'text-[#8B949E] hover:text-white'
                    }`}
                  >
                    Scenario A: Plain SHA-256
                  </button>
                  <button
                    type="button"
                    onClick={() => setDbScenario('B')}
                    className={`px-3 py-1 text-xs font-mono rounded cursor-pointer ${
                      dbScenario === 'B'
                        ? 'bg-[#3FB950] text-[#05070A] font-semibold'
                        : 'text-[#8B949E] hover:text-white'
                    }`}
                  >
                    Scenario B: Salted Argon2id
                  </button>
                </div>
              </div>

              {dbScenario === 'A' ? (
                <div className="p-4 rounded bg-[#F85149]/5 border border-[#F85149]/30 space-y-3 font-mono text-xs">
                  <div className="flex items-center gap-2 text-[#F85149]">
                    <ShieldAlert className="w-4 h-4 shrink-0" />
                    <span>SCENARIO A: UNSALTED SHA-256 DATABASE LEAK</span>
                  </div>
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex justify-between gap-2 text-[#C9D1D9]">
                      <span>alice@example</span>
                      <span className="truncate text-[#F85149]">{shaDigest.slice(0, 34)}...</span>
                    </div>
                    <div className="flex justify-between gap-2 text-[#C9D1D9]">
                      <span>bob@example</span>
                      <span className="truncate text-[#F85149]">{shaDigest.slice(0, 34)}...</span>
                    </div>
                  </div>
                  <p className="font-sans text-xs text-[#9BA7B4] leading-relaxed">
                    Identical passwords yield identical hashes. Attackers instantly spot reused passwords, query precomputed rainbow tables, and test 100+ billion candidates per second on GPUs.
                  </p>
                </div>
              ) : (
                <div className="p-4 rounded bg-[#3FB950]/5 border border-[#3FB950]/30 space-y-3 font-mono text-xs">
                  <div className="flex items-center gap-2 text-[#3FB950]">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>SCENARIO B: SALTED ARGON2ID DATABASE LEAK</span>
                  </div>
                  <div className="space-y-1.5 text-[11px]">
                    <div className="flex justify-between gap-2 text-[#C9D1D9]">
                      <span>alice@example</span>
                      <span className="truncate text-[#3FB950]">$argon2id$v=19$m=65536,t=3$9fA2...c71e</span>
                    </div>
                    <div className="flex justify-between gap-2 text-[#C9D1D9]">
                      <span>bob@example</span>
                      <span className="truncate text-[#3FB950]">$argon2id$v=19$m=65536,t=3$kL81...04ab</span>
                    </div>
                  </div>
                  <p className="font-sans text-xs text-[#9BA7B4] leading-relaxed">
                    Unique random salts make identical passwords produce totally unrelated hashes, while high RAM cost (64+ MiB per attempt) neutralizes parallel GPU and ASIC cracking farms.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Comparison Table: SHA-256 vs bcrypt vs scrypt vs Argon2id */}
        <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-white/[0.08]">
            <h3 className="text-base font-semibold text-[#F0F6FC]">
              Algorithm Comparison: General Hash vs. Dedicated Password Hashing
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#05070A] border-b border-white/[0.08] text-xs font-mono text-[#7D8590]">
                <tr>
                  <th className="px-5 py-3">Algorithm</th>
                  <th className="px-5 py-3">Memory-Hard</th>
                  <th className="px-5 py-3">Built-in Salt</th>
                  <th className="px-5 py-3">GPU/ASIC Resistance</th>
                  <th className="px-5 py-3">Password Storage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {PASSWORD_KDF_COMPARISON.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4 align-top">
                      <div className="font-mono font-semibold text-[#F0F6FC]">{item.name}</div>
                      <p className="text-xs text-[#8B949E] mt-1 max-w-md">{item.summary}</p>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs align-top">
                      {item.memoryHard ? (
                        <span className="text-[#3FB950]">Yes</span>
                      ) : (
                        <span className="text-[#8B949E]">No</span>
                      )}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs align-top">
                      {item.builtInSalt ? (
                        <span className="text-[#3FB950]">Standard</span>
                      ) : (
                        <span className="text-[#F85149]">None by default</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-xs text-[#C9D1D9] align-top">
                      {item.gpuResistance}
                    </td>
                    <td className="px-5 py-4 font-mono text-xs align-top whitespace-nowrap">
                      {item.recommendedForPasswords ? (
                        <span className="inline-flex items-center gap-1.5 text-[#3FB950]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Appropriate
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[#F85149]">
                          <XCircle className="w-3.5 h-3.5" />
                          Unsafe
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
