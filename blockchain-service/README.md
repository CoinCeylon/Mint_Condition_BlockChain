# TerraLedger - Cardano Blockchain Service

Blockchain integration service for the TerraLedger project.

## Responsibilities
- Anchor commitments on Cardano Preprod.
- Report transaction confirmation status.
- Read anchored metadata back from the chain.

Commitments are generated and checked by the backend.

## API

All routes except `/health` need the `X-Service-Key` header.

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Service is running |
| POST | `/anchor` | `{idempotency_key, commitment, ref}` -> `202 {tx_id, status}` |
| GET | `/tx/{id}` | `PENDING`, `CONFIRMED` or `FAILED` with confirmations |
| GET | `/tx/{id}/metadata` | `{label, c, ref}` read back from the chain |

## Setup (Node 22.13 or newer)

```powershell
npm install
copy .env.example .env
npx tsx scripts/generate-wallet.ts   # writes a testnet wallet to .env, prints the address
# fill CARDANO_PROVIDER_URL, CARDANO_PROVIDER_KEY and SERVICE_KEY in .env
# send test ADA to the address from the Cardano Preprod faucet
npx tsx scripts/check-balance.ts
npm test
npm run dev                          # http://127.0.0.1:4000
```

Set the backend `CHAIN_SERVICE_KEY` to the same value as `SERVICE_KEY`. Never commit `.env`.

## How anchoring stays safe
- Only the commitment and an opaque event reference go on chain (label 7410).
- Each transaction is saved to SQLite before it is submitted, so a retry does not anchor twice.
- A transaction not seen on chain within about 2 hours is marked `FAILED` and can be retried.
- Preprod only. The automated tests use an in-memory fake chain, not the real network.
