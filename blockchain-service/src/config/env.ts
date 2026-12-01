import { z } from "zod";

// Load .env into process.env (Node 24 built-in). Missing file is OK.
try {
  process.loadEnvFile();
} catch (err) {
  if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
}

const EnvSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  // Safety lock: only Preprod is allowed. Mainnet = real money.
  CARDANO_NETWORK: z.literal("preprod"),
});

const result = EnvSchema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid configuration:");
  for (const issue of result.error.issues) {
    // Print the variable NAME, never its value (could be a secret).
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }
  process.exit(1);
}

export const config = result.data;