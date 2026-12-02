// Tests for the ONE BAR pitch (main.ts).
// Asserts: length <= 140 chars, exactly one line, deterministic output
// (two runs produce the same bytes and the same sha256 of the pitch).
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import assert from "node:assert";

const EXPECTED =
  "ONE BAR: A forest horror game where cell signal is your only light; stronger bars reveal the trail, but let the hunter ring your phone.";

function runMain() {
  execFileSync(process.execPath, ["main.ts"], { stdio: "pipe" });
  return readFileSync("/output/entry.txt", "utf8");
}

// Length: script-counted, not trusted from any note.
assert.strictEqual(EXPECTED.length, 135, `expected 135 chars, got ${EXPECTED.length}`);
assert.ok(EXPECTED.length <= 140, "pitch exceeds 140 characters");

// Single line, no blank, no trailing newline in the entry file.
assert.ok(!EXPECTED.includes("\n") && !EXPECTED.includes("\r"), "pitch must be one line");
assert.ok(EXPECTED.trim().length > 0, "pitch must not be blank");

// Determinism: two runs, same bytes, same sha256.
const first = runMain();
const second = runMain();
assert.strictEqual(first, EXPECTED, "first run output must equal the pitch exactly");
assert.strictEqual(second, EXPECTED, "second run output must equal the pitch exactly");
assert.strictEqual(first, second, "two runs must produce identical output");
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
assert.strictEqual(sha(first), sha(second), "sha256 must match across runs");
assert.strictEqual(sha(first), sha(EXPECTED), "entry sha256 must match the pitch");

console.log(`PASS: pitch is ${EXPECTED.length}/140 chars, one line, deterministic`);
console.log(`sha256(entry.txt) = ${sha(first)}`);
