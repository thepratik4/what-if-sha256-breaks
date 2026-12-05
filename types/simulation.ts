export type SecurityState = 'secure' | 'warning' | 'compromised';

export interface DigestComparison {
  hexA: string;
  hexB: string;
  binaryA: string;
  binaryB: string;
  differingBits: number;
  totalBits: number;
  avalanchePercent: number;
  bitDiffMask: boolean[];
  hexDiffMask: boolean[];
}

export interface Sha256RoundSnapshot {
  round: number;
  wHex: string;
  kHex: string;
  a: string;
  b: string;
  c: string;
  d: string;
  e: string;
  f: string;
  g: string;
  h: string;
}

export interface Sha256PipelineTrace {
  input: string;
  utf8BytesHex: string[];
  originalBitLength: number;
  paddedBitLength: number;
  blockCount: number;
  paddedFirstBlockHex: string;
  scheduleWordsHex: string[];
  initialHashHex: string[];
  rounds: Sha256RoundSnapshot[];
  finalDigestHex: string;
}

export interface PasswordAnalysis {
  length: number;
  charsetSize: number;
  entropyBits: number;
  searchSpaceLog10: number;
  inSampleDictionary: boolean;
  rating: 'Critical' | 'Weak' | 'Moderate' | 'Strong';
  ratingState: SecurityState;
  estimatedSha256GpuCrack: string;
  estimatedArgon2idCrack: string;
  characterClasses: {
    lowercase: boolean;
    uppercase: boolean;
    digits: boolean;
    symbols: boolean;
  };
}

export type BitcoinScenarioId =
  | 'sha256-collision'
  | 'sha256-preimage'
  | 'sha256-weakened'
  | 'quantum-ecdsa'
  | 'dual-compromise';

export type BitcoinNodeKind =
  | 'mining'
  | 'full-node'
  | 'wallet'
  | 'exchange'
  | 'transactions'
  | 'blocks'
  | 'merkle';

export interface BitcoinNodeAssessment {
  id: BitcoinNodeKind;
  label: string;
  primitive: 'SHA-256' | 'secp256k1 (ECDSA/Schnorr)' | 'Both Primitives';
  status: SecurityState;
  statusLabel: string;
  summary: string;
}

export interface BitcoinScenario {
  id: BitcoinScenarioId;
  code: string;
  title: string;
  shortTitle: string;
  severity: SecurityState;
  severityLabel: string;
  affectedPrimitives: string[];
  unaffectedPrimitives: string[];
  summary: string;
  attackerCapabilities: string[];
  whatRemainsSecure: string[];
  requiredChanges: string[];
  nodes: BitcoinNodeAssessment[];
}

export type DecisionEndingId =
  | 'ENDING_A'
  | 'ENDING_B'
  | 'ENDING_C'
  | 'ENDING_D';

export interface DecisionOption {
  id: string;
  label: string;
  description: string;
  tradeoffNote: string;
  deltas: {
    networkSecurity: number;
    userAdoption: number;
    migrationProgress: number;
    systemCompatibility: number;
  };
  tags: string[];
  vulnerabilityAdded?: string;
  vulnerabilityResolved?: string;
}

export interface DecisionStep {
  id: string;
  index: number;
  category: string;
  prompt: string;
  context: string;
  options: DecisionOption[];
}

export interface DecisionSimulationResult {
  completedCount: number;
  totalSteps: number;
  networkSecurity: number;
  userAdoption: number;
  migrationProgress: number;
  systemCompatibility: number;
  recoveryStatus: string;
  statusLevel: SecurityState;
  remainingVulnerabilities: string[];
  ending: {
    id: DecisionEndingId;
    title: string;
    subtitle: string;
    summary: string;
    statusLevel: SecurityState;
    keyTakeaways: string[];
  } | null;
}

export type EpistemicCategory =
  | 'established-fact'
  | 'theoretical-model'
  | 'historical-proposal'
  | 'current-bitcoin-proposal'
  | 'hypothetical-simulation';

export interface ResearchReference {
  id: string;
  title: string;
  author: string;
  year: string;
  category: EpistemicCategory;
  categoryLabel: string;
  summary: string;
  url: string;
  citationNote: string;
}
