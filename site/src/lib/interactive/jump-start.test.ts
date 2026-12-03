import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BATTERIES,
  CLAMP_R,
  CLAMPS,
  CONNECT_ORDER,
  DATA_PARTS,
  ENGINE,
  POINTS,
  REMOVE_ORDER,
  START_STEP,
  STEP_STARTS,
  STEPS,
  TOTAL,
  VENTS,
  announcement,
  cableCurve,
  clampPosition,
  frame,
  previewSvg,
  sceneMarkup,
  settledTime,
  stepAt,
  type ClampId,
  type Pt,
} from "./jump-start.ts";

const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const inside = (p: Pt, b: { x: number; y: number; w: number; h: number }) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
const connectSteps = STEPS.filter((s) => s.kind === "connect");
const removeSteps = STEPS.filter((s) => s.kind === "remove");
/** Every 20 ms of the whole sequence. */
const samples = Array.from({ length: Math.round(TOTAL / 0.02) + 1 }, (_, i) => i * 0.02);

test("the steps: get ready, four connections, start the cars, four removals", () => {
  assert.deepEqual(
    STEPS.map((s) => s.kind),
    ["ready", "connect", "connect", "connect", "connect", "start", "remove", "remove", "remove", "remove"],
  );
  assert.equal(START_STEP, 5);
});

test("the cables go on in exactly this order", () => {
  const order = connectSteps.map((s) => ({ cable: CLAMPS[s.clamp!].cable, to: CLAMPS[s.clamp!].to }));
  assert.deepEqual(order, [
    { cable: "red", to: "dead+" }, // 1. red on the dead battery's +
    { cable: "red", to: "good+" }, // 2. red on the good battery's +
    { cable: "black", to: "good-" }, // 3. black on the good battery's −
    { cable: "black", to: "ground" }, // 4. black on bare metal on the dead car's engine
  ]);
  assert.deepEqual(connectSteps.map((s) => s.clamp), CONNECT_ORDER);
});

test("the 4th connection is the ground point on the dead car's engine, not the dead battery's −", () => {
  const last = CLAMPS[CONNECT_ORDER[3]];
  assert.equal(last.to, "ground");
  assert.notEqual(last.to, "dead-");
  // Nothing ever goes on the dead battery's − terminal.
  assert.ok(Object.values(CLAMPS).every((c) => c.to !== "dead-"));
  // The ground point is on the engine block, off the battery, and well away from its vents.
  assert.ok(inside(POINTS.ground, ENGINE));
  assert.ok(!inside(POINTS.ground, BATTERIES.dead));
  for (const v of VENTS.dead) assert.ok(dist(POINTS.ground, v) > 120, "ground point is away from the vents");
  assert.ok(dist(POINTS.ground, POINTS["dead-"]) > 80);
});

test("the cables come off in exactly the reverse order", () => {
  assert.deepEqual(REMOVE_ORDER, [...CONNECT_ORDER].reverse());
  assert.deepEqual(removeSteps.map((s) => s.clamp), [...connectSteps.map((s) => s.clamp)].reverse());
  // The first clamp off is the ground clamp; the last off is the first on.
  assert.equal(removeSteps[0].clamp, "black-ground");
  assert.equal(removeSteps[3].clamp, "red-dead");
});

test("every step has a title and text, and an announcement", () => {
  STEPS.forEach((s, i) => {
    assert.ok(s.title.trim().length > 5, `step ${i} title`);
    assert.ok(s.text.trim().length > 20, `step ${i} text`);
    assert.ok(s.duration > 0);
    assert.ok(announcement(i).includes(s.text));
    if (i > 0) assert.ok(announcement(i).startsWith(`Step ${i} of ${STEPS.length - 1}`));
  });
});

test("red goes on + terminals only, black never on a +", () => {
  for (const c of Object.values(CLAMPS)) {
    if (c.cable === "red") assert.match(c.to, /\+$/);
    else assert.doesNotMatch(c.to, /\+$/);
  }
});

test("timeline: steps follow each other, and Back/Next stop inside the right step", () => {
  assert.equal(STEP_STARTS[0], 0);
  STEPS.forEach((s, i) => {
    if (i) assert.equal(STEP_STARTS[i], STEP_STARTS[i - 1] + STEPS[i - 1].duration);
    assert.equal(stepAt(STEP_STARTS[i]).index, i);
    const settled = settledTime(i);
    assert.ok(settled >= STEP_STARTS[i] && settled < STEP_STARTS[i] + s.duration);
    assert.equal(stepAt(settled).index, i);
  });
  assert.equal(TOTAL, STEPS.reduce((a, s) => a + s.duration, 0));
  assert.equal(stepAt(TOTAL + 5).index, STEPS.length - 1);
  assert.equal(stepAt(-1).index, 0);
});

