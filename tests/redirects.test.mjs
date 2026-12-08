import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// Parse redirects.ts constants without requiring TS compilation in node --test
const redirectsSrc = fs.readFileSync(
  path.join(process.cwd(), "src/lib/redirects.ts"),
  "utf8"
);

function extractObjectMap(source, name) {
  const re = new RegExp(`export const ${name}[^=]*=\\s*(\\{[\\s\\S]*?\\});`);
  const match = source.match(re);
  assert.ok(match, `Could not find ${name} in redirects.ts`);
  // Convert simple TS object literal to JSON
  const jsonLike = match[1]
    .replace(/(\w+)\s*:/g, '"$1":')
    .replace(/,\s*}/g, "}");
  return JSON.parse(jsonLike);
}

test("city slug redirects have no chains or loops", () => {
  const cityMap = extractObjectMap(redirectsSrc, "CITY_SLUG_REDIRECTS");
  const sources = new Set(Object.keys(cityMap));
  for (const [oldSlug, newSlug] of Object.entries(cityMap)) {
    assert.notEqual(oldSlug, newSlug, `Self-loop on city ${oldSlug}`);
    assert.equal(
      sources.has(newSlug),
      false,
      `Redirect chain detected: ${oldSlug} -> ${newSlug} -> ${cityMap[newSlug]}`
    );
  }
});
