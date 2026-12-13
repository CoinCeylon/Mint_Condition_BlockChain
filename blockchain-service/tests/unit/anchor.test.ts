import { MeshWallet } from "@meshsdk/core";
import { beforeAll, describe, expect, it } from "vitest";
import { createAnchorService } from "../../src/anchor/service.js";
import { openStore } from "../../src/anchor/store.js";
import { buildApp } from "../../src/app.js";
import { fakeChain } from "./fake-chain.js";

const headers = { "x-service-key": "a".repeat(64) };
const ref = "3f8b1c2e-9a4d-4e6b-8c1a-2b3c4d5e6f70";
const body = { idempotency_key: "k1", commitment: "c".repeat(64), ref };
let wallet: MeshWallet;

beforeAll(async () => {
  // A throwaway wallet, created fresh and never funded.
  wallet = new MeshWallet({ networkId: 0, key: { type: "mnemonic", words: MeshWallet.brew() as string[] } });
  await wallet.init();
});

function setup() {
  const chain = fakeChain();
  const service = createAnchorService(openStore(":memory:"), chain.provider, async () => wallet, {
    confirmationDepth: 5,
    label: 7410,
  });
  return { ...chain, app: buildApp(service) };
}

const post = (app: ReturnType<typeof buildApp>, payload: object) =>
  app.inject({ method: "POST", url: "/anchor", headers, payload });

describe("anchoring", () => {
  it("rejects a missing service key", async () => {
    const { app } = setup();
    const res = await app.inject({ method: "POST", url: "/anchor", payload: body });
    expect(res.statusCode).toBe(401);
  });

  it("rejects a bad commitment", async () => {
    const { app } = setup();
    expect((await post(app, { ...body, commitment: "xyz" })).statusCode).toBe(400);
  });

  it("submits once per key, and 409s on reuse with other data", async () => {
    const { app, state } = setup();
    const first = await post(app, body);
    const again = await post(app, body);
    expect(first.statusCode).toBe(202);
    expect(again.json()).toEqual(first.json());
    expect(state.submitted).toHaveLength(1);
    expect((await post(app, { ...body, commitment: "d".repeat(64) })).statusCode).toBe(409);
  });

  it("chains a second anchor without reusing coins", async () => {
    const { app } = setup();
    const first = await post(app, body);
    const second = await post(app, { ...body, idempotency_key: "k2", commitment: "d".repeat(64) });
    expect(second.statusCode).toBe(202);
    expect(second.json().tx_id).not.toBe(first.json().tx_id);
  });

  it("confirms after 5 blocks and reads the metadata back", async () => {
    const { app, state } = setup();
    const { tx_id } = (await post(app, body)).json();
    const status = async () => (await app.inject({ url: `/tx/${tx_id}`, headers })).json();

    expect((await status()).status).toBe("PENDING");
    state.mined.set(tx_id, 100);
    expect(await status()).toMatchObject({ status: "PENDING", confirmations: 1 });
    state.height = 104;
    expect(await status()).toMatchObject({ status: "CONFIRMED", confirmations: 5 });

    const meta = await app.inject({ url: `/tx/${tx_id}/metadata`, headers });
    expect(meta.json()).toEqual({ label: 7410, c: body.commitment, ref });
  });

  it("marks an expired transaction as FAILED", async () => {
    const { app, state } = setup();
    const { tx_id } = (await post(app, body)).json();
    state.slot += 8000;
    expect((await app.inject({ url: `/tx/${tx_id}`, headers })).json().status).toBe("FAILED");
  });
});
