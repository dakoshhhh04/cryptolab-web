import { describe, expect, it } from 'vitest';
import { createGenesisBlock, mineBlock, validateChain } from '../src/crypto/blockchain';
import { analyzePassword, calculateEntropy, generateSecurePassword } from '../src/crypto/password';
import {
  computeBitDiffPercent,
  decryptAesGcm,
  encryptAesGcm,
  sha256Hex,
} from '../src/crypto/webCrypto';

describe('Password Lab', () => {
  it('computes entropy and flags weak common patterns', () => {
    expect(calculateEntropy('')).toBe(0);
    expect(calculateEntropy('Abc123!@#XYZ')).toBeGreaterThan(70);

    const weak = analyzePassword('password123');
    expect(weak.checks.noCommonPattern).toBe(false);
    expect(weak.score).toBeLessThanOrEqual(2);
  });

  it('generates passwords matching requested length', () => {
    const pwd = generateSecurePassword({
      length: 20,
      upper: true,
      lower: true,
      digits: true,
      symbols: false,
    });
    expect(pwd).toHaveLength(20);
    expect(/^[a-zA-Z0-9]+$/.test(pwd)).toBe(true);
  });
});

describe('Web Crypto AES-GCM & Hashing', () => {
  it('computes standard SHA-256 vector and avalanche bit diff', async () => {
    const h1 = await sha256Hex('hello');
    expect(h1).toBe('2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824');

    const h2 = await sha256Hex('hellp');
    const diff = computeBitDiffPercent(h1, h2);
    expect(diff).toBeGreaterThan(30);
  });

  it('encrypts and decrypts with AES-GCM and rejects wrong passphrase', async () => {
    const token = await encryptAesGcm('secret message', 'my-pass');
    const plain = await decryptAesGcm(token, 'my-pass');
    expect(plain).toBe('secret message');

    await expect(decryptAesGcm(token, 'wrong-pass')).rejects.toThrow();
  });
});

describe('Mini Blockchain', () => {
  it('mines blocks with leading zeros and detects tampering', async () => {
    const b0 = await createGenesisBlock(2);
    const b1 = await mineBlock(1, 'tx-1', b0.hash, 2);
    const b2 = await mineBlock(2, 'tx-2', b1.hash, 2);

    expect(b0.hash.startsWith('00')).toBe(true);
    expect(b1.hash.startsWith('00')).toBe(true);

    const ok = await validateChain([b0, b1, b2], 2);
    expect(ok.valid).toBe(true);

    // Tamper block 1 data without re-mining
    const tampered = [b0, { ...b1, data: 'tx-hacked' }, b2];
    const bad = await validateChain(tampered, 2);
    expect(bad.valid).toBe(false);
    expect(bad.blockResults[0].isValid).toBe(true);
    expect(bad.blockResults[1].isValid).toBe(false);
    expect(bad.blockResults[2].isValid).toBe(false);
  });
});
