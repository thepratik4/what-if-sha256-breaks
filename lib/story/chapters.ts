export interface StoryChapter {
  index: number; // 0..7
  number: string; // '01'..'08'
  id: string;
  title: string;
  epistemicLabel: string;
  infoHeading: string;
  infoPoints: readonly string[];
}

export const STORY_CHAPTERS: readonly StoryChapter[] = [
  {
    index: 0,
    number: '01',
    id: 'digital-world',
    title: 'THE DIGITAL WORLD',
    epistemicLabel: 'Fictional Hypothetical Scenario',
    infoHeading: 'Where SHA-256 Anchors Modern Infrastructure',
    infoPoints: [
      'SHA-256 (NIST FIPS 180-4) produces a fixed 256-bit fingerprint used across TLS web certificates, Git commit integrity, software signing, and Bitcoin Proof-of-Work.',
      'This interactive documentary explores a hypothetical failure—SHA-256 has no known practical preimage or collision break today.',
    ],
  },
  {
    index: 1,
    number: '02',
    id: 'invisible-foundation',
    title: 'THE INVISIBLE FOUNDATION',
    epistemicLabel: 'Established Fact · Web Crypto API',
    infoHeading: 'How SHA-256 Processes Any Input',
    infoPoints: [
      'Input bytes are UTF-8 encoded, padded to 512-bit blocks, expanded into a 64-word schedule, and mixed across 64 non-linear compression rounds.',
      'The output is always 256 bits (64 hexadecimal characters), deterministic, and practically impossible to invert (~2^256 classical search space).',
    ],
  },
  {
    index: 2,
    number: '03',
    id: 'avalanche-effect',
    title: 'THE AVALANCHE EFFECT',
    epistemicLabel: 'Established Fact · Live Bitwise Diff',
    infoHeading: 'Why a Single Bit Flip Scrambles Half the Digest',
    infoPoints: [
      'Ideal cryptographic diffusion flips roughly 50% of all 256 output bits whenever even one input bit changes—eliminating any similarity clue for attackers.',
      'Changing "hello" to "Hello" alters a single ASCII bit (0x68 → 0x48) yet flips 125 of 256 output bits (48.83%).',
    ],
  },
  {
    index: 3,
    number: '04',
    id: 'the-break',
    title: 'THE BREAK',
    epistemicLabel: 'Hypothetical Cryptographic Failure',
    infoHeading: 'Three Distinct Attack Models',
    infoPoints: [
      'Collision: Finding any M1 ≠ M2 with the same digest (~2^128 classical birthday bound). Threatens commitments and certificates.',
      'Preimage: Reversing a fixed digest (~2^256 classical bound). Threatens Proof-of-Work and hash locks.',
      'Quantum (Grover): Reduces unstructured preimage search quadratically to ~2^128 quantum queries—still vastly impractical today, and distinct from Shor’s attack on elliptic curves.',
    ],
  },
  {
    index: 4,
    number: '05',
    id: 'your-passwords',
    title: 'YOUR PASSWORDS',
    epistemicLabel: 'Local Browser Calculation Only',
    infoHeading: 'Why Fast Hashes Fail Password Storage',
    infoPoints: [
      'Even unbroken SHA-256 runs at ~100 billion guesses/second on multi-GPU rigs. Unsalted hashes also expose reused passwords identically.',
      'RFC 9106 Argon2id attaches unique random salts and demands megabytes of RAM per guess, neutralizing GPU and ASIC cracking farms.',
      'All sample tests run strictly inside your browser; never enter real passwords.',
    ],
  },
  {
    index: 5,
    number: '06',
    id: 'bitcoin-under-attack',
    title: 'BITCOIN UNDER ATTACK',
    epistemicLabel: 'Hypothetical Crisis · Primitive Separation',
    infoHeading: 'SHA-256 vs. secp256k1 Elliptic-Curve Signatures',
    infoPoints: [
      'Bitcoin separates hashing (SHA-256 for Proof-of-Work, block linkage, Merkle trees, txids) from spend authorization (secp256k1 ECDSA and BIP-340 Schnorr signatures).',
      'Breaking SHA-256 breaks mining difficulty or commitments—it does NOT automatically derive private keys.',
      'Conversely, a fault-tolerant quantum computer running Shor’s algorithm threatens exposed secp256k1 public keys while leaving SHA-256 Proof-of-Work intact.',
    ],
  },
  {
    index: 6,
    number: '07',
    id: 'satoshi-recovery',
    title: "SATOSHI'S RECOVERY IDEA",
    epistemicLabel: 'Historical Proposal · June 14, 2010',
    infoHeading: 'What Satoshi Nakamoto Actually Proposed in 2010',
    infoPoints: [
      'On June 14, 2010 (BitcoinTalk topic #191, post #1585), Satoshi wrote that if SHA-256 broke, the network could agree on the honest chain before the break, lock it in, and continue with a new hash function.',
      'If weakening were gradual, nodes could switch at a predetermined future block height and commit old blocks under the new hash to stop historical substitution.',
      'Historical distinction: This 2010 hash-replacement outline is NOT a modern NIST post-quantum signature migration specification.',
    ],
  },
  {
    index: 7,
    number: '08',
    id: 'the-future',
    title: 'THE FUTURE',
    epistemicLabel: 'NIST Standards · Cryptographic Agility',
    infoHeading: 'Modern Replacement Primitives (2024+)',
    infoPoints: [
      'SHA3-256 (FIPS 202) provides a Keccak sponge construction structurally independent from SHA-2.',
      'ML-DSA (FIPS 204) and SLH-DSA (FIPS 205) standardize post-quantum digital signatures, while ML-KEM (FIPS 203) secures key establishment.',
      'Long-term resilience depends on cryptographic agility—versioned protocols able to migrate before trust collapses.',
    ],
  },
];

export const TOTAL_CHAPTERS = STORY_CHAPTERS.length;

export function clampChapterIndex(index: number): number {
  if (!Number.isFinite(index)) return 0;
  return Math.max(0, Math.min(TOTAL_CHAPTERS - 1, Math.trunc(index)));
}

export function nextChapterIndex(current: number): number {
  return clampChapterIndex(current + 1);
}

export function prevChapterIndex(current: number): number {
  return clampChapterIndex(current - 1);
}

/**
 * Parses an optional URL ?screen=1..8 query parameter (1-indexed) into a safe 0-indexed chapter.
 */
export function parseInitialScreenParam(raw?: string | null): number {
  if (!raw) return 0;
  const parsed = Number.parseInt(raw, 10);
  if (Number.isNaN(parsed)) return 0;
  return clampChapterIndex(parsed - 1);
}

/**
 * Determines whether a keyboard event originates inside an editable text field
 * so arrow keys / spacebar do not accidentally advance scenes while typing.
 */
export function isEditableTarget(tagName?: string | null, isContentEditable?: boolean): boolean {
  if (isContentEditable) return true;
  if (!tagName) return false;
  const upper = tagName.toUpperCase();
  return upper === 'INPUT' || upper === 'TEXTAREA' || upper === 'SELECT';
}
