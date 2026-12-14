# TerraLedger — Trust in Every Transfer

**Blockchain-backed land record integrity, deed verification and audit trails for Sri Lankan notaries and legal firms.**

UniHack 2026 · Team **MintCondition**

🎬 **Demo Video:** [Watch the TerraLedger Demo Video](https://drive.google.com/drive/folders/106bF84HgUhwmQsyqPOm8WMare8bGdqem?usp=sharing)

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

## Target Audience

- **Primary — Notary Offices & Conveyancing Lawyers (Sri Lanka):** Legal practices handling deed preparation, title checks, and client evidence records that need tamper-evident audit trails.
- **Secondary — Buyers, Sellers & Lending Institutions:** Parties reviewing a property transfer who want to independently verify a copy of a deed via a QR code or public verification link without needing an account.
- **Tertiary — Surveyors & Compliance Auditors:** Professionals tracking parcel plans, registry extracts, and duplicate-document flags across cases.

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

## Cardano Integration

TerraLedger uses **Cardano Preprod** as its public, immutable anchoring layer via **Mesh SDK** and a **Blockfrost-compatible Demeter** endpoint:

- **Metadata Anchoring (Label `7410`):** Each verified event anchors only its 64-character commitment `C`, an opaque event reference, and schema version—keeping all personal data and PDFs off-chain.
- **Preprod Safety Lock:** `blockchain-service` enforces `CARDANO_NETWORK=preprod` and `addr_test1...` addresses so testnet demos cannot accidentally touch mainnet.
- **Confirmation Tracking:** Transactions are monitored until `CONFIRMATION_DEPTH=5` blocks, transitioning from `SUBMITTED` to `CONFIRMED` with direct **Cardanoscan** explorer links.
- **Independent On-Chain Check:** Users can trigger a live read-back from Cardano (`VERIFIED`) that recomputes the local commitment and compares it against the on-chain metadata.

## Sustainability

- **Energy-Efficient Consensus:** Built on Cardano's Ouroboros Proof-of-Stake protocol, avoiding proof-of-work energy overhead.
- **Minimal On-Chain Footprint:** Only compact cryptographic commitments (`~64` hex chars) are written to chain; PDFs remain in private S3/MinIO storage, keeping transaction sizes and fees predictable.
- **Viable Revenue Model:** B2B SaaS subscription per notary office / legal firm, with optional per-anchor or tiered verification-report plans for high-volume conveyancing practices and banks.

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
├── docs/                 # Commitment spec, test vectors, architecture notes
├── sample-data/          # Demo deeds and test documents
├── demo-screenshots/     # Captured Cardano Preprod & UI flow screenshots
└── tests/                # End-to-end tests
```

## Getting Started (Step-by-Step for Judges)

### Prerequisites
- **Docker Desktop** (running)
- **Node.js 22.13+** (`node -v`)
- A free **Demeter** account (https://console.demeter.run) with a **Cardano Preprod Blockfrost** port (Endpoint URL & API Key)

### 1. Configure `blockchain-service` and Testnet Wallet

**macOS / Linux (`zsh`/`bash`):**
```bash
cd blockchain-service
npm install
cp .env.example .env
npx tsx scripts/generate-wallet.ts
```
**Windows (PowerShell):**
```powershell
cd blockchain-service
npm install
copy .env.example .env
npx tsx scripts/generate-wallet.ts
```

1. Copy the `addr_test1...` address printed by `generate-wallet.ts` (`WALLET_MNEMONIC` is saved automatically to `blockchain-service/.env`).
2. Generate a shared `SERVICE_KEY`:
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```
3. Fill in `blockchain-service/.env`:
   - `CARDANO_PROVIDER_URL=` (Demeter Preprod Blockfrost URL, **no trailing `/`**)
   - `CARDANO_PROVIDER_KEY=` (Demeter API key)
   - `SERVICE_KEY=` (the 64-char hex key generated above)
4. Create `.env` in the **repository root** with the same key:
   ```bash
   CHAIN_SERVICE_KEY=<same-64-char-hex-key>
   ```

### 2. Fund the Preprod Wallet & Start `blockchain-service`
1. Request free test ADA (`tADA`) from the Cardano Testnet Faucet (https://docs.cardano.org/cardano-testnets/tools/faucet) using **Preprod** and your `addr_test1...` address.
2. Verify balance and start the service (keep this terminal open):
   ```bash
   cd blockchain-service
   npx tsx scripts/check-balance.ts   # Should show Balance > 0 tADA
   npm test                           # Unit tests
   npm run dev                        # Listens on http://127.0.0.1:4000
   ```

### 3. Start the Application Stack & Run End-to-End Tests
In a second terminal from the **repository root**:
```bash
docker compose up --build -d
```
Wait ~30–60 seconds for PostgreSQL, MinIO, FastAPI backend, and React frontend to become healthy, then run the full end-to-end smoke test (submits a real Preprod transaction and waits for confirmation):
```bash
docker compose exec backend python scripts/e2e_smoke.py --wait
```
It should end with **`ALL GOOD`** and print a Cardanoscan Preprod transaction link.

- **Web App:** http://localhost:5173
- **API Docs (Swagger):** http://localhost:8000/docs
- **Demo Login:** `notary@terraledger.test` / `ChangeMe123!`
- **Sample Test Files:** `sample-data/deed_original.pdf` and `sample-data/deed_tampered.pdf`
- **Demo Screenshots:** See [`demo-screenshots/README.md`](demo-screenshots/README.md) for captured flow walkthroughs.

### Optional: Running Backend & Frontend Outside Docker

**Backend:**
```bash
cd backend
python -m venv .venv
source .venv/bin/activate   # Windows: .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pytest -q
uvicorn app.main:app --reload
```

**Frontend:** See [`frontend/README.md`](frontend/README.md) for local Vite setup and phone-accessible QR testing.

## Configuration

Blockchain service (`blockchain-service/.env`, never committed):

| Variable | Purpose |
|---|---|
| `CARDANO_PROVIDER_URL` | Cardano Preprod endpoint (Blockfrost-compatible API, Demeter) |
| `CARDANO_PROVIDER_KEY` | API key for that endpoint |
| `WALLET_MNEMONIC` | 24-word testnet wallet |
| `SERVICE_KEY` | Shared secret the backend sends as `X-Service-Key` |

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
| Nithika | Frontend and UX |
| Ayyash | Backend, product, data model |
| Hafees | Cardano integration and security |

## Licence

Licensed under the [Apache License 2.0](LICENSE).
