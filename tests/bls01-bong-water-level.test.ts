import assert from "node:assert/strict";
import test from "node:test";
import { AUTHORS, SITE, getResourcePageBySlug, getStaticResourceParams } from "../app/resources/resourceData.ts";

const H1 = "How Much Water to Put in a Bong: The Level That Bubbles Without Splashing";
const PATH = "/resources/how-much-water-to-put-in-a-bong";

test("BLS01 bong water level article is an additive indexable resource page", () => {
  const page = getResourcePageBySlug(["how-much-water-to-put-in-a-bong"]);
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
  assert.equal(page.datePublished, "2026-12-29");
  assert.equal(page.dateModified, "2026-12-29");
  assert.equal(AUTHORS[page.author].name, "Blouds Dispensary");
  assert.equal(SITE.name, "Blouds Dispensary");
  assert.equal(`${SITE.baseUrl}${page.path}`, `https://www.bloudsdispensary.ca${PATH}`);

  const body = page.bodyMarkdown ?? "";
  assert.match(body, /^# How Much Water to Put in a Bong: The Level That Bubbles Without Splashing\n/);
  assert.match(body, /\n\nLast checked: 2026-12-22\n/);
  assert.match(body, /\n\| Bong type \| Where to look \| Level guide \|\n/);
  assert.match(body, /\n\| Sign \| Too high \| Too low \|\n/);
  assert.deepEqual(
    [...body.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)].map((match) => match[1]),
    ["/resources/beaker-vs-straight-tube-bong", "/resources/how-often-to-change-bong-water"],
  );
  assert.equal(page.metaDescription.length <= 155, true);
  assert.equal((page.metaDescription.match(/\./g) ?? []).length, 1);
  assert.equal(body.includes(page.metaDescription), true);
  const blob = [page.h1, page.seoTitle, page.metaDescription, page.primaryKeyword, ...page.supportingKeywords, body].join("\n");
  assert.equal(blob.includes("3.5"), false);
  assert.doesNotMatch(blob, /\$|\bdeal\b|\bpromo\b|\bcoupon\b|Farmers Link|tel:/i);
  assert.doesNotMatch(blob, /\bhours\b|\bdelivery window\b|\bphone\b/i);
  assert.doesNotMatch(blob, /https?:\/\/(?!www\.bloudsdispensary\.ca)/i);
  assert.ok(getStaticResourceParams().some(({ slug }) => slug.join("/") === "how-much-water-to-put-in-a-bong"));
});
