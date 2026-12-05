import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeSha256WebCrypto,
  compareDigests,
  hexToBinary,
  traceSha256Pipeline,
  computeAlternativeHashes,
} from './sha256';

test('Web Crypto SHA-256 matches FIPS 180-4 test vectors', async () => {
  const emptyHash = await computeSha256WebCrypto('');
  assert.equal(
    emptyHash,
    'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
  );

  const helloHash = await computeSha256WebCrypto('hello');
  assert.equal(
    helloHash,
    '2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824',
  );
});

test('FIPS 180-4 step-by-step pipeline trace matches Web Crypto bit-for-bit', async () => {
  const samples = ['', 'hello', 'Hello', 'The quick brown fox jumps over the lazy dog', 'a'.repeat(120)];
  for (const sample of samples) {
    const webCryptoDigest = await computeSha256WebCrypto(sample);
    const trace = traceSha256Pipeline(sample);
    assert.equal(trace.finalDigestHex, webCryptoDigest, `Mismatch for input "${sample}"`);
    assert.equal(trace.rounds.length, 64);
    assert.equal(trace.scheduleWordsHex.length, 64);
    assert.equal(trace.paddedBitLength % 512, 0);
  }
});

test('Avalanche comparison between "hello" and "Hello" exhibits ~50% bit flip', async () => {
  const hashA = await computeSha256WebCrypto('hello');
  const hashB = await computeSha256WebCrypto('Hello');
  const comparison = compareDigests(hashA, hashB);

  assert.equal(comparison.totalBits, 256);
  assert.equal(hexToBinary(hashA).length, 256);
  assert.ok(comparison.differingBits > 95 && comparison.differingBits < 165);
  assert.ok(comparison.avalanchePercent > 35 && comparison.avalanchePercent < 65);
});

test('Alternative replacement hashes (SHA3-256 and BLAKE3) produce 64-char hex digests', () => {
  const alt = computeAlternativeHashes('hello');
  assert.equal(alt.sha3_256.length, 64);
  assert.equal(alt.blake3.length, 64);
  assert.equal(
    alt.sha3_256,
    '3338be694f50c5f338814986cdf0686453a888b84f424d792af4b9202398f392',
  );
});
