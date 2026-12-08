import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const NEXT_DIR = path.join(process.cwd(), ".next");

const BUDGETS = {
  sharedKb: 55,
  cssKb: 20,
  homeKb: 90,
  ratesKb: 70,
  schemesDocsKb: 80,
  otherKb: 100,
};

function gzipSizeKb(relPath) {
  const clean = relPath.replace(/^\/_next\//, "");
  const full = path.join(NEXT_DIR, clean);
  if (!fs.existsSync(full)) return 0;
  return zlib.gzipSync(fs.readFileSync(full)).length / 1024;
}

function readJson(relPath) {
  const full = path.join(NEXT_DIR, relPath);
  if (!fs.existsSync(full)) return null;
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function getRouteBudgetKb(route) {
  if (route === "/" || route === "/(root)/page" || route === "/[locale]/page") {
    return BUDGETS.homeKb;
  }
  if (route.includes("/rates")) return BUDGETS.ratesKb;
  if (route.includes("/schemes") || route.includes("/documents")) {
    return BUDGETS.schemesDocsKb;
  }
  return BUDGETS.otherKb;
}

function measureCssKb() {
  let total = 0;
  for (const sub of ["static/css", "static/chunks"]) {
    const dir = path.join(NEXT_DIR, sub);
    if (!fs.existsSync(dir)) continue;
    for (const entry of fs.readdirSync(dir)) {
      if (entry.endsWith(".css")) {
        total += gzipSizeKb(path.join(sub, entry));
      }
    }
  }
  return total;
}

function main() {
  if (!fs.existsSync(NEXT_DIR)) {
    console.error("ERROR: .next directory not found. Run `npm run build` first.");
    process.exit(1);
  }

  const buildManifest = readJson("build-manifest.json");
  const rootMain = new Set(buildManifest?.rootMainFiles ?? []);
  const polyfills = new Set(buildManifest?.polyfillFiles ?? []);

  let sharedKb = 0;
  for (const file of rootMain) {
    if (file.endsWith(".js")) sharedKb += gzipSizeKb(file);
  }

  let polyfillKb = 0;
  for (const file of polyfills) {
    if (file.endsWith(".js")) polyfillKb += gzipSizeKb(file);
  }

  const totalCssKb = measureCssKb();

  console.log("=== SATHI SIZE BUDGET REPORT (gzipped) ===");
  console.log(
    `Framework/Shared JS (rootMainFiles): ${sharedKb.toFixed(2)} KB (target <= ${BUDGETS.sharedKb} KB)`
  );
  console.log(`Polyfills JS (legacy only): ${polyfillKb.toFixed(2)} KB`);
  console.log(
    `Total CSS: ${totalCssKb.toFixed(2)} KB / ${BUDGETS.cssKb} KB`
  );

  let failed = false;
  if (totalCssKb > BUDGETS.cssKb) {
    console.error(`FAIL: Total CSS exceeds ${BUDGETS.cssKb} KB`);
    failed = true;
  }

  const routes = buildManifest?.pagesChunkGroupBootstrapParams ?? {};
  console.log("\nRoute JS Breakdown:");
  for (const [route, info] of Object.entries(routes).sort(([a], [b]) =>
    a.localeCompare(b)
  )) {
    if (route.startsWith("/_")) continue;
    const allChunks = new Set([...(info.otherChunks ?? []), ...rootMain]);
    let totalRouteKb = 0;
    let appOnlyKb = 0;
    for (const file of allChunks) {
      if (!file.endsWith(".js")) continue;
      const sz = gzipSizeKb(file);
      totalRouteKb += sz;
      if (!rootMain.has(file)) appOnlyKb += sz;
    }
    const limit = getRouteBudgetKb(route);
    console.log(
      `  ${route}: total=${totalRouteKb.toFixed(2)} KB (app-only=${appOnlyKb.toFixed(2)} KB) | budget=${limit} KB`
    );
  }

  if (failed) {
    process.exit(1);
  }
}

main();
