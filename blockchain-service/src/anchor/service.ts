import type { UTxO } from "@meshsdk/core";
import * as chain from "../cardano/provider.js";
import { buildAnchorTx, type Signer } from "./build.js";
import type { Anchor, Status, Store } from "./store.js";

// About 2 hours of 1-second slots. After this an unseen transaction can never be included.
const TTL_SLOTS = 7200;

export type ChainProvider = Pick<
  typeof chain,
  "getLatestBlock" | "getAddressUtxos" | "getProtocolParameters" | "getTx" | "getTxMetadata" | "submitTx"
>;

export class AnchorError extends Error {
  readonly statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export interface Settings {
  confirmationDepth: number;
  label: number;
}

export interface TxStatus {
  status: Status;
  confirmations: number;
  block_height: number | null;
  failure_reason: string | null;
}

const outRef = (o: { txHash: string; outputIndex: number }) => `${o.txHash}#${o.outputIndex}`;

export function createAnchorService(
  store: Store,
  provider: ChainProvider,
  loadWallet: () => Promise<Signer>,
  settings: Settings,
) {
  let wallet: Promise<Signer> | undefined;
  // One anchor at a time, so two requests never spend the same coins.
  let queue: Promise<unknown> = Promise.resolve();

  async function spendable(address: string): Promise<UTxO[]> {
    const live = store.live();
    const spent = new Set(live.flatMap((a) => a.spent.map(outRef)));
    const found = new Map<string, UTxO>();
    const add = (txHash: string, outputIndex: number, amount: { unit: string; quantity: string }[]) => {
      const id = outRef({ txHash, outputIndex });
      if (!spent.has(id)) found.set(id, { input: { txHash, outputIndex }, output: { address, amount } });
    };
    for (const u of await provider.getAddressUtxos(address)) add(u.tx_hash, u.output_index, u.amount);
    // Change from our own unconfirmed transactions lets the next anchor go out straight away.
    for (const a of live) {
      if (a.status !== "PENDING") continue;
      for (const c of a.change) add(c.txHash, c.outputIndex, [{ unit: "lovelace", quantity: c.lovelace }]);
    }
    return [...found.values()];
  }

  async function doAnchor(key: string, commitment: string, ref: string) {
    const existing = store.byKey(key);
    if (existing) {
      if (existing.commitment !== commitment || existing.ref !== ref) {
        throw new AnchorError(409, "Idempotency key was already used for different data");
      }
      return { tx_id: existing.txHash, status: existing.status };
    }

    wallet ??= loadWallet().catch((err) => {
      wallet = undefined;
      throw err;
    });
    const signer = await wallet;
    const [utxos, params, tip] = await Promise.all([
      spendable(await signer.getChangeAddress()),
      provider.getProtocolParameters(),
      provider.getLatestBlock(),
    ]);
    if (utxos.length === 0) throw new AnchorError(503, "Wallet has no spendable test ADA");

    const ttlSlot = tip.slot + TTL_SLOTS;
    const tx = await buildAnchorTx({
      wallet: signer,
      utxos,
      params,
      label: settings.label,
      metadata: { v: 1, ref, c: commitment },
      ttlSlot,
    });
    const anchor: Anchor = { key, commitment, ref, ...tx, ttlSlot, status: "PENDING", failureReason: null };

    // Saved before submitting: if we crash or time out, a retry finds this transaction.
    store.insert(anchor);
    try {
      await provider.submitTx(tx.txCbor);
    } catch (err) {
      // A 4xx is a definite rejection. Anything else may have reached the network, so keep it.
      if (err instanceof chain.ProviderError && err.status >= 400 && err.status < 500) {
        store.remove(key);
        throw new AnchorError(502, err.message);
      }
    }
    return { tx_id: tx.txHash, status: "PENDING" as Status };
  }

  function known(txHash: string): Anchor {
    const anchor = store.byTxHash(txHash);
    if (!anchor) throw new AnchorError(404, "Unknown transaction");
    return anchor;
  }

  return {
    anchor(key: string, commitment: string, ref: string) {
      const next = queue.then(() => doAnchor(key, commitment, ref));
      queue = next.catch(() => undefined);
      return next;
    },

    async status(txHash: string): Promise<TxStatus> {
      const anchor = known(txHash);
      const tip = await provider.getLatestBlock();
      const tx = await provider.getTx(txHash);
      if (tx) {
        const confirmations = Math.max(0, tip.height - tx.block_height + 1);
        const status: Status = confirmations >= settings.confirmationDepth ? "CONFIRMED" : "PENDING";
        store.setStatus(anchor.key, status);
        return { status, confirmations, block_height: tx.block_height, failure_reason: null };
      }
      // Not on chain: still waiting, rolled back, or expired.
      const result = { confirmations: 0, block_height: null };
      if (tip.slot > anchor.ttlSlot) {
        const reason = "Transaction expired before it was included in a block";
        store.setStatus(anchor.key, "FAILED", reason);
        return { ...result, status: "FAILED", failure_reason: reason };
      }
      store.setStatus(anchor.key, "PENDING");
      await provider.submitTx(anchor.txCbor).catch(() => undefined); // harmless if already in the mempool
      return { ...result, status: "PENDING", failure_reason: null };
    },

    // Read back from the chain, never from our own database: this is the independent check.
    async metadata(txHash: string) {
      known(txHash);
      const entries = await provider.getTxMetadata(txHash);
      const entry = entries?.find((e) => e.label === String(settings.label));
      if (!entry) throw new AnchorError(404, "Metadata is not on the chain yet");
      const { c, ref } = entry.json_metadata as { c?: string; ref?: string };
      return { label: settings.label, c, ref };
    },
  };
}

export type AnchorService = ReturnType<typeof createAnchorService>;
