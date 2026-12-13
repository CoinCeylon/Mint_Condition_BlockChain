import { castProtocol, MeshTxBuilder, resolveTxHash, type UTxO } from "@meshsdk/core";
import { deserializeTx } from "@meshsdk/core-cst";
import type { ChangeOutput, OutputRef } from "./store.js";

export interface Signer {
  getChangeAddress(): Promise<string>;
  signTx(unsignedTx: string): Promise<string>;
}

export interface BuildInput {
  wallet: Signer;
  utxos: UTxO[];
  params: Record<string, string | number>;
  label: number;
  metadata: { v: 1; ref: string; c: string };
  ttlSlot: number;
}

// Builds and signs a transaction that only carries metadata (the coins return to us, minus the fee).
export async function buildAnchorTx(input: BuildInput) {
  const { wallet, utxos, params: p, label, metadata, ttlSlot } = input;
  const address = await wallet.getChangeAddress();

  const builder = new MeshTxBuilder({
    params: castProtocol({
      minFeeA: p.min_fee_a,
      minFeeB: p.min_fee_b,
      maxTxSize: p.max_tx_size,
      maxValSize: p.max_val_size,
      keyDeposit: p.key_deposit,
      poolDeposit: p.pool_deposit,
      coinsPerUtxoSize: p.coins_per_utxo_size,
    }),
  });
  const unsigned = await builder
    .metadataValue(label, metadata)
    .invalidHereafter(ttlSlot)
    .changeAddress(address)
    .selectUtxosFrom(utxos)
    .complete();

  const txCbor = await wallet.signTx(unsigned);
  const txHash = resolveTxHash(txCbor);
  const body = deserializeTx(txCbor).body();

  const spent: OutputRef[] = [...body.inputs().values()].map((i) => ({
    txHash: String(i.transactionId()),
    outputIndex: Number(i.index()),
  }));
  const change: ChangeOutput[] = body.outputs().flatMap((o, outputIndex) =>
    o.address().toBech32() === address ? [{ txHash, outputIndex, lovelace: String(o.amount().coin()) }] : [],
  );

  return { txCbor, txHash, spent, change };
}
