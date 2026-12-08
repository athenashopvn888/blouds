export const DELIVERY_STORE_ID = "BLD";

export type DeliveryMenuSource = "live" | "saved" | "snapshot";

/**
 * A same-store priced catalog is the menu. Version and import time are not
 * checked. A 50-product floor rejected the live 49-item catalog.
 * A bad read keeps the last good menu, then the shipped snapshot.
 */
export function resolveDeliveryCatalog<T>(input: {
  status: number;
  data: Record<string, unknown> | null;
  saved: T[] | null;
  snapshot: T[];
}): { products: T[]; source: DeliveryMenuSource } {
  const savedMenu = input.saved && input.saved.length > 0 ? input.saved : null;
  const fallback = savedMenu ?? input.snapshot;
  const fallbackSource: DeliveryMenuSource = savedMenu ? "saved" : "snapshot";
  const data = input.data;
  if (!data || input.status < 200 || input.status >= 300 || data.ok === false || data.code === "STORE_NOT_FOUND") {
    return { products: fallback, source: fallbackSource };
  }
  if (data.storeId !== DELIVERY_STORE_ID) return { products: fallback, source: fallbackSource };
  const products = pricedProducts<T>(data.products);
  if (products.length === 0) return { products: fallback, source: fallbackSource };
  return { products, source: "live" };
}

function pricedProducts<T>(raw: unknown): T[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isPricedDeliveryProduct) as T[];
}

function isPricedDeliveryProduct(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const product = value as {
    publicProductId?: unknown;
    name?: unknown;
    tier?: unknown;
    images?: unknown;
    priceOptions?: unknown;
  };
  return typeof product.publicProductId === "string"
    && product.publicProductId.length > 0
    && typeof product.name === "string"
    && product.name.trim().length > 0
    && typeof product.tier === "string"
    && product.tier.length > 0
    && Array.isArray(product.images)
    && Array.isArray(product.priceOptions)
    && product.priceOptions.some(hasPrice);
}

function hasPrice(option: unknown): boolean {
  if (!option || typeof option !== "object") return false;
  const price = (option as { price?: unknown }).price;
  return typeof price === "number" && Number.isFinite(price);
}
