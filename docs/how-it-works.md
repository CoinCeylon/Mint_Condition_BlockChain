# TerraLedger: how it works

A plain-language walkthrough of the software, for the demo and for new users.

## The idea in one line
TerraLedger lets a notary office prove that a property document has not changed since a recorded point in time, without putting the document on a public blockchain.

## The parts
| Part | What it does |
|---|---|
| Web app (React) | The screens the user works with |
| Backend (FastAPI) | Login, cases, uploads, fingerprints, reports |
| Database and file storage (PostgreSQL, MinIO) | Keep records and the private PDF files |
| Blockchain service (TypeScript) | Writes to and reads from Cardano Preprod, the public test network |

## Step by step

### 1. Log in
The user signs in with email and password. The server checks the password against a stored hash and returns a signed token that lasts 8 hours. Each office sees only its own cases.

### 2. Create a case
A case groups the evidence for one property matter. It has a title and a parcel reference.

### 3. Upload a document
The user uploads a PDF of up to 20 MB. The server computes its SHA-256 fingerprint, stores the file privately and creates an event.

### 4. Anchor to Cardano
The user opens the Timeline tab and clicks **Anchor to Cardano**. This is how the transaction works:
1. The backend builds a commitment: a SHA-256 of a random secret plus the event details.
2. Only that commitment and an event ID go to the blockchain service.
3. The service builds a transaction carrying them as metadata (label 7410), signs it with a test wallet and submits it. Only a small test-ADA fee is spent.
4. The status is **PENDING** until the transaction has 5 block confirmations, then **CONFIRMED**.

No document, name or document fingerprint goes on the blockchain.

### 5. Check on-chain
**Check on-chain** recomputes the commitment from the stored data and compares it with what Cardano actually holds. The result is VERIFIED or MISMATCH.

### 6. Verify a document
The user uploads a copy of the file. The same bytes give **MATCH**. A changed file gives **MISMATCH** (or **NOT_FOUND** when searching the whole office).

### 7. Review flags
Duplicate files or conflicting references raise a flag for a person to review. A flag is not a finding of fraud.

### 8. Share a report
**Generate report** creates an expiring link and QR code. The public page needs no login, shows limited details, lets the reader compare their own copy and links to the transaction on Cardanoscan. The office can revoke it.

### 9. Log out
The sign-out button removes the login token from the browser.

## What it does not do
It does not decide who owns land, prove that an original deed is genuine, or replace a notary or the Land Registry. It runs on a test network only.
