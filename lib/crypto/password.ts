import { argon2idAsync } from '@noble/hashes/argon2.js';
import { bytesToHex, randomBytes } from '@noble/hashes/utils.js';
import type { PasswordAnalysis } from '@/types/simulation';

/**
 * Small built-in educational dictionary of commonly leaked weak sample passwords.
 * Used strictly for local demonstration in the Password Security Laboratory.
 */
export const SAMPLE_DICTIONARY: readonly string[] = [
  '123456',
  'password',
  '12345678',
  'qwerty',
  'abc123',
  'monkey',
  'letmein',
  'dragon',
  '111111',
  'baseball',
  'iloveyou',
  'trustno1',
  'sunshine',
  'master',
  'welcome',
  'shadow',
  'ashley',
  'football',
  'admin',
  'admin123',
  'password1',
  'password123',
  'P@ssw0rd',
  'bitcoin',
  'satoshi',
  'crypto',
  'qwerty123',
  'hello123',
  'summer2024',
  'winter2025',
  'changeme',
  'secret',
  'test1234',
  'guest',
  'root',
  'pass123',
  '000000',
  'superman',
  'hunter2',
  'correcthorse',
];

function formatDurationFromSeconds(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds > 1e24) {
    return '> 10^16 years (exceeds age of universe)';
  }
  if (seconds < 0.001) return '< 1 millisecond';
  if (seconds < 1) return `${Math.round(seconds * 1000)} milliseconds`;
  if (seconds < 60) return `${seconds.toFixed(1)} seconds`;
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} minutes`;
  if (seconds < 86400) return `${(seconds / 3600).toFixed(1)} hours`;
  if (seconds < 86400 * 365.25) return `${(seconds / 86400).toFixed(1)} days`;
  const years = seconds / (86400 * 365.25);
  if (years < 1_000) return `${years.toFixed(1)} years`;
  if (years < 1_000_000) return `${(years / 1_000).toFixed(1)}k years`;
  if (years < 1_000_000_000) return `${(years / 1_000_000).toFixed(1)}M years`;
  const exp = Math.floor(Math.log10(years));
  return `~10^${exp} years`;
}

/**
 * Analyzes a sample password locally for charset breadth, theoretical entropy,
 * sample dictionary presence, and comparative cracking estimates.
 */
export function analyzePasswordStrength(password: string): PasswordAnalysis {
  const length = password.length;
  const lowercase = /[a-z]/.test(password);
  const uppercase = /[A-Z]/.test(password);
  const digits = /[0-9]/.test(password);
  const symbols = /[^a-zA-Z0-9]/.test(password);

  let charsetSize = 0;
  if (lowercase) charsetSize += 26;
  if (uppercase) charsetSize += 26;
  if (digits) charsetSize += 10;
  if (symbols) charsetSize += 33;

  const entropyBits =
    length > 0 && charsetSize > 0
      ? Number((length * Math.log2(charsetSize)).toFixed(1))
      : 0;

  const searchSpaceLog10 =
    length > 0 && charsetSize > 0
      ? Number((length * Math.log10(charsetSize)).toFixed(2))
      : 0;

  const inSampleDictionary = SAMPLE_DICTIONARY.some(
    (entry) => entry.toLowerCase() === password.toLowerCase(),
  );

  // Average exhaustive search tries half the keyspace (2^(entropy - 1))
  // Plain SHA-256 on modern multi-GPU cracking rig: ~100 billion (10^11) guesses/sec
  // Memory-hard salted Argon2id (64 MiB, t=3): ~1,000 guesses/sec on high-end cluster
  const sha256Seconds =
    entropyBits === 0
      ? 0
      : inSampleDictionary
        ? 0.0001
        : Math.pow(2, Math.max(0, entropyBits - 1)) / 1e11;

  const argon2Seconds =
    entropyBits === 0
      ? 0
      : inSampleDictionary
        ? 0.04
        : Math.pow(2, Math.max(0, entropyBits - 1)) / 1e3;

  let rating: PasswordAnalysis['rating'] = 'Critical';
  let ratingState: PasswordAnalysis['ratingState'] = 'compromised';

  if (inSampleDictionary || entropyBits < 36) {
    rating = 'Critical';
    ratingState = 'compromised';
  } else if (entropyBits < 56) {
    rating = 'Weak';
    ratingState = 'warning';
  } else if (entropyBits < 80) {
    rating = 'Moderate';
    ratingState = 'warning';
  } else {
    rating = 'Strong';
    ratingState = 'secure';
  }

  return {
    length,
    charsetSize,
    entropyBits,
    searchSpaceLog10,
    inSampleDictionary,
    rating,
    ratingState,
    estimatedSha256GpuCrack: formatDurationFromSeconds(sha256Seconds),
    estimatedArgon2idCrack: formatDurationFromSeconds(argon2Seconds),
    characterClasses: {
      lowercase,
      uppercase,
      digits,
      symbols,
    },
  };
}

export function generateSaltHex(byteLength = 16): string {
  return bytesToHex(randomBytes(byteLength));
}

/**
 * Executes a real local RFC 9106 Argon2id derivation via @noble/hashes.
 * Uses browser-safe memory cost (default 8 MiB, 2 iterations) so the UI remains responsive
 * while demonstrating real memory-hard wall-clock latency vs near-instant SHA-256.
 */
export async function deriveArgon2idSample(
  password: string,
  saltHex: string,
  opts: { mKiB?: number; t?: number; p?: number } = {},
): Promise<{ derivedHex: string; encodedString: string; durationMs: number }> {
  const m = opts.mKiB ?? 8192; // 8 MiB interactive demo budget
  const t = opts.t ?? 2;
  const p = opts.p ?? 1;

  const start = performance.now();
  const derived = await argon2idAsync(password, saltHex, {
    m,
    t,
    p,
    dkLen: 32,
    asyncTick: 10,
  });
  const durationMs = Number((performance.now() - start).toFixed(1));
  const derivedHex = bytesToHex(derived);
  const encodedString = `$argon2id$v=19$m=${m},t=${t},p=${p}$${saltHex.slice(0, 22)}$${derivedHex.slice(0, 43)}`;

  return { derivedHex, encodedString, durationMs };
}

export interface PasswordKdfSpec {
  id: string;
  name: string;
  memoryHard: boolean;
  builtInSalt: boolean;
  gpuResistance: string;
  recommendedForPasswords: boolean;
  typicalLatencyMs: number;
  summary: string;
}

export const PASSWORD_KDF_COMPARISON: readonly PasswordKdfSpec[] = [
  {
    id: 'sha256',
    name: 'Plain SHA-256',
    memoryHard: false,
    builtInSalt: false,
    gpuResistance: 'Very Low (~100B H/s on GPUs)',
    recommendedForPasswords: false,
    typicalLatencyMs: 0.001,
    summary:
      'Designed for maximum speed in hashing files and blocks. Unsuitable for password storage because attackers can test billions of guesses per second on GPUs and ASICs.',
  },
  {
    id: 'bcrypt',
    name: 'bcrypt',
    memoryHard: false,
    builtInSalt: true,
    gpuResistance: 'Moderate (4 KiB state, Blowfish key schedule)',
    recommendedForPasswords: true,
    typicalLatencyMs: 120,
    summary:
      'Battle-tested password hashing with configurable cost factor and built-in salting, though constrained to 4 KiB memory and a 72-byte input limit.',
  },
  {
    id: 'scrypt',
    name: 'scrypt',
    memoryHard: true,
    builtInSalt: true,
    gpuResistance: 'High (configurable RAM + CPU work)',
    recommendedForPasswords: true,
    typicalLatencyMs: 180,
    summary:
      'Introduces sequential memory-hard operations that drastically raise the hardware cost of custom ASIC and GPU cracking arrays.',
  },
  {
    id: 'argon2id',
    name: 'Argon2id (RFC 9106)',
    memoryHard: true,
    builtInSalt: true,
    gpuResistance: 'Highest (hybrid side-channel + GPU/ASIC resistance)',
    recommendedForPasswords: true,
    typicalLatencyMs: 250,
    summary:
      'Winner of the Password Hashing Competition and OWASP default recommendation. Combines data-independent and data-dependent memory access to resist both GPUs and side-channel attacks.',
  },
];