test("clamps start parked and end on their point", () => {
  for (const id of CONNECT_ORDER) {
    assert.deepEqual(clampPosition(id, 0), CLAMPS[id].parked);
    const end = clampPosition(id, 1), to = POINTS[CLAMPS[id].to];
    assert.ok(dist(end, to) < 1e-9);
  }
});

test("each settled step shows exactly the clamps that should be on", () => {
  const on = (i: number) => CONNECT_ORDER.filter((id) => frame(settledTime(i)).progress[id] >= 1);
  assert.deepEqual(on(0), []);
  for (let k = 1; k <= 4; k++) assert.deepEqual(on(k), CONNECT_ORDER.slice(0, k));
  assert.deepEqual(on(START_STEP), CONNECT_ORDER);
  for (let j = 1; j <= 4; j++) assert.deepEqual(on(START_STEP + j), CONNECT_ORDER.slice(0, 4 - j));
  // Off means back where it started.
  const end = frame(TOTAL);
  for (const id of CONNECT_ORDER) assert.ok(dist(end.clamps[id], CLAMPS[id].parked) < 1e-9);
});

test("the circuit closes at the 4th connection, with the spark at the ground point", () => {
  for (const t of samples) {
    const f = frame(t);
    assert.equal(f.circuit, CONNECT_ORDER.every((id) => f.progress[id] >= 1), `t=${t}`);
    // Current only flows through a closed circuit.
    assert.ok(f.flow.every((d) => d.on === f.circuit));
    if (f.spark.scale > 0) {
      assert.equal(f.step.clamp, "black-ground");
      assert.equal(f.step.kind, "connect");
      assert.ok(f.circuit);
      assert.deepEqual({ x: f.spark.x, y: f.spark.y }, POINTS.ground);
    }
  }
  const s4 = frame(settledTime(4));
  assert.ok(s4.circuit && s4.spark.scale > 0 && s4.haze > 0 && s4.notHere);
  for (const i of [0, 1, 2, 3, 5, 6, 7, 8, 9]) assert.equal(frame(settledTime(i)).spark.scale, 0, `no spark in step ${i}`);
  // Taking the ground clamp off opens the circuit.
  assert.ok(!frame(settledTime(START_STEP + 1)).circuit);
});

test("the good car starts first, then the dead one", () => {
  const before = frame(settledTime(4));
  assert.deepEqual(before.running, { good: false, dead: false });
  let goodFrom = Infinity, deadFrom = Infinity;
  for (const t of samples) {
    const f = frame(t);
    if (f.running.good) goodFrom = Math.min(goodFrom, t);
    if (f.running.dead) deadFrom = Math.min(deadFrom, t);
    if (f.running.dead) assert.ok(f.running.good, "the dead car never runs without the good one");
  }
  assert.ok(goodFrom >= STEP_STARTS[START_STEP]);
  assert.ok(deadFrom - goodFrom >= 3, "the good car runs a while first");
  assert.deepEqual(frame(settledTime(START_STEP)).running, { good: true, dead: true });
  // Both cables are still on while the dead car starts.
  assert.ok(frame(STEP_STARTS[START_STEP] + 4.6).circuit);
});

test("clamps never touch each other, and a cable never runs over a clamp of the other colour", () => {
  const pairs = CONNECT_ORDER.flatMap((a, i) => CONNECT_ORDER.slice(i + 1).map((b) => [a, b] as [ClampId, ClampId]));
  for (const t of samples) {
    const f = frame(t);
    for (const [a, b] of pairs) assert.ok(dist(f.clamps[a], f.clamps[b]) > 2 * CLAMP_R + 2, `${a} and ${b} touch at t=${t}`);
    for (const cable of ["red", "black"] as const) {
      const curve = cableCurve(cable, f.progress);
      const others = CONNECT_ORDER.filter((id) => CLAMPS[id].cable !== cable);
      for (let k = 0; k <= 40; k++) {
        const u = k / 40, v = 1 - u;
        const w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
        const p = { x: w.reduce((s, c, i) => s + c * curve[i].x, 0), y: w.reduce((s, c, i) => s + c * curve[i].y, 0) };
        for (const id of others) assert.ok(dist(p, f.clamps[id]) > CLAMP_R + 4, `${cable} cable over ${id} at t=${t}`);
      }
    }
  }
});

test("the markup has every part the component updates, and the preview is an SVG document", () => {
  const markup = sceneMarkup(frame(0));
  for (const part of DATA_PARTS) assert.ok(markup.includes(`data-part="${part}"`), part);
  const svg = previewSvg(settledTime(4));
  assert.match(svg, /^<svg [^>]*viewBox="0 0 600 400"/);
  assert.ok(svg.endsWith("</svg>"));
  assert.doesNotMatch(svg, /var\(--/);
});
