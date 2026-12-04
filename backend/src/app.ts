import Fastify, { type FastifyRequest } from "fastify";
import cors from "@fastify/cors";
import { z } from "zod";
import type { Repository } from "./repo/repository";
import type { NeedParser } from "./ai/needParser";
import { buildBudgetCart } from "./ai/budgetCart";
import { computeTrending } from "./ml/trending";
import { affinity, buildProfile } from "./ml/profile";
import { recommend, similarTo } from "./ml/recommend";
import { DAY } from "./ml/weights";
import type { Product } from "./types";

const CATEGORIES = ["electronics", "fashion", "groceries", "home", "beauty", "school", "health"] as const;
const HISTORY = 90 * DAY;

/** Until auth exists, the frontend sends a stable anonymous id in this header. */
const userIdOf = (req: FastifyRequest) => {
  const h = req.headers["x-user-id"];
  const id = Array.isArray(h) ? h[0] : h;
  return id && /^[\w-]{1,64}$/.test(id) ? id : "anonymous";
};

export function buildApp(deps: { repo: Repository; needParser: NeedParser; corsOrigin?: boolean | string | string[] }) {
  const { repo, needParser } = deps;
  const app = Fastify({ logger: false });
  app.register(cors, { origin: deps.corsOrigin ?? true });

  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof z.ZodError) {
      return reply.code(400).send({ error: "invalid_request", issues: err.issues });
    }
    const e = err as { statusCode?: number; message?: string };
    const status = e.statusCode ?? 500;
    if (status >= 500) app.log.error(err);
    return reply.code(status).send({ error: status >= 500 ? "internal_error" : e.message });
  });

  const productMap = async () => new Map((await repo.listProducts()).map((p) => [p.id, p]));
  const profileFor = async (userId: string) => {
    const now = Date.now();
    return buildProfile(await repo.listUserEvents(userId, now - HISTORY), await productMap(), now);
  };

  app.get("/health", async () => ({ ok: true }));

  app.get("/api/categories", async () => CATEGORIES);

  app.get("/api/products", async (req) => {
    const q = z.object({
      category: z.enum(CATEGORIES).optional(),
      q: z.string().max(100).optional(),
      sort: z.enum(["relevance", "price_asc", "price_desc", "rating"]).default("relevance"),
      minPrice: z.coerce.number().min(0).optional(),
      maxPrice: z.coerce.number().min(0).optional(),
      limit: z.coerce.number().int().min(1).max(100).default(24),
      offset: z.coerce.number().int().min(0).default(0),
    }).parse(req.query);

    let items = await repo.listProducts();
    if (q.category) items = items.filter((p) => p.category === q.category);
    if (q.minPrice !== undefined) items = items.filter((p) => p.price >= q.minPrice!);
    if (q.maxPrice !== undefined) items = items.filter((p) => p.price <= q.maxPrice!);
    if (q.q) {
      const terms = q.q.toLowerCase().split(/\s+/).filter(Boolean);
      items = items.filter((p) => {
        const hay = `${p.name} ${p.brand} ${p.category} ${p.tags.join(" ")}`.toLowerCase();
        return terms.every((t) => hay.includes(t));
      });
    }
    const sorters: Record<string, (a: Product, b: Product) => number> = {
      price_asc: (a, b) => a.price - b.price,
      price_desc: (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
    };
    if (sorters[q.sort]) items = [...items].sort(sorters[q.sort]);
    return { total: items.length, items: items.slice(q.offset, q.offset + q.limit) };
  });

  app.get("/api/products/:id", async (req, reply) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const p = await repo.getProduct(id);
    return p ?? reply.code(404).send({ error: "not_found" });
  });

  app.get("/api/products/:id/similar", async (req, reply) => {
    const { id } = z.object({ id: z.string() }).parse(req.params);
    const p = await repo.getProduct(id);
    if (!p) return reply.code(404).send({ error: "not_found" });
    return similarTo(p, await repo.listProducts(), 8).map((x) => x.product);
  });

  // ---- ML: behaviour tracking, trending, personalisation -------------------
  app.post("/api/events", async (req, reply) => {
    const body = z.object({
      productId: z.string(),
      type: z.enum(["view", "click", "wishlist", "add_to_cart", "purchase"]),
    }).parse(req.body);
    if (!(await repo.getProduct(body.productId))) return reply.code(404).send({ error: "not_found" });
    await repo.addEvent({ ...body, userId: userIdOf(req), at: Date.now() });
    return reply.code(202).send({ ok: true });
  });

  app.get("/api/trending", async (req) => {
    const q = z.object({
      category: z.enum(CATEGORIES).optional(),
      limit: z.coerce.number().int().min(1).max(50).default(12),
    }).parse(req.query);
    const now = Date.now();
    const t = computeTrending(await repo.listProducts(), await repo.listEvents(now - 7 * DAY), now, q.category);
    return t.slice(0, q.limit).map((x) => ({
      product: x.product, score: +x.score.toFixed(3), rising: x.velocity > 0.5,
    }));
  });

  app.get("/api/recommendations", async (req) => {
    const { limit } = z.object({ limit: z.coerce.number().int().min(1).max(50).default(12) }).parse(req.query);
    const userId = userIdOf(req);
    const now = Date.now();
    const userEvents = await repo.listUserEvents(userId, now - HISTORY);
    const recs = recommend({
      products: await repo.listProducts(),
      allEvents: await repo.listEvents(now - 7 * DAY),
      userEvents,
      profile: buildProfile(userEvents, await productMap(), now),
      limit,
      now,
    });
    return recs.map((r) => ({ product: r.product, score: +r.score.toFixed(3), reason: r.reason }));
  });

  /** What the model has learned about the user: drives a "Your vibe" UI. */
  app.get("/api/me/taste", async (req) => {
    const prof = await profileFor(userIdOf(req));
    const top = (m: Map<string, number>, k: number) =>
      [...m.entries()].sort((a, b) => b[1] - a[1]).slice(0, k).map(([name, w]) => ({ name, weight: +w.toFixed(3) }));
    return {
      interactions: prof.interactions,
      topCategories: top(prof.categories, 3),
      topTags: top(prof.tags, 8),
      topBrands: top(prof.brands, 3),
      typicalPrice: prof.logPriceMean === null ? null : +(Math.exp(prof.logPriceMean) - 1).toFixed(2),
    };
  });

  // ---- AI: budget cart -----------------------------------------------------
  const needSchema = z.object({
    label: z.string().min(1).max(80),
    urgency: z.number().int().min(1).max(5),
    quantity: z.number().int().min(1).max(20).default(1),
    category: z.enum(CATEGORIES).optional(),
  });

  app.post("/api/ai/budget-cart", async (req, reply) => {
    const body = z.object({
      budget: z.number().positive().max(1_000_000),
      text: z.string().max(1000).optional(),
      needs: z.array(needSchema).max(25).optional(),
    }).refine((b) => b.text || b.needs?.length, { message: "Provide `text` or `needs`" })
      .parse(req.body);

    const parsed = body.text ? await needParser.parse(body.text) : [];
    const needs = [...(body.needs ?? []), ...parsed].slice(0, 25) as Parameters<typeof buildBudgetCart>[0]["needs"];
    if (needs.length === 0) return reply.code(422).send({ error: "no_needs_understood" });

    const userId = userIdOf(req);
    const now = Date.now();
    const products = await repo.listProducts();
    const userEvents = await repo.listUserEvents(userId, now - HISTORY);
    const profile = buildProfile(userEvents, new Map(products.map((p) => [p.id, p])), now);
    const fillers = recommend({
      products, allEvents: await repo.listEvents(now - 7 * DAY), userEvents, profile, limit: 20, now,
    }).map((r) => r.product);

    const result = buildBudgetCart({
      budget: body.budget, needs, products, fillers,
      affinity: (p) => affinity(profile, p),
    });
    return { understoodNeeds: needs, ...result };
  });

  // ---- Cart ----------------------------------------------------------------
  const cartView = async (userId: string) => {
    const items = await repo.getCart(userId);
    const map = await productMap();
    const lines = items.flatMap((i) => {
      const product = map.get(i.productId);
      return product ? [{ product, quantity: i.quantity, lineTotal: +(product.price * i.quantity).toFixed(2) }] : [];
    });
    return { lines, total: +lines.reduce((s, l) => s + l.lineTotal, 0).toFixed(2), currency: "GHS" };
  };

  app.get("/api/cart", async (req) => cartView(userIdOf(req)));

  /** Replace the whole cart (also used to "accept" an AI budget cart). */
  app.put("/api/cart", async (req, reply) => {
    const { items } = z.object({
      items: z.array(z.object({ productId: z.string(), quantity: z.number().int().min(1).max(99) })).max(100),
    }).parse(req.body);
    const map = await productMap();
    const bad = items.filter((i) => !map.has(i.productId)).map((i) => i.productId);
    if (bad.length) return reply.code(400).send({ error: "unknown_products", ids: bad });
    const userId = userIdOf(req);
    await repo.setCart(userId, items);
    return cartView(userId);
  });

  return app;
}
