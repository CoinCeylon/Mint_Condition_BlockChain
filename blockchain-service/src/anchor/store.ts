import { DatabaseSync } from "node:sqlite";

export type Status = "PENDING" | "CONFIRMED" | "FAILED";

export interface OutputRef {
  txHash: string;
  outputIndex: number;
}

export interface ChangeOutput extends OutputRef {
  lovelace: string;
}

export interface Anchor {
  key: string;
  commitment: string;
  ref: string;
  txHash: string;
  txCbor: string;
  spent: OutputRef[];
  change: ChangeOutput[];
  ttlSlot: number;
  status: Status;
  failureReason: string | null;
}

type Row = Record<string, string | number | null>;

const toAnchor = (r: Row): Anchor => ({
  key: r.key as string,
  commitment: r.commitment as string,
  ref: r.ref as string,
  txHash: r.tx_hash as string,
  txCbor: r.tx_cbor as string,
  spent: JSON.parse(r.spent as string),
  change: JSON.parse(r.change as string),
  ttlSlot: r.ttl_slot as number,
  status: r.status as Status,
  failureReason: r.failure_reason as string | null,
});

export function openStore(path: string) {
  const db = new DatabaseSync(path);
  db.exec(`CREATE TABLE IF NOT EXISTS anchors (
    key TEXT PRIMARY KEY, commitment TEXT NOT NULL, ref TEXT NOT NULL,
    tx_hash TEXT NOT NULL UNIQUE, tx_cbor TEXT NOT NULL, spent TEXT NOT NULL,
    change TEXT NOT NULL, ttl_slot INTEGER NOT NULL, status TEXT NOT NULL, failure_reason TEXT)`);

  const one = (column: "key" | "tx_hash", value: string): Anchor | null => {
    const row = db.prepare(`SELECT * FROM anchors WHERE ${column} = ?`).get(value) as Row | undefined;
    return row ? toAnchor(row) : null;
  };

  return {
    byKey: (key: string) => one("key", key),
    byTxHash: (hash: string) => one("tx_hash", hash),
    // Everything that did not fail: its inputs must not be spent again.
    live(): Anchor[] {
      return (db.prepare("SELECT * FROM anchors WHERE status != 'FAILED'").all() as Row[]).map(toAnchor);
    },
    insert(a: Anchor): void {
      db.prepare("INSERT INTO anchors VALUES (?,?,?,?,?,?,?,?,?,?)").run(
        a.key, a.commitment, a.ref, a.txHash, a.txCbor,
        JSON.stringify(a.spent), JSON.stringify(a.change), a.ttlSlot, a.status, a.failureReason,
      );
    },
    setStatus(key: string, status: Status, failureReason: string | null = null): void {
      db.prepare("UPDATE anchors SET status = ?, failure_reason = ? WHERE key = ?").run(status, failureReason, key);
    },
    remove(key: string): void {
      db.prepare("DELETE FROM anchors WHERE key = ?").run(key);
    },
  };
}

export type Store = ReturnType<typeof openStore>;
