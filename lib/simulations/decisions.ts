import type {
  DecisionEndingId,
  DecisionSimulationResult,
  DecisionStep,
  SecurityState,
} from '@/types/simulation';

export const DECISION_STEPS: readonly DecisionStep[] = [
  {
    id: 'containment',
    index: 1,
    category: 'Immediate Containment',
    prompt: 'A credible preimage & collision break in SHA-256 is verified. Do you freeze affected settlement operations?',
    context:
      'Exchanges, payment rails, and certificate authorities report forged commitments within minutes of the disclosure.',
    options: [
      {
        id: 'coordinated-pause',
        label: 'Coordinated Circuit-Breaker Freeze',
        description:
          'Advise exchanges, bridges, and CAs to pause automated SHA-256 settlement while keeping read-only nodes online to audit the chain.',
        tradeoffNote: 'Short-term liquidity disruption, prevents catastrophic double-spend contagion.',
        deltas: { networkSecurity: 16, userAdoption: 6, migrationProgress: 12, systemCompatibility: 4 },
        tags: ['coordinated', 'safe-containment'],
        vulnerabilityResolved: 'Immediate automated double-spend drainage',
      },
      {
        id: 'stay-open',
        label: 'Keep All Operations Live',
        description:
          'Refuse to pause exchanges or clearing systems, relying on increased confirmation counts while engineers draft a patch.',
        tradeoffNote: 'Preserves short-term uptime, exposes exchanges to rapid chain reorganization losses.',
        deltas: { networkSecurity: -18, userAdoption: -10, migrationProgress: 4, systemCompatibility: 10 },
        tags: ['uncontained'],
        vulnerabilityAdded: 'Active double-spend losses during unpaused settlement',
      },
      {
        id: 'full-blackout',
        label: 'Unilateral Emergency Network Halt',
        description:
          'Push an emergency kill-switch patch attempting to halt block propagation across major pools without community consensus.',
        tradeoffNote: 'Stops immediate exploits on compliant nodes, risks polarizing independent operators.',
        deltas: { networkSecurity: 8, userAdoption: -14, migrationProgress: 6, systemCompatibility: -8 },
        tags: ['fragmenting'],
        vulnerabilityAdded: 'Governance backlash and splintered node policies',
      },
    ],
  },
  {
    id: 'checkpoint',
    index: 2,
    category: 'Ledger Trust Anchor',
    prompt: 'How do you establish the last trusted blockchain state before the compromise occurred?',
    context:
      'Following Satoshi Nakamoto’s 2010 analysis, the network needs agreement on the final honest block before forged blocks appeared.',
    options: [
      {
        id: 'verified-checkpoint',
        label: 'Mutually Audited Checkpoint Block',
        description:
          'Publish an independently verified pre-break block height signed off by archive nodes, explorers, and community auditors.',
        tradeoffNote: 'Creates a deterministic trust anchor while rolling back only post-exploit noise.',
        deltas: { networkSecurity: 16, userAdoption: 10, migrationProgress: 14, systemCompatibility: 8 },
        tags: ['coordinated', 'checkpointed'],
        vulnerabilityResolved: 'Ambiguity over canonical pre-break chain history',
      },
      {
        id: 'no-checkpoint',
        label: 'Skip Hard Checkpointing',
        description:
          'Allow nodes to follow longest-chain rules dynamically until the replacement hash activates.',
        tradeoffNote: 'Maintains pure rule neutrality, leaves the pre-upgrade chain vulnerable to spoofed PoW reorgs.',
        deltas: { networkSecurity: -16, userAdoption: -6, migrationProgress: 4, systemCompatibility: 8 },
        tags: ['vulnerable'],
        vulnerabilityAdded: 'Unanchored history open to spoofed PoW reorgs',
      },
      {
        id: 'deep-rollback',
        label: 'Aggressive 7-Day Deep Rollback',
        description:
          'Rewind the ledger a full week prior to the public disclosure to eliminate any possibility of covert pre-exploitation.',
        tradeoffNote: 'Maximizes certainty against stealth exploits, reverses a week of legitimate commerce.',
        deltas: { networkSecurity: 10, userAdoption: -16, migrationProgress: 8, systemCompatibility: -6 },
        tags: ['fragmenting'],
        vulnerabilityAdded: 'Severe economic dispute over reversed honest transactions',
      },
    ],
  },
  {
    id: 'hash-selection',
    index: 3,
    category: 'Replacement Primitive',
    prompt: 'Select the replacement cryptographic hash architecture for the upgraded protocol.',
    context:
      'SHA-256 uses a Merkle–Damgård construction. Selecting a structurally independent construction prevents shared-family cryptanalytic failures.',
    options: [
      {
        id: 'sha3-agile',
        label: 'SHA-3 (Keccak-256) + Agility Envelope',
        description:
          'Adopt NIST-standardized sponge construction SHA3-256 wrapped in a versioned cryptographic agility header for future swaps.',
        tradeoffNote: 'Structural independence from SHA-2, broad hardware/standards support, future-proof agility.',
        deltas: { networkSecurity: 18, userAdoption: 12, migrationProgress: 14, systemCompatibility: 10 },
        tags: ['agile', 'coordinated'],
        vulnerabilityResolved: 'Algorithm lock-in and SHA-2 family shared weaknesses',
      },
      {
        id: 'blake3-speed',
        label: 'BLAKE3 High-Throughput Tree Hash',
        description:
          'Adopt BLAKE3 for fast parallel verification and native Merkle-tree structure, prioritizing throughput.',
        tradeoffNote: 'Exceptional software verification speed, requires broader ecosystem standardization and auditing.',
        deltas: { networkSecurity: 14, userAdoption: 8, migrationProgress: 12, systemCompatibility: 6 },
        tags: ['modern-hash'],
        vulnerabilityResolved: 'SHA-2 structural collision and preimage flaws',
      },
      {
        id: 'sha512-trunc',
        label: 'Quick Swap to SHA-512 (Same Family)',
        description:
          'Switch to SHA-512/256 to minimize code changes across legacy libraries and existing SHA-2 hardware pipelines.',
        tradeoffNote: 'Fastest short-term drop-in compatibility, retains structural proximity to the compromised SHA-2 family.',
        deltas: { networkSecurity: -8, userAdoption: 4, migrationProgress: 10, systemCompatibility: 14 },
        tags: ['vulnerable'],
        vulnerabilityAdded: 'Shared SHA-2 family cryptanalytic exposure remains',
      },
    ],
  },
  {
    id: 'protocol-upgrade',
    index: 4,
    category: 'Protocol Upgrade Mechanism',
    prompt: 'How do you roll out the consensus protocol upgrade across the global network?',
    context:
      'Every full node, miner, and library must converge on identical block validation rules to avoid a permanent chain split.',
    options: [
      {
        id: 'flag-day-hardfork',
        label: 'Predetermined Transition Block Height',
        description:
          'Schedule a clear activation height with public testnets, open reference implementations, and dual-validation grace checks.',
        tradeoffNote: 'Requires disciplined lead time, achieves clean consensus convergence.',
        deltas: { networkSecurity: 14, userAdoption: 14, migrationProgress: 16, systemCompatibility: 10 },
        tags: ['coordinated', 'agile'],
      },
      {
        id: 'emergency-push',
        label: 'Immediate Uncoordinated Hotfix',
        description:
          'Release a mandatory breaking binary within 24 hours without multi-client review or exchange staging.',
        tradeoffNote: 'Rapid deployment, high risk of implementation bugs and rival minority chains.',
        deltas: { networkSecurity: 4, userAdoption: -14, migrationProgress: 8, systemCompatibility: -12 },
        tags: ['fragmenting'],
        vulnerabilityAdded: 'Client consensus divergence and split-chain replay risk',
      },
      {
        id: 'optional-softfork',
        label: 'Opt-In Hybrid Extension Only',
        description:
          'Leave legacy SHA-256 block headers active indefinitely while adding optional SHA-3 side commitments.',
        tradeoffNote: 'Preserves old nodes, leaves the core Proof-of-Work and legacy headers exposed.',
        deltas: { networkSecurity: -14, userAdoption: 2, migrationProgress: -4, systemCompatibility: 12 },
        tags: ['vulnerable'],
        vulnerabilityAdded: 'Legacy SHA-256 consensus surface left permanently active',
      },
    ],
  },
  {
    id: 'wallet-migration',
    index: 5,
    category: 'Wallet & Key Transition',
    prompt: 'How should wallets migrate users to upgraded hash-committed addresses and future post-quantum readiness?',
    context:
      'Millions of hardware wallets, multisig vaults, and cold-storage setups rely on SHA-256 inside derivation and script commitments.',
    options: [
      {
        id: 'guided-sweep-pqc',
        label: 'Guided Dual-Verification Sweep + PQC Path',
        description:
          'Ship deterministic wallet firmware updates with guided UTXO migration wizards and optional FIPS 204/205 hybrid readiness.',
        tradeoffNote: 'Balances strong security with realistic hardware-wallet upgrade timelines.',
        deltas: { networkSecurity: 14, userAdoption: 14, migrationProgress: 14, systemCompatibility: 10 },
        tags: ['coordinated', 'agile'],
      },
      {
        id: 'mandatory-sunset',
        label: 'Abrupt 30-Day Legacy Output Freeze',
        description:
          'Invalidate all unmigrated outputs after 30 days to force rapid cleanup of legacy SHA-256 script hashes.',
        tradeoffNote: 'Eliminates legacy attack surface quickly, locks out cold-storage holders and triggers revolt.',
        deltas: { networkSecurity: 6, userAdoption: -20, migrationProgress: 10, systemCompatibility: -14 },
        tags: ['fragmenting'],
        vulnerabilityAdded: 'Mass user lockout and competing recovery forks',
      },
      {
        id: 'passive-migration',
        label: 'Indefinite Passive Migration',
        description:
          'Allow legacy SHA-256 P2SH/HTLC scripts to remain spendable forever with no deprecation timeline.',
        tradeoffNote: 'Zero friction for dormant wallets, leaves legacy hash-locked funds perpetually vulnerable.',
        deltas: { networkSecurity: -10, userAdoption: 6, migrationProgress: -6, systemCompatibility: 12 },
        tags: ['vulnerable'],
        vulnerabilityAdded: 'Unmigrated P2SH & hash-locked contracts remain exploitable',
      },
    ],
  },
  {
    id: 'ecosystem-coordination',
    index: 6,
    category: 'Stakeholder Coordination',
    prompt: 'How do you coordinate miners, exchanges, core maintainers, and independent full-node operators?',
    context:
      'Hash-function replacement obsoletes SHA-256 ASIC hardware overnight and requires synchronized infrastructure updates.',
    options: [
      {
        id: 'open-consortium',
        label: 'Transparent Multi-Stakeholder Readiness Gate',
        description:
          'Publish live public readiness telemetry across full nodes, exchanges, wallet vendors, and new PoW hardware/GPU miners before activation.',
        tradeoffNote: 'Takes disciplined coordination, avoids unilateral capture and maximizes single-chain unity.',
        deltas: { networkSecurity: 12, userAdoption: 16, migrationProgress: 14, systemCompatibility: 12 },
        tags: ['coordinated'],
      },
      {
        id: 'miner-dictated',
        label: 'Closed Mining Pool Steering Committee',
        description:
          'Coordinate exclusively with top mining pools to select an ASIC-friendly tweak without full-node or user sign-off.',
        tradeoffNote: 'Keeps existing miners happy, triggers a user-activated resistance fork.',
        deltas: { networkSecurity: -6, userAdoption: -18, migrationProgress: 6, systemCompatibility: -6 },
        tags: ['fragmenting'],
        vulnerabilityAdded: 'Loss of decentralization trust and competing user-activated fork',
      },
      {
        id: 'ad-hoc',
        label: 'Decentralized Ad-Hoc Signaling Only',
        description:
          'Publish code patches without a shared readiness dashboard or exchange/custodian migration checklist.',
        tradeoffNote: 'Minimizes central coordination, causes uneven deployment and prolonged partial outage.',
        deltas: { networkSecurity: -4, userAdoption: -6, migrationProgress: -6, systemCompatibility: -4 },
        tags: ['vulnerable'],
        vulnerabilityAdded: 'Uneven node & exchange upgrade coverage',
      },
    ],
  },
  {
    id: 'history-preservation',
    index: 7,
    category: 'Historical Blockchain Preservation',
    prompt: 'How should historical blocks prior to the break be preserved so attackers cannot substitute fake old blocks?',
    context:
      'Satoshi Nakamoto noted in June 2010 that merely switching hashes forward isn’t enough if old blocks can be substituted with colliding data.',
    options: [
      {
        id: 'rehash-commit',
        label: 'Rehash & Commit Trusted History (Satoshi Model)',
        description:
          'Compute a new cryptographic Merkle commitment over all trusted pre-break block headers using the replacement hash and embed it in the upgrade block.',
        tradeoffNote: 'Preserves full auditability and defeats historical block substitution completely.',
        deltas: { networkSecurity: 16, userAdoption: 12, migrationProgress: 14, systemCompatibility: 10 },
        tags: ['coordinated', 'agile', 'rehashed'],
        vulnerabilityResolved: 'Historical block substitution under compromised SHA-256 headers',
      },
      {
        id: 'utxo-snapshot-only',
        label: 'Discard History — Commit UTXO State Only',
        description:
          'Snapshot current unspent balances at the checkpoint block into a fresh genesis block and drop pre-break header verification.',
        tradeoffNote: 'Fast sync for new nodes, sacrifices full-history auditability and breaks legacy explorers.',
        deltas: { networkSecurity: 8, userAdoption: 2, migrationProgress: 12, systemCompatibility: -8 },
        tags: ['pruned'],
      },
      {
        id: 'keep-legacy-headers',
        label: 'Leave Legacy SHA-256 Headers Unanchored',
        description:
          'Switch only new blocks to the replacement hash while continuing to verify pre-fork history solely via SHA-256.',
        tradeoffNote: 'Zero historical re-indexing overhead, allows attackers to construct alternate pre-fork blocks matching legacy hashes.',
        deltas: { networkSecurity: -16, userAdoption: -4, migrationProgress: -6, systemCompatibility: 10 },
        tags: ['vulnerable'],
        vulnerabilityAdded: 'Historical chain open to colliding block substitution',
      },
    ],
  },
];

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

