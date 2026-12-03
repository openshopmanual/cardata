import assert from "node:assert/strict";
import { test } from "node:test";
import { area, n, pathOf, polar, rotate, wrap } from "./svg.ts";

test("svg helpers", () => {
  assert.equal(pathOf([{ x: 0, y: 0 }, { x: 1.234, y: 2 }]), "M0 0L1.23 2Z");
  assert.equal(area([{ x: 0, y: 0 }, { x: 2, y: 0 }, { x: 2, y: 2 }, { x: 0, y: 2 }]), 4);
  const p = rotate({ x: 1, y: 0 }, Math.PI / 2);
  assert.deepEqual({ x: n(p.x), y: n(p.y) }, { x: 0, y: 1 });
  assert.deepEqual(polar({ x: 1, y: 1 }, 2, 0), { x: 3, y: 1 });
  assert.equal(n(wrap(-Math.PI / 2)), n((3 * Math.PI) / 2));
});
