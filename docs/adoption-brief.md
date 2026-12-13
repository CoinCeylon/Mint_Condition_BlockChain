# TerraLedger — Adoption Brief

**Team MintCondition · UniHack 2026 · Category: Governance & Social Impact (secondary: Business & Digital Services)**
*Customer discovery has not started (section 7). We do not invent interview results.*

## 1. The problem
Sri Lankan property transactions depend on deeds, registry extracts, survey information and professional legal examination, spread across notary offices, surveyors, registries and historical paper records. Professionals struggle to establish where a document came from, to notice that a previously obtained file has changed, to keep one organised history per case, and to show *when* a check was done. A certified document can still need legal examination, and an unchanged file is not proof of ownership.

## 2. What TerraLedger is (and is not)
A professional verification and audit workspace that **complements** the existing registration process. Documents are fingerprinted (SHA-256); selected verification events are committed to Cardano as a salted commitment, so anyone can later check that a file is unchanged since a recorded point in time, without any deed content or personal data on a public chain.
It does **not** decide legal ownership, replace a notary or the Registrar General, guarantee a deed is genuine, or connect to government systems.

## 3. The three adoption questions
| Question | Answer |
|---|---|
| **Who uses it?** | Notaries and legal firms first. Clients receive controlled, expiring reports. Banks and authorised institutions are later users. |
| **Who pays?** | The professional office, by monthly subscription, for time saved and better evidence handling. No token, no cryptocurrency exposure for customers. |
| **Why will it still run in a year?** | Property cases recur, so the workspace is used continuously; it needs no nationwide or government adoption to deliver value; costs per case are small (testnet today; production anchoring is a transaction fee per selected event). |

## 4. Coexistence-first adoption
Existing processes must not stop for TerraLedger to start working.
1. **Standalone:** manual upload, fingerprinting, case workspace, verification receipts. No government API dependency (this is what we demonstrate).
2. **Professional offices:** team permissions, review workflows, duplicate checks, audit exports.
3. **Authorised sources:** approved adapters for source references and genuine institutional confirmations, only after formal approval.
4. **Network expansion:** permissioned report exchange, bank verification APIs.
5. **Historical enrichment:** migrate records on demand as professionals meet them; keep uncertain and competing records, never auto-resolve ownership.

## 5. Business model
| Plan | LKR / month | Offer |
|---|---|---|
| Individual | 3,000 | Single workspace, case management, basic reports |
| Small firm | 8,000 | Team access, review workflows, more capacity |
| Larger firm | 20,000 | Advanced permissions, audit exports, reporting |
| Enterprise | Custom | APIs, onboarding, integration, service agreements |

Illustrative only (hypothetical, not a forecast): 20 individual + 5 small firms = LKR 100,000 MRR; 100 + 20 = LKR 460,000 MRR. Excludes hosting, staff, security, taxes, acquisition, support and churn. **Prices are unvalidated until interviews confirm willingness to pay.**

## 6. Trust model (what a report claims)
Distinct claims, reported independently, not a ladder of legal certainty: 0 Uploaded · 1 Fingerprinted · 2 Integrity anchored (independently checkable on Cardano) · 3 Source checked · 4 Professional review · 5 Institutional confirmation. The MVP delivers levels 0–2 (and rule-based flags for human review).

## 7. Customer discovery
**Status: no interviews have been conducted yet.** The problem statement, pricing and adoption path above are assumptions that we have not validated with notaries, lawyers, buyers or banks.

Plan for the next 30 days, using `docs/interview-guide.md`:

| Who | Target | What we need to learn |
|---|---|---|
| Notaries | 5-8 | How they check provenance today, time spent, whether they would use this |
| Legal practitioners | 2-3 | Legal limits, how a report could be relied on |
| Buyers or real-estate professionals | 2-3 | Whether a shareable report is useful |
| Financial-sector professionals | 1-2 | What evidence a bank would accept |

We will continue with a paid pilot only if offices confirm the problem, try the prototype and accept a price.

## 8. Risks and mitigations
| Risk | Mitigation |
|---|---|
| Duplicates existing RGD e-Land / Online LAND services | Standalone positioning; validate the service gap in interviews; no assumed API access. |
| False trust in incorrect data | Integrity, source, review and ownership are separate claims; limitations shown in every report. |
| Privacy or key exposure | Documents off-chain in private storage; only a commitment on-chain; encrypted secrets; tenant isolation tests; restricted testnet keys. |
| Low adoption / false alerts | Interviews, pilot with one or two offices, human review of every flag. |
| Legal / regulatory | Review Registration of Documents Ordinance, Notaries Ordinance, Registration of Title Act, Electronic Transactions Act, Personal Data Protection Act. This is not legal advice. |

## 9. Next 90 days (post-hackathon)
Pilot with 1–2 offices on real workflows using their own authorised data; measure time to create a case and a report, repeat usage, false-alert rate, cost per case; then decide on a paid small plan.
