#!/usr/bin/env node
import { auditUrl } from "../src/audit.mjs";

const args = process.argv.slice(2);
const asJson = args.includes("--json");
const url = args.find((a) => !a.startsWith("--"));

if (!url) {
  console.error("Usage: gtm-audit <https://example.com/> [--json]");
  process.exit(1);
}

try {
  const result = await auditUrl(url);
  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`${result.url} — ${result.score}/${result.max}`);
    if (result.missing.length) {
      console.log(`Missing: ${result.missing.join(", ")}`);
    } else {
      console.log("PERFECT 11/11 OUTER-WORLD DISCOVERABILITY!");
    }
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
