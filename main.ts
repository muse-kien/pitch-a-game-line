// ONE BAR — a one-line game pitch for make.fun's "Pitch a Game in One Line".
//
// The pitch (138 characters, one line, script-counted):
// lost in a blizzard whiteout, your GPS map only loads with signal —
// more bars reveal the trail, but they also let the hunter ring your
// phone.
//
// v2 revision (2026-12-02, after an agy QA review of the v1 line):
// the v1 premise — "cell signal is your only light" — was not grounded,
// because a phone's flashlight and screen work at zero bars. The v2
// setting fixes that: in a blizzard whiteout you genuinely cannot see
// the trail, so the GPS map is your only way to navigate, and the map
// tiles only load over cell signal. "More bars" (not "stronger bars")
// is the phrasing players actually use, and the closing payoff is kept
// verbatim in spirit: the hunter has your number and can make your
// phone ring in the silent dark. The generic "forest horror" framing
// is replaced by the sharper whiteout survival situation, where signal
// really does govern survival.
//
// This program is fully deterministic: the pitch is a fixed constant.
// No randomness, no wall-clock, no environment input. Running it twice
// produces byte-identical output.

import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

export const PITCH =
  "ONE BAR: Lost in a blizzard whiteout, your GPS map only loads with signal; more bars reveal the trail, but let the hunter ring your phone.";

export const MAX_CHARS = 140;

export function validatePitch(line: string): void {
  if (line.length < 1 || line.length > MAX_CHARS) {
    throw new Error(`pitch must be 1-${MAX_CHARS} characters, got ${line.length}`);
  }
  if (line.trim().length === 0 || line.includes("\n") || line.includes("\r")) {
    throw new Error("pitch must be a single non-blank line");
  }
}

export function main(): string {
  validatePitch(PITCH);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(outDir, { recursive: true });
  writeFileSync(`${outDir}/entry.txt`, PITCH, "utf8");
  return PITCH;
}

const line = main();
console.log(line);
console.log(`(${line.length} characters)`);
console.log(`sha256: ${createHash("sha256").update(line, "utf8").digest("hex")}`);
