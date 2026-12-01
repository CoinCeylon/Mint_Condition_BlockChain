import { config } from "./config/env.js";

console.log(`TerraLedger blockchain service starting on port ${config.PORT} (network: ${config.CARDANO_NETWORK})`);