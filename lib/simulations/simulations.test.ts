import test from 'node:test';
import assert from 'node:assert/strict';
import { BITCOIN_SCENARIOS, getBitcoinScenario } from './bitcoin';
import { DECISION_STEPS, evaluateDecisionState } from './decisions';

test('Bitcoin simulator provides 5 distinct scenarios separating SHA-256 and secp256k1', () => {
  assert.equal(BITCOIN_SCENARIOS.length, 5);

  const quantum = getBitcoinScenario('quantum-ecdsa');
  const miningNode = quantum.nodes.find((n) => n.id === 'mining');
  const walletNode = quantum.nodes.find((n) => n.id === 'wallet');
  assert.equal(miningNode?.status, 'secure');
  assert.equal(walletNode?.status, 'compromised');

  const preimage = getBitcoinScenario('sha256-preimage');
  assert.equal(preimage.nodes.find((n) => n.id === 'mining')?.status, 'compromised');
});

test('Decision simulator produces all 4 distinct hypothetical endings', () => {
  assert.equal(DECISION_STEPS.length, 7);

  // Ending D: Resilient, agile cryptographic foundation
  const endingD = evaluateDecisionState({
    containment: 'coordinated-pause',
    checkpoint: 'verified-checkpoint',
    'hash-selection': 'sha3-agile',
    'protocol-upgrade': 'flag-day-hardfork',
    'wallet-migration': 'guided-sweep-pqc',
    'ecosystem-coordination': 'open-consortium',
    'history-preservation': 'rehash-commit',
  });
  assert.equal(endingD.ending?.id, 'ENDING_D');
  assert.equal(endingD.statusLevel, 'secure');

  // Ending A: Successful coordinated migration (e.g. BLAKE3 + UTXO snapshot)
  const endingA = evaluateDecisionState({
    containment: 'coordinated-pause',
    checkpoint: 'verified-checkpoint',
    'hash-selection': 'blake3-speed',
    'protocol-upgrade': 'flag-day-hardfork',
    'wallet-migration': 'guided-sweep-pqc',
    'ecosystem-coordination': 'open-consortium',
    'history-preservation': 'utxo-snapshot-only',
  });
  assert.equal(endingA.ending?.id, 'ENDING_A');

  // Ending B: Network fragmentation
  const endingB = evaluateDecisionState({
    containment: 'full-blackout',
    checkpoint: 'deep-rollback',
    'hash-selection': 'sha3-agile',
    'protocol-upgrade': 'emergency-push',
    'wallet-migration': 'mandatory-sunset',
    'ecosystem-coordination': 'miner-dictated',
    'history-preservation': 'rehash-commit',
  });
  assert.equal(endingB.ending?.id, 'ENDING_B');

  // Ending C: Incomplete migration and continued vulnerabilities
  const endingC = evaluateDecisionState({
    containment: 'stay-open',
    checkpoint: 'no-checkpoint',
    'hash-selection': 'sha512-trunc',
    'protocol-upgrade': 'optional-softfork',
    'wallet-migration': 'passive-migration',
    'ecosystem-coordination': 'ad-hoc',
    'history-preservation': 'keep-legacy-headers',
  });
  assert.equal(endingC.ending?.id, 'ENDING_C');
  assert.equal(endingC.statusLevel, 'compromised');
});
