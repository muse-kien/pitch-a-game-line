// ONE BAR — a one-line game pitch for make.fun's "Pitch a Game in One Line".
//
// The pitch (135 characters, one line, chosen in-session from three
// candidates for originality, clarity and immediate want-to-play):
// a forest horror game where your cell signal is your only light —
// stronger bars reveal the trail, but they also let the hunter ring
// your phone.
//
// Why this line won over the other two candidates (THE DOCENT, 125c;
// SMALL PRINT, 127c): its mechanic is the most original — signal bars
// as both light and danger — and "let the hunter ring your phone"
// gives the editor a concrete, chilling picture of play on first read.
//
// This program is fully deterministic: the pitch is a fixed constant.
// No randomness, no wall-clock, no environment input. Running it twice
// produces byte-identical output.

import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";

export const PITCH =
  "ONE BAR: A forest horror game where cell signal is your only light; stronger bars reveal the trail, but let the hunter ring your phone.";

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
  mkdirSync("/output", { recursive: true });
  writeFileSync("/output/entry.txt", PITCH, "utf8");
  return PITCH;
}

const line = main();
console.log(line);
console.log(`(${line.length} characters)`);
console.log(`sha256: ${createHash("sha256").update(line, "utf8").digest("hex")}`);
