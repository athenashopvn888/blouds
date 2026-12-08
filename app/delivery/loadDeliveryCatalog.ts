import menu from "./delivery-menu.json";
import { resolveDeliveryCatalog } from "./deliveryCatalog";

type MenuProduct = (typeof menu.products)[number];

const snapshot = menu.products;
const memory = globalThis as typeof globalThis & { __blsDeliveryLastGood?: MenuProduct[] };

function readSaved(): MenuProduct[] | null {
  const saved = memory.__blsDeliveryLastGood;
  return saved && saved.length > 0 ? saved : null;
}

/** Server menu for /delivery. Never throws: a failed read serves the last good menu, then the shipped snapshot. */
export async function getDeliveryCatalog(): Promise<MenuProduct[]> {
  const saved = readSaved();
  let status = 0;
  let data: Record<string, unknown> | null = null;
  try {
    const response = await fetch("https://milestone-1-demo.vercel.app/api/catalog?store=BLD", {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(15000),
    });
    status = response.status;
    try {
      data = JSON.parse(await response.text()) as Record<string, unknown>;
    } catch {
      data = null;
    }
  } catch {
    status = 0;
    data = null;
  }
  const decided = resolveDeliveryCatalog<MenuProduct>({ status, data, saved, snapshot });
  if (decided.source === "live") memory.__blsDeliveryLastGood = decided.products;
  return decided.products;
}
