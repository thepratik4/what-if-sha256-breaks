import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePasswordStrength,
  deriveArgon2idSample,
  generateSaltHex,
} from './password';

test('Weak dictionary password is flagged as Critical', () => {
  const analysis = analyzePasswordStrength('password123');
  assert.equal(analysis.inSampleDictionary, true);
  assert.equal(analysis.rating, 'Critical');
  assert.equal(analysis.ratingState, 'compromised');
});

test('Long high-entropy sample passphrase is rated Strong', () => {
  const analysis = analyzePasswordStrength('c4v3rn-Qu4ntum!92#Lattice');
  assert.equal(analysis.inSampleDictionary, false);
  assert.equal(analysis.rating, 'Strong');
  assert.equal(analysis.ratingState, 'secure');
  assert.ok(analysis.entropyBits > 100);
});

test('Local RFC 9106 Argon2id derives distinct digests for distinct salts', async () => {
  const saltA = generateSaltHex(16);
  const saltB = generateSaltHex(16);
  assert.notEqual(saltA, saltB);

  const resA = await deriveArgon2idSample('sample-pass', saltA, { mKiB: 256, t: 1, p: 1 });
  const resB = await deriveArgon2idSample('sample-pass', saltB, { mKiB: 256, t: 1, p: 1 });

  assert.equal(resA.derivedHex.length, 64);
  assert.equal(resB.derivedHex.length, 64);
  assert.notEqual(resA.derivedHex, resB.derivedHex);
  assert.ok(resA.encodedString.startsWith('$argon2id$'));
});
