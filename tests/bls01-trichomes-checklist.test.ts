import assert from "node:assert/strict";
import test from "node:test";
import { AUTHORS, SITE, getResourcePageBySlug, getStaticResourceParams } from "../app/resources/resourceData.ts";

const H1 = "What Are Trichomes? The Frost on the Flower, in a Downtown Brampton Checklist";
const PATH = "/resources/what-are-trichomes-checklist";

test("BLS01 trichomes checklist article is an additive indexable resource page", () => {
  const page = getResourcePageBySlug(["what-are-trichomes-checklist"]);
  assert.ok(page);
  assert.equal(page.path, PATH);
  assert.equal(page.kind, "article");
  assert.equal(page.h1, H1);
  assert.equal(page.title, H1);
  assert.equal(page.seoTitle, H1);
  assert.equal(page.parent, undefined);
  assert.equal(page.commercialLinks.length, 0);
  assert.equal(page.related.length, 0);
  assert.equal(page.faqs, undefined);
  assert.equal(page.datePublished, "2026-12-20");
  assert.equal(page.dateModified, "2026-12-20");
  assert.equal(AUTHORS[page.author].name, "Blouds Dispensary");
  assert.equal(SITE.name, "Blouds Dispensary");
  assert.equal(`${SITE.baseUrl}${page.path}`, `https://www.bloudsdispensary.ca${PATH}`);

  const body = page.bodyMarkdown ?? "";
  assert.match(body, /^# What Are Trichomes\? The Frost on the Flower, in a Downtown Brampton Checklist\n/);
  assert.match(body, /\n\nLast checked: October 25, 2026\n/);
  assert.match(body, /\n\| Word \| Trichome connection \|\n/);
  assert.deepEqual(
    [...body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((match) => match[1]),
    ["/brampton-walk-in-checklist", "/guides", "/weed-dispensary-brampton"],
  );
  assert.equal(page.metaDescription.length <= 155, true);
  assert.equal((page.metaDescription.match(/\./g) ?? []).length, 1);
  assert.equal(body.includes(page.metaDescription), true);
  const blob = [page.h1, page.seoTitle, page.metaDescription, page.primaryKeyword, ...page.supportingKeywords, body].join("\n");
  assert.equal(blob.includes("3.5"), false);
  assert.doesNotMatch(blob, /\$|\bdeal\b|\bpromo\b|\bcoupon\b|Farmers Link|tel:/i);
  assert.doesNotMatch(blob, /\bhours\b|\bdelivery window\b|\bphone\b/i);
  assert.doesNotMatch(blob, /https?:\/\/(?!www\.bloudsdispensary\.ca)/i);
  assert.ok(getStaticResourceParams().some(({ slug }) => slug.join("/") === "what-are-trichomes-checklist"));
});
