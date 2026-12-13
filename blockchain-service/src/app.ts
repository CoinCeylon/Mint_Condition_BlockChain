import { timingSafeEqual } from "node:crypto";
import Fastify from "fastify";
import { z } from "zod";
import { AnchorError, createAnchorService, type AnchorService } from "./anchor/service.js";
import { openStore } from "./anchor/store.js";
import * as provider from "./cardano/provider.js";
import { loadWallet } from "./cardano/wallet.js";
import { config } from "./config/env.js";

const AnchorBody = z.object({
  idempotency_key: z.string().min(1).max(100),
  commitment: z.string().regex(/^[0-9a-f]{64}$/),
  ref: z.uuid(),
});

const TxParams = z.object({ id: z.string().regex(/^[0-9a-f]{64}$/) });

function defaultService(): AnchorService {
  return createAnchorService(openStore(config.DB_PATH), provider, loadWallet, {
    confirmationDepth: config.CONFIRMATION_DEPTH,
    label: config.METADATA_LABEL,
  });
}

function keyMatches(given: unknown): boolean {
  if (typeof given !== "string") return false;
  const a = Buffer.from(given);
  const b = Buffer.from(config.SERVICE_KEY);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function buildApp(service: AnchorService = defaultService()) {
  const app = Fastify({ logger: true });

  app.addHook("onRequest", async (req, reply) => {
    const route = req.routeOptions.url;
    if (route && route !== "/health" && !keyMatches(req.headers["x-service-key"])) {
      return reply.code(401).send({ error: "Invalid service key" });
    }
  });

  app.setErrorHandler((err, req, reply) => {
    if (err instanceof z.ZodError) return reply.code(400).send({ error: "Invalid request" });
    if (err instanceof AnchorError) return reply.code(err.statusCode).send({ error: err.message });
    req.log.error(err);
    return reply.code(502).send({ error: "Blockchain operation failed. See the service log." });
  });

  app.get("/health", async () => {
    return { status: "ok", network: config.CARDANO_NETWORK };
  });

  app.post("/anchor", async (req, reply) => {
    const body = AnchorBody.parse(req.body);
    const result = await service.anchor(body.idempotency_key, body.commitment, body.ref);
    return reply.code(202).send(result);
  });

  app.get("/tx/:id", async (req) => service.status(TxParams.parse(req.params).id));

  app.get("/tx/:id/metadata", async (req) => service.metadata(TxParams.parse(req.params).id));

  return app;
}
