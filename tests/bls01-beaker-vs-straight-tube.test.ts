import assert from "node:assert/strict";
import test from "node:test";
import { AUTHORS, SITE, getResourcePageBySlug, getStaticResourceParams } from "../app/resources/resourceData.ts";

const H1 = "Beaker vs Straight Tube Bong: The Shape Question, Settled";
const PATH = "/resources/beaker-vs-straight-tube-bong";

test("BLS01 beaker vs straight tube article is an additive indexable resource page", () => {
  const page = getResourcePageBySlug(["beaker-vs-straight-tube-bong"]);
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
  assert.equal(page.datePublished, "2026-12-07");
  assert.equal(page.dateModified, "2026-12-07");
  assert.equal(AUTHORS[page.author].name, "Blouds Dispensary");
  assert.equal(SITE.name, "Blouds Dispensary");
  assert.equal(`${SITE.baseUrl}${page.path}`, `https://www.bloudsdispensary.ca${PATH}`);

  const body = page.bodyMarkdown ?? "";
  assert.match(body, /^# Beaker vs Straight Tube Bong: The Shape Question, Settled\n/);
  assert.match(body, /\n\nLast checked: 2026-12-02\n/);
  assert.match(body, /\n\| \| Beaker bong \| Straight tube bong \|\n/);
  assert.deepEqual(
    [...body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((match) => match[1]),
    ["/resources/how-often-to-change-bong-water"],
  );
  assert.equal(page.metaDescription.length <= 155, true);
  assert.equal((page.metaDescription.match(/\./g) ?? []).length, 1);
  assert.equal(body.includes(page.metaDescription), true);
  const blob = [page.h1, page.seoTitle, page.metaDescription, page.primaryKeyword, ...page.supportingKeywords, body].join("\n");
  assert.equal(blob.includes("3.5"), false);
  assert.doesNotMatch(blob, /\$|\bdeal\b|\bpromo\b|\bcoupon\b|Farmers Link|tel:/i);
  assert.doesNotMatch(blob, /\bhours\b|\bdelivery window\b|\bphone\b/i);
  assert.doesNotMatch(blob, /https?:\/\/(?!www\.bloudsdispensary\.ca)/i);
  assert.ok(getStaticResourceParams().some(({ slug }) => slug.join("/") === "beaker-vs-straight-tube-bong"));
});
