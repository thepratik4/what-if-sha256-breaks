'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Cpu,
  Server,
  Wallet,
  Building2,
  ArrowLeftRight,
  Boxes,
  GitBranch,
  Link2,
  Unlink,
} from 'lucide-react';
import { BITCOIN_SCENARIOS, getBitcoinScenario } from '@/lib/simulations/bitcoin';
import { SectionHeader } from '@/components/shared/SectionHeader';
import { StatusLabel } from '@/components/shared/StatusBadge';
import type { BitcoinNodeKind, BitcoinScenarioId, SecurityState } from '@/types/simulation';

const NODE_ICONS: Record<BitcoinNodeKind, typeof Cpu> = {
  mining: Cpu,
  'full-node': Server,
  wallet: Wallet,
  exchange: Building2,
  transactions: ArrowLeftRight,
  blocks: Boxes,
  merkle: GitBranch,
};

function borderForState(state: SecurityState): string {
  if (state === 'secure') return 'border-[#3FB950]/40 bg-[#3FB950]/5';
  if (state === 'warning') return 'border-[#D29922]/45 bg-[#D29922]/5';
  return 'border-[#F85149]/45 bg-[#F85149]/8';
}

export function BitcoinSimulatorSection() {
  const [scenarioId, setScenarioId] = useState<BitcoinScenarioId>('sha256-preimage');
  const [selectedNodeId, setSelectedNodeId] = useState<BitcoinNodeKind>('mining');

  const scenario = getBitcoinScenario(scenarioId);
  const selectedNode =
    scenario.nodes.find((n) => n.id === selectedNodeId) ?? scenario.nodes[0];

  const blocksBroken =
    scenario.nodes.find((n) => n.id === 'blocks')?.status === 'compromised';

  return (
    <section
      id="bitcoin"
      className="py-20 sm:py-24 border-b border-white/[0.08] bg-lab-grid"
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 space-y-8">
        <SectionHeader
          chapter="CHAPTER 04"
          title="What Happens to Bitcoin?"
          subtitle="Bitcoin does not rely on a single cryptographic primitive. Separate SHA-256 hashing from secp256k1 elliptic-curve signatures to see why each hypothetical failure behaves differently."
          epistemicNote="Hypothetical Crisis Simulation · Protocol-Accurate Primitive Separation"
        />

        {/* Cryptographic Architecture Split: SHA-256 vs secp256k1 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-mono font-semibold text-[#2F81F7]">
                SYSTEM A: SHA-256 (HASHING LAYER)
              </h3>
              <span className="text-xs font-mono text-[#7D8590]">FIPS 180-4</span>
            </div>
            <ul className="space-y-1.5 text-sm text-[#C9D1D9]">
              <li>• Proof-of-Work mining puzzles (double-SHA-256 block headers)</li>
              <li>• Block linkage and immutable blockchain history commitments</li>
              <li>• Merkle trees and transaction identifiers (txid / wtxid)</li>
              <li>• Hash-locked scripts (P2SH / P2WSH / Lightning HTLCs)</li>
            </ul>
          </div>

          <div className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-mono font-semibold text-[#D29922]">
                SYSTEM B: SECP256K1 (ELLIPTIC-CURVE SIGNATURES)
              </h3>
              <span className="text-xs font-mono text-[#7D8590]">ECDSA · BIP-340 Schnorr</span>
            </div>
            <ul className="space-y-1.5 text-sm text-[#C9D1D9]">
              <li>• Private key ownership and transaction spend authorization</li>
              <li>• ECDSA signatures (legacy / SegWit v0 inputs)</li>
              <li>• BIP-340 Schnorr signatures (Taproot / SegWit v1)</li>
              <li>• Mathematically independent from SHA-256 breaks</li>
            </ul>
          </div>
        </div>

        {/* 5 Distinct Scenario Buttons */}
        <div
          role="tablist"
          aria-label="Bitcoin cryptographic failure scenarios"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
        >
          {BITCOIN_SCENARIOS.map((item) => {
            const active = item.id === scenarioId;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setScenarioId(item.id)}
                className={`p-4 rounded-lg border text-left transition-colors cursor-pointer space-y-1.5 ${
                  active
                    ? 'bg-[#121926] border-[#2F81F7] text-[#F0F6FC]'
                    : 'bg-[#0C1017] border-white/[0.08] text-[#9BA7B4] hover:border-white/[0.22]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 font-mono text-[11px]">
                  <span className={active ? 'text-[#2F81F7]' : 'text-[#7D8590]'}>
                    {item.code}
                  </span>
                </div>
                <div className="text-sm font-semibold leading-snug text-[#F0F6FC]">
                  {item.shortTitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Scenario Dashboard & Interactive Network Topology */}
        <div
          data-testid="bitcoin-active-scenario"
          data-scenario={scenario.id}
          className="bg-[#0C1017] border border-white/[0.08] rounded-lg p-6 space-y-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/[0.08]">
            <div className="max-w-3xl space-y-2">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-xs font-mono text-[#7D8590]">{scenario.code}</span>
                <span className="text-white/20" aria-hidden="true">/</span>
                <StatusLabel state={scenario.severity} label={scenario.severityLabel} />
              </div>
              <h3 className="text-2xl font-semibold text-[#F0F6FC]">{scenario.title}</h3>
              <p className="text-sm text-[#9BA7B4] leading-relaxed">{scenario.summary}</p>
            </div>
          </div>

          {/* Interactive 7-Node Bitcoin Network Diagram */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#7D8590]">
              <span>INTERACTIVE BITCOIN NETWORK COMPONENT MAP (CLICK ANY NODE TO INSPECT)</span>
              <span className="text-[#9BA7B4]">
                Blocks Linkage:{' '}
                <strong className={blocksBroken ? 'text-[#F85149]' : 'text-[#3FB950]'}>
                  {blocksBroken ? 'UNLINKED / FORGEABLE' : 'CHAIN INTACT'}
                </strong>
              </span>
            </div>

            {/* Animated Chain Header Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center p-4 rounded bg-[#05070A] border border-white/[0.06] font-mono text-xs">
              {['Block #899,998', 'Block #899,999', 'Block #900,000'].map((blk, idx) => (
                <div key={blk} className="flex items-center gap-2">
                  <motion.div
                    layout
                    animate={blocksBroken && idx === 2 ? { x: [0, 5, 0] } : { x: 0 }}
                    transition={{ duration: 0.35 }}
                    className={`flex-1 p-3 rounded border transition-colors ${
                      blocksBroken && idx === 2
                        ? 'border-[#F85149]/50 bg-[#F85149]/10'
                        : 'border-white/[0.1] bg-[#0C1017]'
                    }`}
                  >
                    <div className="text-[11px] text-[#F0F6FC] font-semibold">{blk}</div>
                    <div className="text-[10px] text-[#7D8590] mt-0.5 truncate">
                      {blocksBroken && idx === 2
                        ? 'FORGED POW HEADER'
                        : `0000000000000000000${idx + 2}a9f...`}
                    </div>
                  </motion.div>
                  {idx < 2 && (
                    <div className="hidden sm:block shrink-0" aria-hidden="true">
                      {blocksBroken && idx === 1 ? (
                        <Unlink className="w-4 h-4 text-[#F85149]" />
                      ) : (
                        <Link2 className="w-4 h-4 text-[#3FB950]" />
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* 7 Clickable Network Components */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
              {scenario.nodes.map((node) => {
                const Icon = NODE_ICONS[node.id];
                const isSelected = selectedNode.id === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    className={`p-3 rounded-md border text-left transition-all cursor-pointer space-y-2 min-w-0 overflow-hidden ${borderForState(
                      node.status,
                    )} ${isSelected ? 'ring-1 ring-[#2F81F7]' : 'hover:border-white/[0.25]'}`}
                  >
                    <Icon className="w-4 h-4 text-[#C9D1D9]" aria-hidden="true" />
                    <div className="text-xs font-semibold text-[#F0F6FC] leading-tight">
                      {node.label}
                    </div>
                    <div className="pt-0.5">
                      <StatusLabel state={node.status} label={node.statusLabel} compact wrap />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Selected Node Detail Bar */}
            <div className="p-4 rounded bg-[#05070A] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="text-[#F0F6FC] font-semibold">{selectedNode.label}</span>
                  <span className="text-white/20" aria-hidden="true">·</span>
                  <span className="text-[#2F81F7]">Depends on: {selectedNode.primitive}</span>
                </div>
                <p className="text-sm text-[#9BA7B4]">{selectedNode.summary}</p>
              </div>
              <StatusLabel state={selectedNode.status} label={selectedNode.statusLabel} />
            </div>
          </div>

          {/* 4-Column Scenario Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
            <div className="p-5 rounded bg-[#05070A] border border-[#F85149]/25 space-y-3">
              <h4 className="text-xs font-mono font-semibold text-[#F85149]">
                WHAT BECOMES VULNERABLE & ATTACKER CAPABILITIES
              </h4>
              <ul className="space-y-2 text-sm text-[#C9D1D9]">
                {scenario.attackerCapabilities.map((item) => (
                  <li key={item} className="leading-relaxed">
                    • {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-5 rounded bg-[#05070A] border border-[#3FB950]/25 space-y-3">
              <h4 className="text-xs font-mono font-semibold text-[#3FB950]">
                WHAT REMAINS SECURE
              </h4>
              <ul className="space-y-2 text-sm text-[#C9D1D9]">
                {scenario.whatRemainsSecure.map((item) => (
                  <li key={item} className="leading-relaxed">
                    • {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2 p-5 rounded bg-[#05070A] border border-[#2F81F7]/25 space-y-3">
              <h4 className="text-xs font-mono font-semibold text-[#2F81F7]">
                WHAT BITCOIN PARTICIPANTS WOULD NEED TO CHANGE
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-[#C9D1D9]">
                {scenario.requiredChanges.map((item, i) => (
                  <div key={item} className="space-y-1">
                    <div className="font-mono text-[11px] text-[#7D8590]">ACTION 0{i + 1}</div>
                    <p className="leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
