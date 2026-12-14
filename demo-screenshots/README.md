# TerraLedger Demo Screenshots

All screenshots below were captured against the live local stack (`http://localhost:5173`, backend `http://localhost:8000`, `blockchain-service` `http://127.0.0.1:4000`) and the **Cardano Preprod** testnet.

## Cardano Preprod Transaction Links
- **UI Demo Case (`TL-99B4554E`)**: https://preprod.cardanoscan.io/transaction/507319c112003ec6fe4566a60befe814803927c8b9e5a698e5751ca6398103f3
- **E2E Smoke Test (`e2e_smoke.py --wait`)**: https://preprod.cardanoscan.io/transaction/97e10ea811f80f5317829ec712c1165016d877c274e6ed9cd79eb7404d3f3aa5

---

## Screenshots

| # | File | Description |
|---|------|-------------|
| 1 | `01-check-balance.png` | Output of `npx tsx scripts/check-balance.ts` confirming the Preprod testnet wallet (`addr_test1qr89z9yn5l68wecd8hpsnl6uz4ks0wk2ewtg2ryd3r3v87mfjvl5jxmcpxlhklk7zvxlj5jfttlxzvlypmksxzhw5jgsummntg`) is funded with **10000 tADA** (1 UTxO) at block 5526577 (epoch 331). |
| 2 | `02-e2e-smoke-all-good.png` | Full output of `docker compose exec backend python scripts/e2e_smoke.py --wait` ending with **`ALL GOOD`**, showing login, case creation, document hashing, `MATCH`/`MISMATCH`/`NOT_FOUND` verification, duplicate flagging, public report + QR, Cardano anchoring, `CONFIRMED` status, and `VERIFIED` independent on-chain check. |
| 3 | `03-timeline-confirmed.png` | Case `TL-99B4554E` (**Demo Property Deed Case**, Parcel `LOT-DEMO-2026-01`) **Timeline** tab in the web UI after clicking **Anchor to Cardano**, showing the transaction status as **Confirmed** on Cardano Preprod. |
| 4 | `04-cardanoscan-tx.png` | Preprod Cardanoscan explorer page for transaction `507319c112003ec6fe4566a60befe814803927c8b9e5a698e5751ca6398103f3` (Block 5526593, Epoch 331, 5 Confirmations, Metadata). |
| 5 | `05-onchain-check-verified.png` | Case `TL-99B4554E` **Timeline** tab after clicking **Check on-chain**, displaying `On-chain check: VERIFIED. Local commitment matches; on-chain commitment matches.` |
| 6 | `06-verify-match.png` | Document **Verify** flow result for `deed_original.pdf` (`7cda44ee-13ee-4529-b73f-398f704d65a9`) showing **`MATCH`** ("A matching file was found") with computed and stored SHA-256 hashes. |
| 7 | `07-verify-mismatch.png` | Document **Verify** flow result for `deed_tampered.pdf` against `deed_original.pdf` showing **`MISMATCH`** ("This file is different") with both SHA-256 hashes. |
| 8 | `08-review-flag.png` | Case `TL-44401E26` (**Duplicate Deed Review Case**) **Review flags** tab showing the open **Duplicate file** flag (`DUPLICATE_FILE`) triggered when `deed_original.pdf` was uploaded a second time, referencing case `TL-99B4554E`. |
| 9 | `09-public-report-qr.png` | Case `TL-99B4554E` **Reports** tab displaying the generated **QR code** and shareable public verification link. |
| 10 | `10-public-report-page.png` | The public verification report page (`http://localhost:5173/verify/XVQdZWAJ3eJsziUAp4V5lPK2y1yJFOEEdyYm7d_WA-s`) rendered for external verifiers without requiring login. |
| 11 | `11-public-compare-copy.png` | The **Compare your copy** section on the public verification page (`http://localhost:5173/verify/XVQdZWAJ3eJsziUAp4V5lPK2y1yJFOEEdyYm7d_WA-s`) after uploading `sample-data/deed_original.pdf`, showing **`MATCH`** ("A matching file was found"). |
