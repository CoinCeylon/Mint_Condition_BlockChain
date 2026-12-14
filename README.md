# TerraLedger — Trust in Every Transfer

**Blockchain-backed land record integrity, deed verification and audit trails for Sri Lankan notaries and legal firms.**

UniHack 2026 · Team **MintCondition**

> ⚠️ Testnet only (Cardano Preprod). No real funds. TerraLedger proves that a document has **not been altered** since it was anchored. It does **not** determine legal ownership or replace the Land Registry.

---

## The Problem

Land transactions in Sri Lanka depend on paper deeds, plans and registry extracts held across notaries, surveyors and registries. Forged or altered deeds, duplicate sales and missing chain-of-title records are hard to detect, and verifying a document usually means manual checks and trust in whoever holds the copy.

## Our Solution

TerraLedger gives notary offices a case workspace where every uploaded document is fingerprinted (SHA-256) and a cryptographic **commitment** of that fingerprint is anchored on the **Cardano** blockchain. Anyone with the original file can later prove it is unchanged, without the document or any personal data ever going on-chain.

**Core flow:**

```
Upload deed → SHA-256 hash → build verification event → commitment C
→ anchor C on Cardano Preprod → re-upload later → Match / Mismatch / Not Found
```

## Key Features (MVP)

- 🔐 Organisation-scoped login (one organisation = one notary office)
- 📁 Parcel cases with a full event timeline
- 📄 Document upload with SHA-256 fingerprinting and version tracking
- ⛓️ Commitment anchoring on Cardano Preprod with transaction status tracking
- ✅ Verification check: re-upload a file and get Match / Mismatch / Not Found
- 🧾 Shareable verification reports with QR code and limited public view
- 🚩 Conflict flags for suspicious or inconsistent documents

## Privacy by Design

| On-chain (public) | Off-chain (private) |
|---|---|
| Commitment `C` (64 hex chars) | Documents (private object storage) |
| Opaque event reference | Document hashes, event payloads |
| Schema version | Secrets (encrypted), user and case data |

Commitment scheme v1:

```
H_document = SHA-256(file bytes)
H_event    = SHA-256(canonical event JSON)
C          = SHA-256("TERRALEDGER-COMMIT-V1" || secret || H_event)
```

The random secret makes `C` unlinkable to the document. Full specification: [`docs/commitment-spec.md`](docs/commitment-spec.md) · Shared test vectors: [`docs/test-vectors.json`](docs/test-vectors.json)

## Architecture

```mermaid
flowchart LR
    U[Notary / Legal user] --> F[Frontend<br/>React + TypeScript]
    F --> B[Backend API<br/>FastAPI]
    B --> DB[(PostgreSQL)]
    B --> S3[(MinIO / S3<br/>private documents)]
    B -->|commitment C only| BC[Blockchain Service<br/>TypeScript + Fastify]
    BC --> BF[Blockfrost-compatible API<br/>Demeter]
    BF --> CA[(Cardano Preprod)]
    P[Public verifier] -->|QR / report link| F
```

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Python, FastAPI, PostgreSQL, MinIO (S3-compatible) |
| Blockchain | TypeScript, Fastify, Mesh SDK, Cardano Preprod via a Blockfrost-compatible API (Demeter) |
| Cryptography | SHA-256, domain-separated commitments, 256-bit random secrets |

## Repository Structure

```
.
├── frontend/             # Web app: login, cases, upload, verification, reports
├── backend/              # FastAPI: auth, cases, documents, hashing, commitments
├── blockchain-service/   # Cardano anchoring, tx monitoring
├── docs/                 # Commitment spec, API, security, adoption brief
├── demo-screenshots/     # Evidence from the running system
├── sample-data/          # Demo deeds and test documents
└── tests/                # Guide to where the tests live
```

## Getting Started

### Docker Compose

```sh
docker compose up --build
```

Open the frontend at http://localhost:5173 and the API documentation at http://localhost:8000/docs. The blockchain service runs separately (below). Without it, everything except anchoring and on-chain checks works. For phone-accessible QR links, see [`frontend/README.md`](frontend/README.md).

### Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pytest -q
uvicorn app.main:app --reload    # http://localhost:8000/health
```

### Blockchain service

```powershell
cd blockchain-service               # needs Node 22.13 or newer
npm install
copy .env.example .env
npx tsx scripts/generate-wallet.ts  # testnet wallet; fund it from the Preprod faucet
# fill in the other values, see Configuration below
npm test
npm run dev
```

### Connect the backend to the blockchain service

Create a `.env` file in the repository root (never committed), then run `docker compose up -d --force-recreate backend`:

```
CHAIN_SERVICE_KEY=<same value as SERVICE_KEY in blockchain-service/.env>
```

### End-to-end check

With both running:

```sh
docker compose exec backend python scripts/e2e_smoke.py --wait
```

### Frontend

See [`frontend/README.md`](frontend/README.md) for setup, API configuration and phone-accessible QR testing.

> Docker Compose starts the frontend, backend, database and object storage; start the blockchain service separately for Cardano operations.

## Configuration

Blockchain service (`blockchain-service/.env`, never committed):

| Variable | Purpose |
|---|---|
| `CARDANO_PROVIDER_URL` | Cardano Preprod endpoint (Blockfrost-compatible API, Demeter) |
| `CARDANO_PROVIDER_KEY` | API key for that endpoint |
| `WALLET_MNEMONIC` | 24-word testnet wallet |
| `SERVICE_KEY` | Shared secret (at least 32 characters) the backend sends as `X-Service-Key` |

Wallet keys and API keys live only in local `.env` files. Other variables are listed in `blockchain-service/.env.example`.

## API Overview (MVP)

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Login, returns JWT |
| POST | `/api/cases` | Create a parcel case |
| GET | `/api/cases` | List cases |
| GET | `/api/cases/{id}/timeline` | Case event history |
| POST | `/api/cases/{id}/documents` | Upload and hash a document |
| POST | `/api/events/{id}/anchor` | Anchor commitment on Cardano |
| GET | `/api/blockchain/transactions/{id}` | Transaction status |
| POST | `/api/verification/check` | Re-upload and verify a document |
| POST | `/api/cases/{id}/reports` | Generate shareable report with QR |
| GET | `/api/public/verify/{reference}` | Public limited verification view |

## Documentation

- [How it works](docs/how-it-works.md)
- [Architecture and security](docs/architecture-security.md)
- [API](docs/api.md)
- [Adoption brief](docs/adoption-brief.md)
- [Demo evidence](demo-screenshots/README.md)

## Roadmap

- [x] Repository, licence, project structure
- [x] Commitment scheme v1 with shared test vectors
- [x] Blockchain service skeleton with Preprod safety lock
- [x] Document upload, hashing and storage
- [x] Anchoring service (submit, status, read-back)
- [x] First real Preprod anchoring transaction ([evidence](demo-screenshots/README.md))
- [x] End-to-end verification (Match / Mismatch / Not Found)
- [x] Reports with QR verification
- [x] Conflict detection and review flags

## What TerraLedger Does Not Claim

- It does not decide who legally owns land.
- It does not replace the Land Registry, notaries or courts.
- It proves integrity (unchanged since anchoring), not authenticity of the original paper.
- Mainnet deployment and legal integration are out of scope for this hackathon.

## Team MintCondition

| Member | Role |
|---|---|
| Ayyash | Backend, product, data model |
| Nithika | Frontend and UX |
| Hafees | Cardano integration and security |

## Licence

Licensed under the [Apache License 2.0](LICENSE).
