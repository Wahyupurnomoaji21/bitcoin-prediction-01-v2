// Bitcoin Prediction Price Tomorrow — v2 entry program.
//
// What it does: composes one short forecast for the 6 Dec 2026 close
// (a specific USD price, the reasoning behind it, and the level that
// would prove it wrong) and writes it to entry.txt under
// $MAKEFUN_OUTPUT_DIR. Before writing anything it runs every
// competition gate as a named check, so a bad entry fails loudly
// instead of reaching the judge.
//
// v2 call (fresh live data, 4 Dec 2026 ~07:35 UTC, re-checked 07:39 UTC):
// BTC $51,306, -8.73% in 24h, 24h range $50,923-$56,301. The tape flushed
// -9.6% peak-to-trough and is now hugging the intraday low, so the
// call is an oversold relief bounce, not a continuation of the drop.
// (First check 07:35 UTC: $51,313, -8.3%; second check 07:39 UTC:
// $51,306, -8.73% — price flat near the low, thesis unchanged.)

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// Forecast parts, kept separate so each can be reasoned about alone.
const FORECAST = {
  dateLabel: "6 Dec",
  // Relief bounce: ~5% short-covering recovery off the $51,300 area.
  price: "$53,900",
  // Peak-to-trough size of the flush, measured live on 4 Dec.
  flushPct: "-9.6%",
  flushLow: "$50,923",
  // Round number buyers are already defending.
  defendLevel: "$51,000",
  // A daily close under the intraday low voids the bounce thesis.
  breakLevel: "$50,900",
  // Next stop if the low gives way.
  nextDown: "$48,500",
};

function buildEntry(f: typeof FORECAST): string {
  const call =
    `Bitcoin closes ${f.dateLabel} at ${f.price}. ` +
    `A ${f.flushPct} peak-to-trough flush to ${f.flushLow} left the tape ` +
    `stretched and oversold, and dip buyers are already defending the ` +
    `${f.defendLevel} round number.`;
  const wrong =
    ` Wrong if the daily close breaks ${f.breakLevel} — then the low ` +
    `gives way and ${f.nextDown} is next.`;
  return call + wrong;
}

type Gate = { label: string; ok: (text: string) => boolean };

const GATES: Gate[] = [
  { label: "non-empty", ok: (t) => t.trim().length > 0 },
  { label: "1-280 chars", ok: (t) => t.length >= 1 && t.length <= 280 },
  {
    label: "specific dollar price",
    ok: (t) => /\$\d{1,3}(,\d{3})+/.test(t),
  },
  { label: "names the 6 Dec close", ok: (t) => /6 Dec/.test(t) },
  {
    label: "price plus reasoning",
    ok: (t) => t.split(/(?<=[.!?])\s+/).filter((s) => s.length > 0).length >= 2,
  },
  {
    label: "states what proves it wrong",
    ok: (t) => /Wrong if/i.test(t),
  },
  {
    label: "valid UTF-8 round-trip",
    ok: (t) => Buffer.from(t, "utf8").toString("utf8") === t,
  },
];

function runGates(text: string): void {
  for (const gate of GATES) {
    if (!gate.ok(text)) {
      throw new Error(`entry gate failed: ${gate.label}`);
    }
  }
}

// Every path derives from this file's own URL plus the output-dir
// env var, so the program works no matter where the grader runs it.
function resolvePaths(): { homeDir: string; outPath: string } {
  const homeDir = dirname(fileURLToPath(import.meta.url));
  // An empty-string env var must fall back like an unset one, otherwise
  // resolve("") would silently point at the caller's working directory.
  const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
  return { homeDir, outPath: join(outDir, "entry.txt") };
}

function main(): void {
  const text = buildEntry(FORECAST);
  runGates(text);

  const { homeDir, outPath } = resolvePaths();
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, text, "utf8");
  console.log(
    `wrote ${outPath} (${text.length} chars) — entry built from ${homeDir}`,
  );
}

main();
