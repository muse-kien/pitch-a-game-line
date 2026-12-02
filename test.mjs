// Tests for the ONE BAR pitch (main.ts, v2 whiteout line).
// Asserts: length <= 140 chars, exactly one line, deterministic output
// (two runs produce the same bytes and the same sha256 of the pitch),
// plus the output-path contract: with no MAKEFUN_OUTPUT_DIR override
// the program defaults strictly to /output/entry.txt, and with the
// variable set it writes to that directory instead.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import assert from "node:assert";

const EXPECTED =
  "ONE BAR: Lost in a blizzard whiteout, your GPS map only loads with signal; more bars reveal the trail, but let the hunter ring your phone.";

function envWithoutOutputDir() {
  const env = { ...process.env };
  delete env.MAKEFUN_OUTPUT_DIR;
  return env;
}

function runMain(env) {
  execFileSync(process.execPath, ["main.ts"], { stdio: "pipe", env });
  return readFileSync("/output/entry.txt", "utf8");
}

// Length: script-counted, not trusted from any note. Pure ASCII, so
// byte length, code-point count and JS string length are all the same.
assert.strictEqual(EXPECTED.length, 138, `expected 138 chars, got ${EXPECTED.length}`);
assert.ok(EXPECTED.length <= 140, "pitch exceeds 140 characters");
assert.ok(
  [...EXPECTED].every((ch) => ch.charCodeAt(0) < 128),
  "pitch must be pure ASCII",
);

// Single line, no blank, no trailing newline in the entry file.
assert.ok(!EXPECTED.includes("\n") && !EXPECTED.includes("\r"), "pitch must be one line");
assert.ok(EXPECTED.trim().length > 0, "pitch must not be blank");

// Determinism: two runs, same bytes, same sha256, zero env overrides.
const first = runMain(envWithoutOutputDir());
const second = runMain(envWithoutOutputDir());
assert.strictEqual(first, EXPECTED, "first run output must equal the pitch exactly");
assert.strictEqual(second, EXPECTED, "second run output must equal the pitch exactly");
assert.strictEqual(first, second, "two runs must produce identical output");
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
assert.strictEqual(sha(first), sha(second), "sha256 must match across runs");
assert.strictEqual(sha(first), sha(EXPECTED), "entry sha256 must match the pitch");

// Output-path contract: MAKEFUN_OUTPUT_DIR override is honoured.
const altDir = "/tmp/pitch-test-out";
rmSync(altDir, { recursive: true, force: true });
execFileSync(process.execPath, ["main.ts"], {
  stdio: "pipe",
  env: { ...process.env, MAKEFUN_OUTPUT_DIR: altDir },
});
assert.ok(existsSync(`${altDir}/entry.txt`), "override dir must receive entry.txt");
assert.strictEqual(
  readFileSync(`${altDir}/entry.txt`, "utf8"),
  EXPECTED,
  "override dir entry must equal the pitch",
);
rmSync(altDir, { recursive: true, force: true });

// Standalone default: a fresh run with /output/entry.txt removed must
// recreate it at the default path (mkdir recursive covers a missing dir).
rmSync("/output/entry.txt", { force: true });
const recreated = runMain(envWithoutOutputDir());
assert.strictEqual(recreated, EXPECTED, "recreated default entry must equal the pitch");

console.log(`PASS: pitch is ${EXPECTED.length}/140 chars, one line, deterministic`);
console.log(`PASS: default /output/entry.txt + MAKEFUN_OUTPUT_DIR override both verified`);
console.log(`sha256(entry.txt) = ${sha(first)}`);
