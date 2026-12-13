import { resolveTxHash } from "@meshsdk/core";
import { deserializeTx } from "@meshsdk/core-cst";
import type { ChainProvider } from "../../src/anchor/service.js";

// In-memory stand-in for Cardano: no network, no real coins.
export function fakeChain() {
  const state = { height: 100, slot: 1000, submitted: [] as string[], mined: new Map<string, number>() };
  const provider: ChainProvider = {
    getLatestBlock: async () => ({ hash: "b", height: state.height, slot: state.slot, epoch: 1, time: 0 }),
    getAddressUtxos: async () => [
      { tx_hash: "a".repeat(64), output_index: 0, amount: [{ unit: "lovelace", quantity: "10000000000" }] },
    ],
    getProtocolParameters: async () => ({
      min_fee_a: 44, min_fee_b: 155381, max_tx_size: 16384, max_val_size: "5000",
      key_deposit: "2000000", pool_deposit: "500000000", coins_per_utxo_size: "4310",
    }),
    submitTx: async (cbor) => {
      state.submitted.push(cbor);
    },
    getTx: async (hash) => {
      const block_height = state.mined.get(hash);
      return block_height === undefined ? null : { block_height };
    },
    getTxMetadata: async (hash) => {
      const cbor = state.submitted.find((c) => resolveTxHash(c) === hash);
      if (!cbor || !state.mined.has(hash)) return null;
      // Decode what was really signed, the way a chain indexer would.
      const core = deserializeTx(cbor).auxiliaryData()!.metadata()!.toCore();
      const map = core.get(7410n) as Map<string, unknown>;
      return [{ label: "7410", json_metadata: Object.fromEntries(map) }];
    },
  };
  return { state, provider };
}
