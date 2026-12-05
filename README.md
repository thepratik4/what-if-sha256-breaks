# WHAT IF SHA-256 BREAKS? — The Day Digital Trust Dies

An interactive cryptographic disaster documentary, live SHA-256 laboratory, Bitcoin crisis model, and post-quantum recovery dossier built with Next.js, React, Tailwind CSS, and Three.js.

## Overview

Explore eight interactive chapters covering:

1. **The Digital World** — Where SHA-256 anchors modern infrastructure (TLS certificates, Git integrity, software signing, and Bitcoin Proof-of-Work).
2. **The Invisible Foundation** — Live step-by-step FIPS 180-4 padding, message schedule, and 64-round compression trace via the Web Crypto API.
3. **The Avalanche Effect** — Live bitwise comparison demonstrating cryptographic diffusion across 256 output bits.
4. **The Break** — Hypothetical failure models comparing classical collision, preimage, and quantum Grover search bounds.
5. **Your Passwords** — Why fast hashes fail password storage compared to salted, memory-hard KDFs like Argon2id.
6. **Bitcoin Under Attack** — Primitive separation between SHA-256 hashing and `secp256k1` spend authorization.
7. **Satoshi Recovery** — Historical context and emergency hash-transition proposals.
8. **The Future** — Post-quantum cryptographic migration and alternative hashes (SHA3-256, BLAKE3).

## Getting Started

### Prerequisites

- Node.js 20+
- npm

### Run Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build & Lint

```bash
npm run build
npm run lint
```
