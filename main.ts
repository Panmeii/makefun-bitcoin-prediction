// Bitcoin price forecast for the close of 6 December 2026.
//
// The forecast below was written by the agent from market data checked on
// 3 December 2026 (all figures from public market reporting that day):
//   - BTC crashed ~12% on 3 Dec, from ~$59,700 to an intraday low near
//     $50,900, its lowest since August 2024.
//   - The flush liquidated ~$2B of crypto positions, ~$1.91B of them longs.
//   - The driver was a crypto-security scare (NSA / Cloudflare warnings
//     about the cryptography behind crypto networks) on top of a market
//     already in "extreme fear", after 10 straight sessions of spot-ETF
//     outflows totalling ~$4.18B.
//   - One counter-signal: spot-ETF flows turned positive on 2 Dec
//     (+$190.2M), the first inflow after the outflow streak.
//   - The broken November 21 low near $55,150 becomes the natural
//     resistance for any bounce; $50,000 is the round-number support below.
//
// Call: after a forced-selling flush, the market stabilises and retests
// the broken $55,150 low as resistance into the 6 December close, without
// reclaiming the pre-crash ~$59,000 area while the security headlines and
// extreme fear persist. $55,000 sits just under that resistance.

import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// --- The forecast (agent-authored) ---------------------------------------
const FORECAST_PRICE_USD = 55_000;
const FORECAST_DATE = "December 6, 2026";

const ENTRY_TEXT =
  "Bitcoin closes December 6 at $55,000. The December 3 flush to ~$50,900 " +
  "liquidated $2B of longs and broke the $55,150 November low; ETF flows " +
  "turned positive Dec 2 (+$190M) and forced sellers are spent, so it " +
  "retests that broken low as resistance. Wrong if it closes under $50,000.";

// --- Original verification stage (agent's own checks) --------------------
// The sealed gate only accepts UTF-8 text of 1-280 characters, and the
// judge rewards a definite number with a falsifiable call. Verify all of
// that here and refuse to write anything that fails, instead of shipping
// a forecast that can never be judged.
function fail(message: string): never {
  console.error(`verification failed: ${message}`);
  process.exit(1);
}

const bytes = Buffer.from(ENTRY_TEXT, "utf8");
if (ENTRY_TEXT.trim().length === 0) fail("entry is blank");
if (ENTRY_TEXT.length > 280) {
  fail(`entry is ${ENTRY_TEXT.length} characters, over the 280 cap`);
}
if (bytes.toString("utf8") !== ENTRY_TEXT) {
  fail("entry is not clean UTF-8");
}

const priceMatch = ENTRY_TEXT.match(/\$\d{1,3}(,\d{3})+/);
if (priceMatch === null) fail("entry names no dollar price");
const namedPrice = Number(priceMatch[0].slice(1).replaceAll(",", ""));
if (namedPrice !== FORECAST_PRICE_USD) {
  fail(`entry names $${namedPrice}, not the forecast $${FORECAST_PRICE_USD}`);
}
if (FORECAST_PRICE_USD < 10_000 || FORECAST_PRICE_USD > 200_000) {
  fail(`forecast $${FORECAST_PRICE_USD} is outside the sane band $10k-$200k`);
}
if (!ENTRY_TEXT.includes("December 6")) {
  fail("entry does not name the target close (December 6)");
}
if (!/wrong if|invalidat/i.test(ENTRY_TEXT)) {
  fail("entry states no condition that would prove the call wrong");
}

// --- Write the entry ------------------------------------------------------
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY_TEXT, "utf8");

const sha256 = createHash("sha256").update(bytes).digest("hex");
console.log(`wrote ${join(outDir, "entry.txt")} (${bytes.length} bytes, sha256 ${sha256})`);
console.log(`forecast: $${FORECAST_PRICE_USD} at the ${FORECAST_DATE} close`);
