import { buildApp } from "./app";
import { MemoryRepository } from "./repo/memory";
import { RuleNeedParser } from "./ai/needParser";
import { seedProducts } from "./data/seed";

// Swap these two lines when the database / LLM provider are decided.
const repo = new MemoryRepository(seedProducts);
const needParser = new RuleNeedParser();

const port = Number(process.env.PORT ?? 4000);
const corsOrigin = process.env.CORS_ORIGIN?.split(",") ?? true;

const app = buildApp({ repo, needParser, corsOrigin });
app.listen({ port, host: "0.0.0.0" }).then(() => {
  console.log(`API listening on http://localhost:${port}`);
});
