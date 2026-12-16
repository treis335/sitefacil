import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const ci = readFileSync(".github/workflows/ci.yml", "utf8");

test("Vercel and CI use the same pinned Node.js major", () => {
  assert.equal(pkg.engines.node, "22.x");
  assert.match(ci, /node-version:\s*22\b/);
});
