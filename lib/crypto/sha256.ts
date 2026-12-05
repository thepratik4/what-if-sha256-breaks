import { sha3_256 } from '@noble/hashes/sha3.js';
import { blake3 } from '@noble/hashes/blake3.js';
import { bytesToHex, utf8ToBytes } from '@noble/hashes/utils.js';
import type {
  DigestComparison,
  Sha256PipelineTrace,
  Sha256RoundSnapshot,
} from '@/types/simulation';

// FIPS 180-4 SHA-256 initial hash values (first 32 bits of fractional parts of square roots of first 8 primes)
const H_INIT = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
  0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
];

// FIPS 180-4 SHA-256 round constants (first 32 bits of fractional parts of cube roots of first 64 primes)
const K_CONSTANTS = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

function rotr(x: number, n: number): number {
  return (x >>> n) | (x << (32 - n));
}

function toHex32(n: number): string {
  return (n >>> 0).toString(16).padStart(8, '0');
}

/**
 * Computes an authentic SHA-256 digest using the standard Web Crypto API.
 */
export async function computeSha256WebCrypto(input: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hashBuffer = await globalThis.crypto.subtle.digest('SHA-256', data);
  const bytes = new Uint8Array(hashBuffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

/**
 * Converts a 64-character hexadecimal string into its 256-bit binary representation.
 */
export function hexToBinary(hex: string): string {
  const normalized = hex.trim().toLowerCase();
  let binary = '';
  for (let i = 0; i < normalized.length; i++) {
    const nibble = parseInt(normalized[i], 16);
    if (Number.isNaN(nibble)) {
      binary += '0000';
    } else {
      binary += nibble.toString(2).padStart(4, '0');
    }
  }
  return binary;
}

/**
 * Compares two 64-char SHA-256 hexadecimal digests bit-by-bit and quantifies the avalanche effect.
 */
export function compareDigests(hexA: string, hexB: string): DigestComparison {
  const cleanA = hexA.toLowerCase().padStart(64, '0').slice(0, 64);
  const cleanB = hexB.toLowerCase().padStart(64, '0').slice(0, 64);
  const binaryA = hexToBinary(cleanA);
  const binaryB = hexToBinary(cleanB);

  const totalBits = 256;
  const bitDiffMask: boolean[] = new Array(totalBits);
  let differingBits = 0;

  for (let i = 0; i < totalBits; i++) {
    const diff = binaryA[i] !== binaryB[i];
    bitDiffMask[i] = diff;
    if (diff) differingBits++;
  }

  const hexDiffMask: boolean[] = new Array(64);
  for (let i = 0; i < 64; i++) {
    hexDiffMask[i] = cleanA[i] !== cleanB[i];
  }

  const avalanchePercent = Number(((differingBits / totalBits) * 100).toFixed(2));

  return {
    hexA: cleanA,
    hexB: cleanB,
    binaryA,
    binaryB,
    differingBits,
    totalBits,
    avalanchePercent,
    bitDiffMask,
    hexDiffMask,
  };
}

/**
 * Performs a technically accurate FIPS 180-4 SHA-256 execution trace so visitors
 * can inspect padding, the 64-word schedule W[0..63], all 64 compression rounds,
 * and final digest construction.
 */
export function traceSha256Pipeline(input: string): Sha256PipelineTrace {
  const utf8 = new TextEncoder().encode(input);
  const originalBitLength = utf8.length * 8;

  // Message padding: append 0x80, then zeros until length ≡ 448 (mod 512), then 64-bit big-endian bit length
  const paddedByteLen = Math.ceil((utf8.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedByteLen);
  padded.set(utf8);
  padded[utf8.length] = 0x80;

  const view = new DataView(padded.buffer);
  const highBits = Math.floor(originalBitLength / 0x100000000);
  const lowBits = originalBitLength >>> 0;
  view.setUint32(paddedByteLen - 8, highBits, false);
  view.setUint32(paddedByteLen - 4, lowBits, false);

  const blockCount = paddedByteLen / 64;
  const H = [...H_INIT];

  let capturedSchedule: string[] = [];
  let capturedRounds: Sha256RoundSnapshot[] = [];

  for (let blockIndex = 0; blockIndex < blockCount; blockIndex++) {
    const blockOffset = blockIndex * 64;
    const W = new Uint32Array(64);

    for (let t = 0; t < 16; t++) {
      W[t] = view.getUint32(blockOffset + t * 4, false);
    }

    for (let t = 16; t < 64; t++) {
      const s0 = rotr(W[t - 15], 7) ^ rotr(W[t - 15], 18) ^ (W[t - 15] >>> 3);
      const s1 = rotr(W[t - 2], 17) ^ rotr(W[t - 2], 19) ^ (W[t - 2] >>> 10);
      W[t] = (W[t - 16] + s0 + W[t - 7] + s1) >>> 0;
    }

    let a = H[0];
    let b = H[1];
    let c = H[2];
    let d = H[3];
    let e = H[4];
    let f = H[5];
    let g = H[6];
    let h = H[7];

    const roundSnapshots: Sha256RoundSnapshot[] = [];

    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K_CONSTANTS[t] + W[t]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;

      if (blockIndex === blockCount - 1) {
        roundSnapshots.push({
          round: t,
          wHex: toHex32(W[t]),
          kHex: toHex32(K_CONSTANTS[t]),
          a: toHex32(a),
          b: toHex32(b),
          c: toHex32(c),
          d: toHex32(d),
          e: toHex32(e),
          f: toHex32(f),
          g: toHex32(g),
          h: toHex32(h),
        });
      }
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;

    if (blockIndex === blockCount - 1) {
      capturedSchedule = Array.from(W, (w) => toHex32(w));
      capturedRounds = roundSnapshots;
    }
  }

  const paddedFirstBlockHex = Array.from(padded.slice(0, 64))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return {
    input,
    utf8BytesHex: Array.from(utf8).map((b) => b.toString(16).padStart(2, '0')),
    originalBitLength,
    paddedBitLength: paddedByteLen * 8,
    blockCount,
    paddedFirstBlockHex,
    scheduleWordsHex: capturedSchedule,
    initialHashHex: H_INIT.map(toHex32),
    rounds: capturedRounds,
    finalDigestHex: H.map(toHex32).join(''),
  };
}

/**
 * Computes alternative modern 256-bit cryptographic hashes (SHA3-256 and BLAKE3)
 * locally to demonstrate cryptographic agility and replacement primitives.
 */
export function computeAlternativeHashes(input: string): {
  sha3_256: string;
  blake3: string;
} {
  const bytes = utf8ToBytes(input);
  return {
    sha3_256: bytesToHex(sha3_256(bytes)),
    blake3: bytesToHex(blake3(bytes)),
  };
}
