import { test } from "node:test";
import assert from "node:assert/strict";
import { seedProducts } from "../src/data/seed";
import { buildBudgetCart } from "../src/ai/budgetCart";
import { RuleNeedParser } from "../src/ai/needParser";
import { computeTrending } from "../src/ml/trending";
import { affinity, buildProfile } from "../src/ml/profile";
import { DAY } from "../src/ml/weights";
import { buildApp } from "../src/app";
import { MemoryRepository } from "../src/repo/memory";
import type { UserEvent } from "../src/types";

const byId = new Map(seedProducts.map((p) => [p.id, p]));

test("parser: extracts needs, urgency carries forward, quantities", async () => {
  const needs = await new RuleNeedParser().parse(
    "I urgently need a phone charger, rice and 2 notebooks, and maybe sneakers",
  );
  assert.deepEqual(
    needs.map((n) => [n.label, n.urgency, n.quantity]),
    [["phone charger", 5, 1], ["rice", 5, 1], ["notebooks", 5, 2], ["sneakers", 2, 1]],
  );
});

test("budget cart never exceeds budget and prefers urgent needs", () => {
  const r = buildBudgetCart({
    budget: 250,
    products: seedProducts,
    needs: [
      { label: "sneakers", urgency: 1, quantity: 1 }, // 230, nice-to-have
      { label: "rice", urgency: 5, quantity: 1 },     // 118
      { label: "charger", urgency: 5, quantity: 1 },  // 65 (or power bank)
    ],
  });
  assert.ok(r.total <= 250, `total ${r.total}`);
  const covered = r.lines.map((l) => l.need);
  assert.ok(covered.includes("rice") && covered.includes("charger"));
  assert.ok(!covered.includes("sneakers"));
  assert.equal(r.unfulfilled[0]?.reason, "over_budget");
});

test("budget cart reports shortfall for urgent needs it cannot afford", () => {
  const r = buildBudgetCart({
    budget: 100,
    products: seedProducts,
    needs: [{ label: "laptop", urgency: 5, quantity: 1 }],
  });
  assert.equal(r.lines.length, 0);
  assert.equal(r.shortfallForUrgent, 3350);
});

test("budget cart: unknown item is no_match", () => {
  const r = buildBudgetCart({
    budget: 500, products: seedProducts, needs: [{ label: "helicopter", urgency: 3, quantity: 1 }],
  });
  assert.equal(r.unfulfilled[0]?.reason, "no_match");
});

test("trending: recent engagement from many users beats old/spammy engagement", () => {
  const now = Date.now();
  const ev: UserEvent[] = [];
  for (let u = 0; u < 10; u++) ev.push({ userId: `u${u}`, productId: "p022", type: "add_to_cart", at: now - 3600e3 });
  for (let i = 0; i < 200; i++) ev.push({ userId: "spammer", productId: "p019", type: "view", at: now - 3600e3 });
  for (let u = 0; u < 10; u++) ev.push({ userId: `o${u}`, productId: "p015", type: "add_to_cart", at: now - 6 * DAY });
  const t = computeTrending(seedProducts, ev, now);
  assert.equal(t[0]?.product.id, "p022");
  const rank = (id: string) => t.findIndex((x) => x.product.id === id);
  assert.ok(rank("p022") < rank("p019"));
  assert.ok(rank("p022") < rank("p015"));
});

test("profile: learns user taste from behaviour", () => {
  const now = Date.now();
  const ev: UserEvent[] = ["p022", "p023", "p024"].map((productId) => ({
    userId: "me", productId, type: "purchase", at: now - DAY,
  }));
  const prof = buildProfile(ev, byId, now);
  assert.ok(affinity(prof, byId.get("p022")!) > affinity(prof, byId.get("p005")!));
});

test("API: events -> recommendations personalise; budget-cart endpoint works", async () => {
  const app = buildApp({ repo: new MemoryRepository(seedProducts), needParser: new RuleNeedParser() });
  const h = { "x-user-id": "tester" };
  // Bought two skincare items -> the third (unbought) skincare item should be recommended,
  // and the bought ones must not be.
  for (const id of ["p022", "p023"]) {
    const r = await app.inject({ method: "POST", url: "/api/events", headers: h, payload: { productId: id, type: "purchase" } });
    assert.equal(r.statusCode, 202);
  }
  const recs: { product: { id: string } }[] = (await app.inject({ url: "/api/recommendations?limit=3", headers: h })).json();
  const ids = recs.map((r) => r.product.id);
  assert.ok(ids.includes("p024"), `got ${ids}`);
  assert.ok(!ids.includes("p022") && !ids.includes("p023"));

  const taste = (await app.inject({ url: "/api/me/taste", headers: h })).json();
  assert.equal(taste.topCategories[0].name, "beauty");

  const cart = await app.inject({
    method: "POST", url: "/api/ai/budget-cart", headers: h,
    payload: { budget: 300, text: "urgently need rice and cooking oil, maybe a desk lamp" },
  });
  assert.equal(cart.statusCode, 200);
  const body = cart.json();
  assert.ok(body.total <= 300);
  assert.equal(body.lines.length, 3);

  const bad = await app.inject({ method: "POST", url: "/api/ai/budget-cart", payload: { budget: -1 } });
  assert.equal(bad.statusCode, 400);
});
