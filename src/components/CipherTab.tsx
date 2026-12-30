import { useEffect, useState } from 'react';
import {
  computeBitDiffPercent,
  decryptAesGcm,
  encryptAesGcm,
  sha256Hex,
  sha512Hex,
} from '../crypto/webCrypto';

export function CipherTab() {
  const [plaintext, setPlaintext] = useState('Confidential student project payload');
  const [passphrase, setPassphrase] = useState('aitu-sec-lab');
  const [ciphertext, setCiphertext] = useState('');
  const [decrypted, setDecrypted] = useState('');
  const [cipherError, setCipherError] = useState<string | null>(null);

  const [inputA, setInputA] = useState('hello world');
  const [inputB, setInputB] = useState('hello world!');
  const [algo, setAlgo] = useState<'SHA-256' | 'SHA-512'>('SHA-256');
  const [hashA, setHashA] = useState('');
  const [hashB, setHashB] = useState('');

  useEffect(() => {
    let active = true;
    const fn = algo === 'SHA-256' ? sha256Hex : sha512Hex;
    Promise.all([fn(inputA), fn(inputB)]).then(([a, b]) => {
      if (!active) return;
      setHashA(a);
      setHashB(b);
    });
    return () => {
      active = false;
    };
  }, [inputA, inputB, algo]);

  async function handleEncrypt() {
    setCipherError(null);
    setDecrypted('');
    try {
      const token = await encryptAesGcm(plaintext, passphrase);
      setCiphertext(token);
    } catch (err) {
      setCipherError(err instanceof Error ? err.message : 'Encryption failed');
    }
  }

  async function handleDecrypt() {
    setCipherError(null);
    try {
      const plain = await decryptAesGcm(ciphertext, passphrase);
      setDecrypted(plain);
    } catch {
      setDecrypted('');
      setCipherError('Decryption failed: wrong passphrase or corrupted ciphertext.');
    }
  }

  const bitDiff = computeBitDiffPercent(hashA, hashB);

  return (
    <div className="tab-grid">
      <section className="card">
        <h2>AES-256-GCM Authenticated Encryption</h2>
        <p className="hint">Derives key with PBKDF2 (100k iterations, random 16B salt + 12B IV).</p>

        <label className="field">
          <span>Passphrase</span>
          <input
            type="text"
            value={passphrase}
            onChange={(e) => setPassphrase(e.target.value)}
            placeholder="Secret passphrase"
          />
        </label>

        <label className="field">
          <span>Plaintext</span>
          <textarea
            rows={3}
            value={plaintext}
            onChange={(e) => setPlaintext(e.target.value)}
          />
        </label>

        <div className="btn-row">
          <button type="button" className="btn btn-primary" onClick={handleEncrypt}>
            Encrypt
          </button>
          <button type="button" className="btn" disabled={!ciphertext} onClick={handleDecrypt}>
            Decrypt
          </button>
        </div>

        <label className="field">
          <span>Ciphertext Token (Base64 JSON)</span>
          <textarea
            rows={3}
            className="mono"
            value={ciphertext}
            onChange={(e) => setCiphertext(e.target.value)}
            placeholder="Encrypted token appears here..."
          />
        </label>

        {cipherError && <p className="error-msg">{cipherError}</p>}
        {decrypted && (
          <div className="result-box">
            <span>Decrypted Output:</span>
            <strong>{decrypted}</strong>
          </div>
        )}
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Hashing &amp; Avalanche Effect</h2>
          <select value={algo} onChange={(e) => setAlgo(e.target.value as 'SHA-256' | 'SHA-512')}>
            <option value="SHA-256">SHA-256</option>
            <option value="SHA-512">SHA-512</option>
          </select>
        </div>
        <p className="hint">Change 1 character between Input A and Input B to observe ~50% bit diffusion.</p>

        <label className="field">
          <span>Input A</span>
          <input type="text" value={inputA} onChange={(e) => setInputA(e.target.value)} />
        </label>
        <code className="hash-box">{hashA}</code>

        <label className="field">
          <span>Input B</span>
          <input type="text" value={inputB} onChange={(e) => setInputB(e.target.value)} />
        </label>
        <code className="hash-box">{hashB}</code>

        <div className="result-box">
          <span>Avalanche Bit Difference:</span>
          <strong>{bitDiff}% bits flipped</strong>
        </div>
      </section>
    </div>
  );
}
