import { useState } from 'react';
import { BlockchainTab } from './components/BlockchainTab';
import { CipherTab } from './components/CipherTab';
import { PasswordTab } from './components/PasswordTab';

type TabId = 'password' | 'cipher' | 'blockchain';

export function App() {
  const [tab, setTab] = useState<TabId>('password');

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>CryptoLab Web</h1>
          <p className="subtitle">Web Crypto API · Entropy &amp; AES-GCM · Proof-of-Work Blockchain</p>
        </div>

        <nav className="tabs" aria-label="Security modules">
          <button
            type="button"
            className={`tab-btn ${tab === 'password' ? 'active' : ''}`}
            onClick={() => setTab('password')}
          >
            Password Lab
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'cipher' ? 'active' : ''}`}
            onClick={() => setTab('cipher')}
          >
            AES-GCM &amp; Hashing
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === 'blockchain' ? 'active' : ''}`}
            onClick={() => setTab('blockchain')}
          >
            Mini Blockchain
          </button>
        </nav>
      </header>

      <main className="main">
        {tab === 'password' && <PasswordTab />}
        {tab === 'cipher' && <CipherTab />}
        {tab === 'blockchain' && <BlockchainTab />}
      </main>
    </div>
  );
}

export default App;
