# TerraLedger - Cardano Blockchain Service

Blockchain integration service for the TerraLedger project.

## Responsibilities
- Generate and validate cryptographic commitments.
- Anchor commitments on Cardano Preprod.
- Monitor transaction confirmation.
- Verify document integrity.

## Current implementation and local configuration

The service currently exposes only `GET /health`. The backend also expects `POST /anchor`, `GET /tx/{id}`, and `GET /tx/{id}/metadata`; these endpoints are not implemented yet, so real anchoring and on-chain verification are not available. Do not treat a health response as a successful Cardano integration.

The service defaults to port 4000. To configure it locally, copy `.env.example` to `.env` and provide a Preprod provider URL and key, a funded testnet wallet mnemonic, and a shared service key. Set the backend `CHAIN_SERVICE_KEY` to the same shared key and `CHAIN_SERVICE_URL` to the service address. Docker Compose defaults to `http://host.docker.internal:4000`. Keep keys and wallet words private and never commit them.
