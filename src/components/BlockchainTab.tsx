import { useEffect, useState } from 'react';
import {
  Block,
  BlockValidation,
  createGenesisBlock,
  mineBlock,
  validateChain,
} from '../crypto/blockchain';

export function BlockchainTab() {
  const [difficulty, setDifficulty] = useState(2);
  const [chain, setChain] = useState<Block[]>([]);
  const [results, setResults] = useState<BlockValidation[]>([]);
  const [chainValid, setChainValid] = useState(true);
  const [newData, setNewData] = useState('Alice -> Bob: 25 AITU');
  const [mining, setMining] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const b0 = await createGenesisBlock(2);
      const b1 = await mineBlock(1, 'Bob -> Charlie: 10 AITU', b0.hash, 2);
      if (active) setChain([b0, b1]);
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (chain.length === 0) return;
    let active = true;
    validateChain(chain, difficulty).then((res) => {
      if (!active) return;
      setChainValid(res.valid);
      setResults(res.blockResults);
    });
    return () => {
      active = false;
    };
  }, [chain, difficulty]);

  async function handleAddBlock() {
    if (!newData.trim() || chain.length === 0) return;
    setMining(true);
    try {
      const prev = chain[chain.length - 1];
      const next = await mineBlock(chain.length, newData.trim(), prev.hash, difficulty);
      setChain((c) => [...c, next]);
      setNewData('');
    } finally {
      setMining(false);
    }
  }

  function handleTamperData(index: number, value: string) {
    setChain((prev) =>
      prev.map((block) => (block.index === index ? { ...block, data: value } : block))
    );
  }

  async function handleRemine(index: number) {
    setMining(true);
    try {
      const updated = [...chain];
      for (let i = index; i < updated.length; i++) {
        const prevHash = i === 0 ? '0'.repeat(64) : updated[i - 1].hash;
        updated[i] = await mineBlock(
          updated[i].index,
          updated[i].data,
          prevHash,
          difficulty,
          updated[i].timestamp
        );
      }
      setChain(updated);
    } finally {
      setMining(false);
    }
  }

  return (
    <div className="blockchain-wrap">
      <section className="card chain-controls">
        <div className="chain-status">
          <h2>Mini Proof-of-Work Blockchain</h2>
          <span className={`chain-badge ${chainValid ? 'valid' : 'invalid'}`}>
            {chainValid ? 'Chain Valid' : 'Chain Tampered / Broken'}
          </span>
        </div>

        <div className="chain-actions">
          <label className="inline-field">
            <span>Difficulty (leading zeros)</span>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(Number(e.target.value))}
              disabled={mining}
            >
              <option value={1}>1 (0...)</option>
              <option value={2}>2 (00...)</option>
              <option value={3}>3 (000...)</option>
            </select>
          </label>

          <input
            type="text"
            value={newData}
            onChange={(e) => setNewData(e.target.value)}
            placeholder="Transaction payload..."
          />

          <button type="button" className="btn btn-primary" disabled={mining} onClick={handleAddBlock}>
            {mining ? 'Mining...' : 'Mine & Add Block'}
          </button>
        </div>
      </section>

      <div className="blocks-grid">
        {chain.map((block, idx) => {
          const status = results[idx];
          const isValid = status ? status.isValid : true;
          return (
            <article key={block.index} className={`block-card ${isValid ? 'valid' : 'invalid'}`}>
              <div className="block-head">
                <strong>Block #{block.index}</strong>
                <span>Nonce: {block.nonce}</span>
              </div>

              <label className="field">
                <span>Data (edit to simulate tampering)</span>
                <textarea
                  rows={2}
                  value={block.data}
                  onChange={(e) => handleTamperData(block.index, e.target.value)}
                />
              </label>

              <div className="hash-meta">
                <span>Prev Hash</span>
                <code>{block.previousHash}</code>
              </div>

              <div className="hash-meta">
                <span>Block Hash</span>
                <code>{block.hash}</code>
              </div>

              {!isValid && (
                <button
                  type="button"
                  className="btn"
                  disabled={mining}
                  onClick={() => handleRemine(block.index)}
                >
                  Re-mine from Block #{block.index}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
