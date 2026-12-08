import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { resolveDeliveryCatalog } from "../app/delivery/deliveryCatalog.ts";

const STORE = "BLD";

function product(id: string) {
  return {
    publicProductId: id,
    name: `Strain ${id}`,
    tier: "Exotics",
    images: [`https://example.com/${id}.webp`],
    priceOptions: [{ key: "weight_28g", label: "28g", price: 100 }],
  };
}

function catalog(count: number, extra: Record<string, unknown> = {}) {
  return {
    ok: true,
    storeId: STORE,
    versionId: "fl-20261125000032-203af103",
    importedAt: "2026-11-25T00:00:13.239Z",
    products: Array.from({ length: count }, (_, index) => product(String(index + 1))),
    ...extra,
  };
}

const snapshot = [product("snapshot")];

test("a 49-product same-store catalog is the live menu", () => {
  const decided = resolveDeliveryCatalog({ status: 200, data: catalog(49), saved: null, snapshot });
  assert.equal(decided.source, "live");
  assert.equal(decided.products.length, 49);
  assert.equal(decided.products[0]?.publicProductId, "1");
  assert.equal(decided.products[48]?.publicProductId, "49");
});

test("a failed fetch serves the last good menu, otherwise the shipped snapshot", () => {
  const live = resolveDeliveryCatalog({ status: 200, data: catalog(49), saved: null, snapshot });
  const failed = resolveDeliveryCatalog({ status: 500, data: null, saved: live.products, snapshot });
  assert.equal(failed.source, "saved");
  assert.equal(failed.products.length, 49);
  assert.equal(failed.products[0]?.publicProductId, "1");
  assert.equal(failed.products, live.products);

  const cold = resolveDeliveryCatalog({ status: 0, data: null, saved: null, snapshot });
  assert.equal(cold.source, "snapshot");
  assert.equal(cold.products, snapshot);

  const otherStore = resolveDeliveryCatalog({
    status: 200,
    data: catalog(49, { storeId: "OTHER" }),
    saved: live.products,
    snapshot,
  });
  assert.equal(otherStore.source, "saved");
  assert.equal(otherStore.products.length, 49);
  assert.equal(otherStore.products[0]?.publicProductId, "1");
});

test("the delivery page no longer rejects a catalog under 50 products", () => {
  const page = readFileSync("app/delivery/DeliveryContent.tsx", "utf8");
  const parser = readFileSync("app/delivery/deliveryCatalog.ts", "utf8");
  const loader = readFileSync("app/delivery/loadDeliveryCatalog.ts", "utf8");
  const source = `${page}\n${parser}\n${loader}`;
  assert.match(page, /resolveDeliveryCatalog/);
  assert.match(loader, /__blsDeliveryLastGood/);
  assert.doesNotMatch(source, /length >= 50|MIN_PRODUCTS = 50/);
  assert.doesNotMatch(source, /temporarily unavailable/i);
});
