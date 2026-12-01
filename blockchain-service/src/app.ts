import Fastify from "fastify";
import { config } from "./config/env.js";

export function buildApp() {
  const app = Fastify({ logger: true });

  app.get("/health", async () => {
    return { status: "ok", network: config.CARDANO_NETWORK };
  });

  return app;
}