/**
 * Pure deterministic evaluator for the Interactive Disaster Decision Simulator.
 * Takes selected option IDs keyed by step ID and computes dashboard telemetry,
 * remaining vulnerabilities, and one of four hypothetical endings once all 7 steps are chosen.
 */
export function evaluateDecisionState(
  choices: Record<string, string>,
): DecisionSimulationResult {
  // Baseline crisis starting point right after hypothetical SHA-256 compromise
  let networkSecurity = 18;
  let userAdoption = 42;
  let migrationProgress = 8;
  let systemCompatibility = 38;

  const selectedOptions = DECISION_STEPS.map((step) => {
    const selectedId = choices[step.id];
    const option = step.options.find((o) => o.id === selectedId);
    return { step, option };
  }).filter((item): item is { step: DecisionStep; option: NonNullable<typeof item.option> } =>
    Boolean(item.option),
  );

  const tagCounts: Record<string, number> = {};
  const vulnerabilities = new Set<string>([
    'Compromised SHA-256 Proof-of-Work & commitment layer',
    'Unanchored pre-break blockchain history',
  ]);

  for (const { option } of selectedOptions) {
    networkSecurity += option.deltas.networkSecurity;
    userAdoption += option.deltas.userAdoption;
    migrationProgress += option.deltas.migrationProgress;
    systemCompatibility += option.deltas.systemCompatibility;

    for (const tag of option.tags) {
      tagCounts[tag] = (tagCounts[tag] ?? 0) + 1;
    }

    if (option.vulnerabilityAdded) {
      vulnerabilities.add(option.vulnerabilityAdded);
    }
    if (option.vulnerabilityResolved) {
      vulnerabilities.delete('Compromised SHA-256 Proof-of-Work & commitment layer');
    }
    if (option.id === 'rehash-commit') {
      vulnerabilities.delete('Unanchored pre-break blockchain history');
    }
  }

  networkSecurity = clamp(networkSecurity);
  userAdoption = clamp(userAdoption);
  migrationProgress = clamp(migrationProgress);
  systemCompatibility = clamp(systemCompatibility);

  const completedCount = selectedOptions.length;
  const totalSteps = DECISION_STEPS.length;

  let statusLevel: SecurityState = 'compromised';
  let recoveryStatus = 'Active Cryptographic Crisis';

  if (completedCount === 0) {
    statusLevel = 'compromised';
    recoveryStatus = 'Awaiting Architect Decisions (Crisis Active)';
  } else if (networkSecurity >= 78 && userAdoption >= 70 && migrationProgress >= 75) {
    statusLevel = 'secure';
    recoveryStatus = 'Recovery Converging';
  } else if (networkSecurity >= 50 && userAdoption >= 45) {
    statusLevel = 'warning';
    recoveryStatus = 'Stabilizing with Residual Trade-offs';
  } else {
    statusLevel = 'compromised';
    recoveryStatus = 'High Risk — Consensus Under Strain';
  }

  let ending: DecisionSimulationResult['ending'] = null;

  if (completedCount === totalSteps) {
    const fragmentingCount = tagCounts['fragmenting'] ?? 0;
    const vulnerableCount = tagCounts['vulnerable'] ?? 0;
    const agileCount = tagCounts['agile'] ?? 0;
    const hasRehash = (tagCounts['rehashed'] ?? 0) > 0;

    let endingId: DecisionEndingId;

    if (
      networkSecurity >= 88 &&
      userAdoption >= 80 &&
      migrationProgress >= 85 &&
      agileCount >= 3 &&
      hasRehash &&
      vulnerableCount === 0
    ) {
      endingId = 'ENDING_D';
    } else if (
      fragmentingCount >= 2 &&
      fragmentingCount >= vulnerableCount
    ) {
      endingId = 'ENDING_B';
    } else if (
      vulnerableCount >= 2 ||
      networkSecurity < 64 ||
      migrationProgress < 65
    ) {
      endingId = 'ENDING_C';
    } else if (userAdoption < 55) {
      endingId = 'ENDING_B';
    } else {
      endingId = 'ENDING_A';
    }

    const endingsMap: Record<
      DecisionEndingId,
      NonNullable<DecisionSimulationResult['ending']>
    > = {
      ENDING_D: {
        id: 'ENDING_D',
        title: 'Ending D: Recovery with a New Cryptographic Foundation',
        subtitle: 'Hypothetical Outcome — Resilient, Agile Architecture Achieved',
        summary:
          'Through disciplined containment, an audited pre-break checkpoint, full historical re-commitment, and a versioned SHA-3 cryptographic agility framework with post-quantum wallet paths, the ecosystem emerges stronger than before the break.',
        statusLevel: 'secure',
        keyTakeaways: [
          'Historical blockchain integrity was preserved by re-committing pre-break headers under the new hash.',
          'Versioned cryptographic agility eliminates single-algorithm lock-in for future decades.',
          'Multi-stakeholder readiness prevented a permanent chain split.',
        ],
      },
      ENDING_A: {
        id: 'ENDING_A',
        title: 'Ending A: Successful Coordinated Migration',
        subtitle: 'Hypothetical Outcome — Single Canonical Network Preserved',
        summary:
          'Miners, full nodes, exchanges, and wallet maintainers converged on a new hash algorithm at the scheduled transition height. Temporary settlement pauses prevented contagion, and digital trust was restored with minimal fragmentation.',
        statusLevel: 'secure',
        keyTakeaways: [
          'Coordinated activation avoided catastrophic double-spends and competing forks.',
          'Core consensus and user adoption recovered cleanly after transition friction.',
          'Further work remains to standardize long-term cryptographic agility across all clients.',
        ],
      },
      ENDING_B: {
        id: 'ENDING_B',
        title: 'Ending B: Network Fragmentation',
        subtitle: 'Hypothetical Outcome — Competing Chains and Fractured Trust',
        summary:
          'Aggressive unilateral interventions, abrupt wallet lockouts, or poor stakeholder alignment fractured social consensus. Multiple competing forks now claim historical legitimacy, splitting liquidity, developer focus, and user trust.',
        statusLevel: 'warning',
        keyTakeaways: [
          'Cryptography alone cannot resolve a crisis without aligned social and ecosystem consensus.',
          'Rushed breaking changes alienated node operators and cold-storage users.',
          'Competing chains increase replay risks and weaken combined Proof-of-Work security.',
        ],
      },
      ENDING_C: {
        id: 'ENDING_C',
        title: 'Ending C: Incomplete Migration and Continued Vulnerabilities',
        subtitle: 'Hypothetical Outcome — Unresolved Attack Surface Persists',
        summary:
          'Compatibility-first compromises left legacy SHA-256 structures, weak same-family hashes, or unanchored historical headers exposed. Attackers continue exploiting unmigrated scripts and reorg vectors while confidence erodes.',
        statusLevel: 'compromised',
        keyTakeaways: [
          'Leaving legacy compromised primitives active indefinitely undermines the entire upgrade.',
          'Unanchored pre-break headers remain vulnerable to historical substitution.',
          'A second, more disruptive hard fork will now be unavoidable.',
        ],
      },
    };

    ending = endingsMap[endingId];
    statusLevel = ending.statusLevel;
    recoveryStatus = ending.title;
  }

  return {
    completedCount,
    totalSteps,
    networkSecurity,
    userAdoption,
    migrationProgress,
    systemCompatibility,
    recoveryStatus,
    statusLevel,
    remainingVulnerabilities: Array.from(vulnerabilities),
    ending,
  };
}
