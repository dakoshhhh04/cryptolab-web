import { useState } from 'react';
import { analyzePassword, generateSecurePassword } from '../crypto/password';

export function PasswordTab() {
  const [password, setPassword] = useState('AstanaIT#2026');
  const [show, setShow] = useState(false);

  const [genLength, setGenLength] = useState(16);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [copied, setCopied] = useState(false);

  const analysis = analyzePassword(password);

  function handleGenerate() {
    const next = generateSecurePassword({
      length: genLength,
      upper,
      lower,
      digits,
      symbols,
    });
    setPassword(next);
    setCopied(false);
  }

  async function handleCopy() {
    if (!password) return;
    await navigator.clipboard.writeText(password);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="tab-grid">
      <section className="card">
        <h2>Password Entropy Analyzer</h2>
        <p className="hint">Calculates charset entropy ($L \times \log_2 N$) and estimates brute-force resistance.</p>

        <div className="input-row">
          <input
            type={show ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Type a password to analyze..."
            aria-label="Password to analyze"
          />
          <button type="button" className="btn" onClick={() => setShow((s) => !s)}>
            {show ? 'Hide' : 'Show'}
          </button>
          <button type="button" className="btn" onClick={handleCopy}>
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>

        <div className="strength-meter">
          <div className={`strength-fill score-${analysis.score}`} style={{ width: `${analysis.score * 25}%` }} />
        </div>

        <div className="metrics-row">
          <div><span>Rating</span><strong>{analysis.label}</strong></div>
          <div><span>Entropy</span><strong>{analysis.entropyBits} bits</strong></div>
          <div><span>Est. Crack Time</span><strong>{analysis.crackTime}</strong></div>
          <div><span>Length</span><strong>{analysis.length} chars</strong></div>
        </div>

        <ul className="checklist">
          <li className={analysis.checks.minLength ? 'ok' : 'warn'}>At least 12 characters</li>
          <li className={analysis.checks.hasUpper ? 'ok' : 'warn'}>Uppercase letters (A–Z)</li>
          <li className={analysis.checks.hasLower ? 'ok' : 'warn'}>Lowercase letters (a–z)</li>
          <li className={analysis.checks.hasDigit ? 'ok' : 'warn'}>Numbers (0–9)</li>
          <li className={analysis.checks.hasSymbol ? 'ok' : 'warn'}>Special symbols (!@#$...)</li>
          <li className={analysis.checks.noCommonPattern ? 'ok' : 'warn'}>No common dictionary patterns</li>
        </ul>
      </section>

      <section className="card">
        <h2>CSPRNG Password Generator</h2>
        <p className="hint">Uses <code>crypto.getRandomValues()</code> for cryptographically strong randomness.</p>

        <label className="range-field">
          <span>Length: <strong>{genLength}</strong></span>
          <input
            type="range"
            min={8}
            max={40}
            value={genLength}
            onChange={(e) => setGenLength(Number(e.target.value))}
          />
        </label>

        <div className="checkbox-grid">
          <label><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} /> Uppercase</label>
          <label><input type="checkbox" checked={lower} onChange={(e) => setLower(e.target.checked)} /> Lowercase</label>
          <label><input type="checkbox" checked={digits} onChange={(e) => setDigits(e.target.checked)} /> Digits</label>
          <label><input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} /> Symbols</label>
        </div>

        <button type="button" className="btn btn-primary" onClick={handleGenerate}>
          Generate Secure Password
        </button>
      </section>
    </div>
  );
}
