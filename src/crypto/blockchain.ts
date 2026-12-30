import { sha256Hex } from './webCrypto';

export interface Block {
  index: number;
  timestamp: string;
  data: string;
  previousHash: string;
  nonce: number;
  hash: string;
}

export interface BlockValidation {
  index: number;
  hashMatches: boolean;
  prevHashMatches: boolean;
  meetsDifficulty: boolean;
  isValid: boolean;
}

export async function computeBlockHash(
  block: Omit<Block, 'hash'>
): Promise<string> {
  const payload = `${block.index}|${block.timestamp}|${block.data}|${block.previousHash}|${block.nonce}`;
  return sha256Hex(payload);
}

export async function mineBlock(
  index: number,
  data: string,
  previousHash: string,
  difficulty = 2,
  timestamp = new Date().toISOString()
): Promise<Block> {
  const prefix = '0'.repeat(Math.max(1, Math.min(4, difficulty)));
  let nonce = 0;

  while (true) {
    const candidate = { index, timestamp, data, previousHash, nonce };
    const hash = await computeBlockHash(candidate);
    if (hash.startsWith(prefix)) {
      return { ...candidate, hash };
    }
    nonce++;
  }
}

export async function createGenesisBlock(difficulty = 2): Promise<Block> {
  return mineBlock(0, 'Genesis Block — CryptoLab Chain', '0'.repeat(64), difficulty);
}

export async function validateChain(
  chain: Block[],
  difficulty = 2
): Promise<{ valid: boolean; blockResults: BlockValidation[] }> {
  const prefix = '0'.repeat(Math.max(1, Math.min(4, difficulty)));
  const blockResults: BlockValidation[] = [];
  let chainBroken = false;

  for (let i = 0; i < chain.length; i++) {
    const current = chain[i];
    const expectedHash = await computeBlockHash({
      index: current.index,
      timestamp: current.timestamp,
      data: current.data,
      previousHash: current.previousHash,
      nonce: current.nonce,
    });

    const hashMatches = current.hash === expectedHash;
    const prevHashMatches = i === 0 ? true : current.previousHash === chain[i - 1].hash;
    const meetsDifficulty = current.hash.startsWith(prefix);

    const isValid = !chainBroken && hashMatches && prevHashMatches && meetsDifficulty;
    if (!isValid) chainBroken = true;

    blockResults.push({
      index: current.index,
      hashMatches,
      prevHashMatches,
      meetsDifficulty,
      isValid,
    });
  }

  return {
    valid: blockResults.every((r) => r.isValid),
    blockResults,
  };
}
