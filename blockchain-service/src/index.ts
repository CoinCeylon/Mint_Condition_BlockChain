import { buildApp } from "./app.js";
import { config } from "./config/env.js";

const app = buildApp();

try {
  // 127.0.0.1 = only reachable from this computer, not your Wi-Fi network.
  await app.listen({ port: config.PORT, host: "127.0.0.1" });
} catch (err) {
  app.log.error(err);
  process.exit(1);
}