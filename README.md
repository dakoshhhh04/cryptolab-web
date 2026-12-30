# CryptoLab Web

Interactive browser security & blockchain playground built with **React + TypeScript** and the native **Web Crypto API** (`crypto.subtle`).

> Built to apply concepts from *Information Security Fundamentals* and *Blockchain Technologies 1*.

## Modules
1. **Password Lab (`src/crypto/password.ts`)**: Shannon-style charset entropy calculation, crack-time estimation, security checklist, and `crypto.getRandomValues` password generator.
2. **AES-GCM & Hashing (`src/crypto/webCrypto.ts`)**: PBKDF2 (100,000 iterations) key derivation + AES-GCM authenticated encryption/decryption, plus live SHA-256 / SHA-512 hashing with an **Avalanche Effect** bit-difference comparator.
3. **Mini Blockchain (`src/crypto/blockchain.ts`)**: Proof-of-Work block mining (`nonce` search for leading zeros) and live chain validation that highlights how tampering with any block invalidates downstream blocks.

## Getting Started

```bash
npm install
npm run dev
```

## Build & Tests

```bash
npm run build
npm test
```
