import type { EpistemicCategory, ResearchReference } from '@/types/simulation';

export const EPISTEMIC_LEGEND: readonly {
  id: EpistemicCategory;
  label: string;
  description: string;
}[] = [
  {
    id: 'established-fact',
    label: 'Established Cryptographic Fact',
    description: 'Published standards, mathematical proofs, and peer-reviewed specifications.',
  },
  {
    id: 'theoretical-model',
    label: 'Theoretical Attack Model',
    description: 'Asymptotic quantum or classical cryptanalytic bounds without practical current breaks against full SHA-256.',
  },
  {
    id: 'historical-proposal',
    label: 'Historical Proposal',
    description: 'Documented early Bitcoin design commentary from primary archival sources.',
  },
  {
    id: 'current-bitcoin-proposal',
    label: 'Current Bitcoin Specification',
    description: 'Active Bitcoin Improvement Proposals (BIPs) and protocol documentation.',
  },
  {
    id: 'hypothetical-simulation',
    label: 'Hypothetical Simulation Assumption',
    description: 'Interactive educational modeling built in this lab to illustrate disaster mechanics and trade-offs.',
  },
];

export const RESEARCH_REFERENCES: readonly ResearchReference[] = [
  {
    id: 'bitcoin-whitepaper',
    title: 'Bitcoin: A Peer-to-Peer Electronic Cash System',
    author: 'Satoshi Nakamoto',
    year: '2008',
    category: 'established-fact',
    categoryLabel: 'Established Cryptographic Fact',
    summary:
      'Original architectural paper introducing hash-based Proof-of-Work (SHA-256), timestamped block chains, Merkle trees, and digital signature chains.',
    url: 'https://bitcoin.org/bitcoin.pdf',
    citationNote: 'Sections 2–4 & 7: Transactions, Timestamp Server, Proof-of-Work, and Reclaiming Disk Space.',
  },
  {
    id: 'satoshi-2010-sha256',
    title: 'BitcoinTalk Thread: "SHA-256" (June 14, 2010)',
    author: 'Satoshi Nakamoto (BitcoinTalk Archive)',
    year: '2010',
    category: 'historical-proposal',
    categoryLabel: 'Historical Proposal',
    summary:
      'Satoshi’s documented June 14, 2010 response outlining how the network could agree on the last honest block state, introduce a transition block height if weakening is gradual, and commit historical blocks under a new hash function.',
    url: 'https://satoshi.nakamotoinstitute.org/posts/bitcointalk/126/',
    citationNote: 'Primary source archive of BitcoinTalk topic #191, post #1585 (June 14, 2010). Does not endorse modern NIST PQC standards.',
  },
  {
    id: 'nist-fips-180-4',
    title: 'FIPS PUB 180-4: Secure Hash Standard (SHS)',
    author: 'National Institute of Standards and Technology (NIST)',
    year: '2015',
    category: 'established-fact',
    categoryLabel: 'Established Cryptographic Fact',
    summary:
      'Formal specification of SHA-256 including message padding, 64-word message scheduling, initial hash constants, and 64-round compression function.',
    url: 'https://csrc.nist.gov/pubs/fips/180-4/upd1/final',
    citationNote: 'Basis for the interactive SHA-256 pipeline implementation in this laboratory.',
  },
  {
    id: 'nist-fips-203',
    title: 'FIPS 203: Module-Lattice-Based Key-Encapsulation Mechanism Standard (ML-KEM)',
    author: 'NIST Post-Quantum Cryptography Standardization',
    year: '2024',
    category: 'established-fact',
    categoryLabel: 'Established Cryptographic Fact',
    summary:
      'Finalized NIST post-quantum standard derived from CRYSTALS-Kyber for general key establishment (not digital signatures).',
    url: 'https://csrc.nist.gov/pubs/fips/203/final',
    citationNote: 'Published August 13, 2024. Protects TLS and encrypted communications against harvest-now-decrypt-later threats.',
  },
  {
    id: 'nist-fips-204',
    title: 'FIPS 204: Module-Lattice-Based Digital Signature Standard (ML-DSA)',
    author: 'NIST Post-Quantum Cryptography Standardization',
    year: '2024',
    category: 'established-fact',
    categoryLabel: 'Established Cryptographic Fact',
    summary:
      'Finalized NIST primary post-quantum digital signature standard derived from CRYSTALS-Dilithium, offering balanced key/signature sizes and fast verification.',
    url: 'https://csrc.nist.gov/pubs/fips/204/final',
    citationNote: 'Published August 13, 2024. Primary NIST-recommended post-quantum digital signature algorithm.',
  },
  {
    id: 'nist-fips-205',
    title: 'FIPS 205: Stateless Hash-Based Digital Signature Standard (SLH-DSA)',
    author: 'NIST Post-Quantum Cryptography Standardization',
    year: '2024',
    category: 'established-fact',
    categoryLabel: 'Established Cryptographic Fact',
    summary:
      'Finalized NIST stateless hash-based digital signature standard derived from SPHINCS+, relying conservatively on hash function security with larger signature sizes.',
    url: 'https://csrc.nist.gov/pubs/fips/205/final',
    citationNote: 'Published August 13, 2024. Serves as a conservative non-lattice backup signature standard.',
  },
  {
    id: 'bip-340',
    title: 'BIP-340: Schnorr Signatures for secp256k1',
    author: 'Pieter Wuille, Jonas Nick, Tim Ruffing',
    year: '2020',
    category: 'current-bitcoin-proposal',
    categoryLabel: 'Current Bitcoin Specification',
    summary:
      'Specification for 64-byte Schnorr signatures over secp256k1 activated via Taproot (BIP-341), separating Bitcoin’s elliptic-curve transaction authorization from SHA-256 Proof-of-Work.',
    url: 'https://github.com/bitcoin/bips/blob/master/bip-0340.mediawiki',
    citationNote: 'Active Bitcoin consensus specification demonstrating how Bitcoin uses secp256k1 alongside SHA-256.',
  },
  {
    id: 'bitcoin-dev-docs',
    title: 'Bitcoin Developer Reference: Block Headers, Transactions & Scripts',
    author: 'Bitcoin Core & Developer Community',
    year: 'Ongoing',
    category: 'current-bitcoin-proposal',
    categoryLabel: 'Current Bitcoin Specification',
    summary:
      'Technical reference detailing double-SHA-256 block headers, Merkle tree construction, P2WPKH/P2TR outputs, and full-node consensus verification.',
    url: 'https://developer.bitcoin.org/reference/',
    citationNote: 'Authoritative engineering reference for Bitcoin protocol primitives.',
  },
  {
    id: 'grover-1996',
    title: 'A Fast Quantum Mechanical Algorithm for Database Search',
    author: 'Lov K. Grover (STOC 1996)',
    year: '1996',
    category: 'theoretical-model',
    categoryLabel: 'Theoretical Attack Model',
    summary:
      'Establishes the O(√N) quadratic quantum speedup for unstructured search, reducing generic 256-bit hash preimage search from ~2^256 classical steps to ~2^128 quantum oracle queries.',
    url: 'https://arxiv.org/abs/quant-ph/9605043',
    citationNote: '2^128 sequential quantum queries remains astronomically impractical even on future fault-tolerant quantum hardware.',
  },
  {
    id: 'shor-1994',
    title: 'Polynomial-Time Algorithms for Prime Factorization and Discrete Logarithms on a Quantum Computer',
    author: 'Peter W. Shor (SIAM J. Comput.)',
    year: '1997',
    category: 'theoretical-model',
    categoryLabel: 'Theoretical Attack Model',
    summary:
      'Demonstrates exponential quantum speedup for factoring and discrete logarithms—the actual threat to RSA and elliptic-curve cryptography (secp256k1), distinct from hash functions.',
    url: 'https://arxiv.org/abs/quant-ph/9508027',
    citationNote: 'Explains why quantum cryptanalysis threatens ECDSA/Schnorr far more severely than SHA-256.',
  },
  {
    id: 'rfc-9106-argon2',
    title: 'RFC 9106: Argon2 Memory-Hard Function for Password Hashing and Proof-of-Work Applications',
    author: 'Alex Biryukov, Daniel Dinu, Dmitry Khovratovich, Simon Josefsson (IETF)',
    year: '2021',
    category: 'established-fact',
    categoryLabel: 'Established Cryptographic Fact',
    summary:
      'IETF specification defining Argon2id, the modern memory-hard password hashing standard recommended over unsalted or fast hashes like SHA-256.',
    url: 'https://datatracker.ietf.org/doc/html/rfc9106',
    citationNote: 'Implemented locally in the Password Security Laboratory via @noble/hashes.',
  },
  {
    id: 'simulation-assumptions',
    title: 'Hypothetical Crisis Model & Decision Scoring Assumptions',
    author: 'WHAT IF SHA-256 BREAKS? Interactive Lab',
    year: 'Simulation',
    category: 'hypothetical-simulation',
    categoryLabel: 'Hypothetical Simulation Assumption',
    summary:
      'All disaster countdown timers, brute-force crack demos on short strings, Bitcoin crisis toggles, and 7-step architect decision scores are educational hypothetical models—SHA-256 has no known practical preimage or collision break today.',
    url: '#decision-simulator',
    citationNote: 'Explicitly distinguishes real cryptographic standards from interactive educational simulation mechanics.',
  },
];
