import assert from "node:assert/strict";
import { test } from "node:test";
import {
  analyseCycle, apex, apexTheta, CLEARANCE, chamberArea, chamberAt, chamberPolygon, cycle, cycleDeg, DEG, E, envelopeAt,
  exhaustOpen, exhaustPortTheta, FIXED_PITCH, FIXED_TEETH, frame, gasOf, gearContact, housingPoint,
  innerEnvelope, intakeOpen, intakePort, PISTON, pistonPinY, pistonStroke, PLUGS, plugTheta, previewSvg, R, RING_PHASE, RING_PITCH, RING_TEETH,
  rotorAngle, rotorCentre, rotorOutline, SPARK, sparkAt, STROKE_SAYS, STROKES, strokeOf, strokeStarts, svgMarkup,
  toWorld,
} from "./rotary-engine.ts";
import { area, type Pt } from "./svg.ts";

const TAU = 2 * Math.PI;
const near = (a: number, b: number, tol: number, msg?: string) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} vs ${b} (±${tol})`);
/** A small seeded PRNG, so "random" shaft angles are the same every run. */
const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);

/* An independent check of "is this point inside the housing?", not using the scene's own code:
   the housing is star-shaped around the shaft centre (tested below), so compare the point's
   distance with the housing's distance in the same direction. */
const HT = Array.from({ length: 20000 }, (_, i) => {
  const p = housingPoint((TAU * i) / 20000);
  return { a: Math.atan2(p.y, p.x), r: Math.hypot(p.x, p.y) };
});
function housingRadiusAt(angle: number): number {
  // Polar angle grows with θ (tested), so bisect over θ.
  const target = ((angle % TAU) + TAU) % TAU, ang = (th: number) => { const p = housingPoint(th), a = Math.atan2(p.y, p.x); return ((a % TAU) + TAU) % TAU; };
  let lo = 0, hi = TAU;
  // Shift so the search interval starts at polar angle 0 (θ = 0 has polar angle 0).
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (ang(mid) < target) lo = mid;
    else hi = mid;
  }
  const p = housingPoint((lo + hi) / 2);
  return Math.hypot(p.x, p.y);
}
/** Euclidean distance from p to the housing curve (local search around the nearest polar sample). */
function distToHousing(p: Pt): number {
  let best = Infinity, bestTh = 0;
  for (let i = 0; i < 720; i++) {
    const th = (TAU * i) / 720, h = housingPoint(th), d = Math.hypot(h.x - p.x, h.y - p.y);
    if (d < best) [best, bestTh] = [d, th];
  }
  let lo = bestTh - TAU / 720, hi = bestTh + TAU / 720;
  const f = (th: number) => { const h = housingPoint(th); return Math.hypot(h.x - p.x, h.y - p.y); };
  for (let i = 0; i < 50; i++) {
    const m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
    if (f(m1) < f(m2)) hi = m2;
    else lo = m1;
  }
  return f((lo + hi) / 2);
}

test("housing is the 13B-sized epitrochoid, star-shaped around the shaft centre", () => {
  near(housingPoint(0).x, R + E, 1e-9, "major semi-axis");
  near(housingPoint(Math.PI / 2).y, R - E, 1e-9, "minor semi-axis");
  let prev = -Infinity;
  for (const { a } of HT.slice(1, 10000)) {
    assert.ok(a > prev, "polar angle grows with θ");
    prev = a;
  }
  near(housingRadiusAt(Math.PI / 2), R - E, 1e-6);
});

test("every apex lies on the housing at every shaft angle", () => {
  const rand = rng(1);
  for (let i = 0; i < 400; i++) {
    const phi = rand() * 3 * TAU;
    for (let k = 0; k < 3; k++) {
      // From the definition: rotor centre + R towards the apex, rotor turned by φ/3.
      const c = rotorCentre(phi), a = phi / 3 + (TAU * k) / 3, p = { x: c.x + R * Math.cos(a), y: c.y + R * Math.sin(a) };
      assert.deepEqual(apex(phi, k), p);
      assert.ok(distToHousing(p) < 1e-6, `apex ${k} at φ=${phi} is ${distToHousing(p)} mm off the housing`);
    }
  }
});

test("rotor centre orbits at e; the rotor turns one third as fast, the same way", () => {
  for (const phi of [0, 1, 2.5, 7, 15]) {
    near(Math.hypot(rotorCentre(phi).x, rotorCentre(phi).y), E, 1e-12);
    near(rotorAngle(phi), phi / 3, 1e-12);
  }
  // Three shaft turns = one rotor turn, and both angles grow together.
  near(rotorAngle(3 * TAU), TAU, 1e-12);
  assert.ok(rotorAngle(1) > rotorAngle(0));
});

test("the 3 : 2 gears force the 3 : 1 ratio: the ring gear rolls on the fixed gear without slipping", () => {
  assert.equal(RING_TEETH * 2, FIXED_TEETH * 3, "3 : 2 teeth");
  near(RING_PITCH - FIXED_PITCH, E, 1e-12, "pitch radii differ by the eccentricity");
  near((TAU * RING_PITCH) / RING_TEETH, (TAU * FIXED_PITCH) / FIXED_TEETH, 1e-12, "same tooth pitch");
  const rand = rng(2), h = 1e-6;
  for (let i = 0; i < 100; i++) {
    const phi = rand() * 3 * TAU, p = gearContact(phi);
    // The contact point is on both pitch circles…
    near(Math.hypot(p.x, p.y), FIXED_PITCH, 1e-9);
    const c = rotorCentre(phi);
    near(Math.hypot(p.x - c.x, p.y - c.y), RING_PITCH, 1e-9);
    // …and the ring gear's material point there is momentarily still (pure rolling).
    const q = { x: p.x - c.x, y: p.y - c.y }, local = { x: q.x * Math.cos(-phi / 3) - q.y * Math.sin(-phi / 3), y: q.x * Math.sin(-phi / 3) + q.y * Math.cos(-phi / 3) };
    const a = toWorld(local, phi - h), b = toWorld(local, phi + h);
    near(Math.hypot(b.x - a.x, b.y - a.y) / (2 * h), 0, 1e-6, "slip speed");
  }
  // A rotor turning at any other rate would slip: try φ/2.
  const phi = 1, c = rotorCentre(phi), p = gearContact(phi), q = { x: p.x - c.x, y: p.y - c.y };
  const at = (f: number) => { const ang = f / 2; return { x: rotorCentre(f).x + q.x * Math.cos(ang - phi / 2) - q.y * Math.sin(ang - phi / 2), y: rotorCentre(f).y + q.x * Math.sin(ang - phi / 2) + q.y * Math.cos(ang - phi / 2) }; };
  assert.ok(Math.hypot(at(phi + h).x - at(phi - h).x, at(phi + h).y - at(phi - h).y) / (2 * h) > 1);
});

test("drawn gear teeth mesh: a ring tooth always sits in a gap of the fixed gear", () => {
  const rand = rng(3);
  for (let i = 0; i < 200; i++) {
    const phi = rand() * 3 * TAU, contact = phi + Math.PI;
    // Fixed gear: tooth centres at multiples of 360°/24. Ring: at RING_PHASE + j·360°/36, turned by φ/3.
    const fixedFrac = (((contact / (TAU / FIXED_TEETH)) % 1) + 1) % 1;
    const ringFrac = ((((contact - phi / 3 - RING_PHASE) / (TAU / RING_TEETH)) % 1) + 1) % 1;
    // Both pitch circles run the same way at the contact (internal mesh), so the ring's teeth must
    // sit exactly half a tooth along from the fixed gear's: tooth into gap.
    near((((ringFrac - fixedFrac) % 1) + 1) % 1, 0.5, 1e-6, `φ=${phi}`);
  }
});

test("the inner envelope matches theory and the drawn flanks never reach the housing", () => {
  near(envelopeAt(0), R, 0.01, "touches at the apex");
  near(envelopeAt(TAU / 6), R - 2 * E, 0.02, "mid-flank of an epitrochoid rotor is R − 2e");
  for (let i = 0; i < 60; i++) {
    const psi = (TAU * i) / 360;
    near(envelopeAt(psi), envelopeAt(-psi), 0.02, "mirror-symmetric about the apex");
    near(envelopeAt(psi), envelopeAt(psi + TAU / 3), 0.02, "three-fold");
  }
  // A finer computation agrees with the default one.
  const fine = innerEnvelope(720, 1440);
  for (let i = 0; i < 720; i += 7) near(fine[i], envelopeAt((TAU * i) / 720), 0.02, `ψ=${i / 2}°`);

  // Every outline point, at many shaft angles over a whole rotor turn plus random ones, is inside.
  const outline = [...rotorOutline(), ...rotorOutline({ recess: true })], rand = rng(4);
  const phis = [...Array.from({ length: 2160 }, (_, i) => (i * 0.5 * DEG)), ...Array.from({ length: 500 }, () => rand() * 3 * TAU)];
  let minGap = Infinity;
  for (const phi of phis) {
    for (const q of outline) {
      const p = toWorld(q, phi), gap = housingRadiusAtFast(Math.atan2(p.y, p.x)) - Math.hypot(p.x, p.y);
      assert.ok(gap > 0, `outline point outside the housing at φ=${phi}`);
      minGap = Math.min(minGap, gap);
    }
  }
  // Tight, not just inside: the closest approach is about the running clearance.
  assert.ok(minGap > 0.3 && minGap < CLEARANCE + 0.3, `closest radial gap ${minGap}`);
  // True (perpendicular) distance on a coarser grid: never closer than most of the clearance.
  for (let i = 0; i < 180; i++) {
    const phi = i * 6 * DEG;
    for (let j = 0; j < 360; j += 4) assert.ok(distToHousing(toWorld(outline[j], phi)) > CLEARANCE * 0.8);
  }
});

/** Radial housing distance from a lookup table (fast enough for millions of points). */
const SORTED = [...HT].sort((a, b) => a.a - b.a);
function housingRadiusAtFast(a: number): number {
  let lo = 0, hi = SORTED.length - 1;
  if (a <= SORTED[0].a || a >= SORTED[hi].a) return Math.min(SORTED[0].r, SORTED[hi].r);
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (SORTED[mid].a < a) lo = mid;
    else hi = mid;
  }
  const t = (a - SORTED[lo].a) / (SORTED[hi].a - SORTED[lo].a);
  // Linear between samples 0.018° apart under-reads the convex parts by < 0.001 mm.
  return SORTED[lo].r * (1 - t) + SORTED[hi].r * t - 0.001;
}

test("chamber volumes: the three chambers and the rotor fill the housing; swing is 3√3·e·R", () => {
  const housing = Math.abs(area(Array.from({ length: 1440 }, (_, i) => housingPoint((TAU * i) / 1440))));
  const rotor = Math.abs(area(rotorOutline()));
  const rand = rng(5);
  for (let i = 0; i < 50; i++) {
    const phi = rand() * 3 * TAU;
    const sum = [0, 1, 2].reduce((s, k) => s + Math.abs(area(chamberPolygon(phi, k))), 0);
    // The rotor tips stop TIP_GAP short of the housing (the apex seals fill that), so allow a sliver.
    near(sum + rotor, housing, housing * 0.004);
    // Chamber k is chamber 0 a shaft turn (or two) later.
    for (let k = 1; k < 3; k++) near(chamberArea(phi, k), chamberArea(phi + TAU * k, 0), 1e-6);
  }
  const c = cycle();
  near(c.vMax - c.vMin, 3 * Math.sqrt(3) * E * R, 3 * Math.sqrt(3) * E * R * 0.001, "swept area");
  // × 80 mm rotor width = the 13B's 654 cc per chamber.
  near(((c.vMax - c.vMin) * 80) / 1000, 654, 1.5, "cc per chamber");
  const ratio = c.vMax / c.vMin;
  assert.ok(ratio > 8.5 && ratio < 10.5, `compression ratio ${ratio}`);
});

test("the cycle, found from the volumes: four strokes of 270° each over three shaft turns", () => {
  const c = cycle(), s = strokeStarts();
  assert.deepEqual(s.map((x) => Math.round(x * 10) / 10), [0, 270, 540, 810]);
  // Same answer with a finer volume scan.
  const fine = analyseCycle(1080);
  near(fine.tdcSpark, c.tdcSpark, 1e-6);
  near(fine.bdcPower, c.bdcPower, 1e-6);
  // The smallest volumes are at the two waists (minor axis), the largest at the ends (major axis).
  const mid = (phi: number) => { const p = chamberPolygon(phi, 0, { recess: true }); return Math.atan2(p.reduce((a, q) => a + q.y, 0), p.reduce((a, q) => a + q.x, 0)); };
  near(Math.abs(Math.sin(mid(c.tdcSpark))), 1, 1e-3);
  near(Math.abs(Math.sin(mid(c.tdcOverlap))), 1, 1e-3);
  near(Math.abs(Math.cos(mid(c.bdcIntake))), 1, 1e-3);
  // Plugs on the top waist (y < 0), ports on the bottom one.
  assert.ok(housingPoint(c.plugTheta).y < 0 && housingPoint(c.portTheta).y > 0);
  // Volume rises in intake and power, falls in compression and exhaust.
  for (let d = 5; d < 1080; d += 10) {
    const phi = c.tdcOverlap + d * DEG, st = strokeOf(phi, 0).stroke;
    const dv = chamberArea(phi + 0.01, 0) - chamberArea(phi - 0.01, 0);
    assert.equal(dv > 0, st === "intake" || st === "power", `${st} at ${d}°`);
  }
});

test("one power stroke per shaft turn: the three faces are a shaft turn apart", () => {
  for (let d = 0; d < 1080; d += 3) {
    const phi = d * DEG, strokes = [0, 1, 2].map((k) => strokeOf(phi, k).stroke);
    assert.equal(new Set(strokes).size, 3, "never two faces in the same stroke");
    for (let k = 1; k < 3; k++) near((cycleDeg(phi, k) - cycleDeg(phi, 0) + 1080) % 1080, 360 * k, 1e-6);
  }
  // Count power-stroke starts over one rotor turn: 3, i.e. one per shaft turn, 360° apart.
  const starts: number[] = [];
  for (let d = 0; d < 1080; d += 0.5)
    for (let k = 0; k < 3; k++) if (strokeOf((d - 0.5) * DEG, k).stroke === "compression" && strokeOf(d * DEG, k).stroke === "power") starts.push(d);
  assert.equal(starts.length, 3);
  near(starts[1] - starts[0], 360, 0.6);
  near(starts[2] - starts[1], 360, 0.6);
});

test("spark plugs straddle the firing waist, leading ahead; both are exposed when they fire", () => {
  const c = cycle();
  assert.ok(PLUGS.leading > 0 && PLUGS.trailing < 0);
  assert.ok(SPARK.leading < SPARK.trailing, "leading fires first");
  // Leading is further along the direction of travel than the trailing one.
  assert.ok(c.travel * (plugTheta("leading") - plugTheta("trailing")) > 0);
  for (const which of ["leading", "trailing"] as const) {
    const phi = c.tdcSpark + SPARK[which] * DEG, th = plugTheta(which);
    // The plug's hole is inside the firing chamber's arc, between its two apexes.
    const rel = (((th - apexTheta(phi, 0)) % TAU) + TAU) % TAU;
    assert.ok(rel > 5 * DEG && rel < TAU / 3 - 5 * DEG, `${which} plug covered at firing`);
  }
  // Each face fires once per rotor turn: three leading sparks per three shaft turns.
  let sparks = 0, was = 0;
  for (let d = 0; d < 1080; d += 0.5) {
    const s = sparkAt(d * DEG).leading;
    if (s > 0.9 && was <= 0.9) sparks++;
    was = s;
  }
  assert.equal(sparks, 3);
  // Gas colour: fresh until the spark, burning after it, then exhaust.
  const fire = c.tdcSpark + SPARK.leading * DEG;
  assert.equal(gasOf(fire - 2 * DEG, 0).gas, "compress");
  assert.equal(gasOf(fire + 2 * DEG, 0).gas, "burn");
  assert.equal(gasOf(c.bdcPower + 10 * DEG, 0).gas, "exhaust");
});

test("ports sit where the geometry puts them, and their timing makes sense", () => {
  const c = cycle(), [ea, eb] = exhaustPortTheta();
  // Angle from the port-side waist, measured along the direction the chambers travel.
  const waist = housingPoint(c.portTheta), wa = Math.atan2(waist.y, waist.x);
  const fromWaist = (p: Pt) => { const d = c.travel * (Math.atan2(p.y, p.x) - wa); return Math.atan2(Math.sin(d), Math.cos(d)); };
  // Exhaust: just before the waist (chambers reach it on their way to the overlap TDC).
  for (const th of [ea, eb]) {
    const a = fromWaist(housingPoint(th));
    assert.ok(a < 0 && a > -Math.PI / 2, `exhaust port edge ${a / DEG}° from the waist`);
  }
  // Intake: just after the waist (chambers pass it as they start to grow).
  const port = intakePort(), pc = port.reduce((a, p) => ({ x: a.x + p.x / port.length, y: a.y + p.y / port.length }), { x: 0, y: 0 });
  assert.ok(fromWaist(pc) > 0 && fromWaist(pc) < Math.PI / 2, `intake port ${fromWaist(pc) / DEG}° from the waist`);
  // Exhaust timing, from the apexes crossing the port mouth: opens before BDC, closes after TDC.
  const opens: number[] = [], closes: number[] = [];
  let prev = exhaustOpen(c.tdcOverlap);
  for (let d = 0.25; d <= 1080; d += 0.25) {
    const phi = c.tdcOverlap + d * DEG, now = exhaustOpen(phi);
    // An apex entering the mouth: a new chamber starts to get the port.
    if (prev.fraction === 1 && now.fraction < 1) opens.push(d);
    if (prev.fraction < 1 && now.fraction === 1) closes.push(d);
    prev = now;
  }
  assert.equal(opens.length, 3);
  // Face A gets the exhaust port when its leading apex reaches it (before BDC of power, 810°)…
  const aOpen = opens.find((d) => d > 600 && d < 810)!;
  assert.ok(aOpen > 810 - 90 && aOpen < 810 - 45, `exhaust opens ${810 - aOpen}° before BDC`);
  // …and keeps it until its trailing apex passes it, after the overlap TDC (1080°).
  const aClose = closes.find((d) => d < 90)!;
  assert.ok(aClose > 20 && aClose < 60, `exhaust closes ${aClose}° after TDC`);
  // Intake (side port): only ever uncovered to a chamber that is breathing in or just past BDC.
  let first = Infinity, last = -Infinity;
  for (let d = 0; d < 1080; d += 1) {
    const phi = c.tdcOverlap + d * DEG, o = intakeOpen(phi);
    if (o.chamber === null) continue;
    const s = strokeOf(phi, o.chamber);
    assert.ok(s.stroke === "intake" || (s.stroke === "compression" && s.deg < 330), `intake port open to ${s.stroke} at ${s.deg}°`);
    if (o.chamber === 0) [first, last] = [Math.min(first, s.deg), Math.max(last, s.deg)];
  }
  assert.ok(first > 0 && first < 45, `intake opens ${first}° after TDC`);
  assert.ok(last > 270 && last < 330, `intake closes ${last - 270}° after BDC`);
  // Overlap: around the port-side TDC, the intake opens before the exhaust closes.
  assert.ok(first < aClose, "intake and exhaust overlap after the port-side TDC");
  // The intake port is a hole in the side wall: inside the housing everywhere.
  for (const p of port) assert.ok(Math.hypot(p.x, p.y) < housingRadiusAtFast(Math.atan2(p.y, p.x)));
  assert.equal(chamberAt({ x: 0, y: 0 }, 1), null, "the shaft centre is always under the rotor");
});

test("comparison piston engine: same shaft, 180° strokes, one power stroke per two turns", () => {
  // Top dead centre at 0° and 360°, bottom at 180° and 540°.
  near(pistonPinY(0), PISTON.crankY - PISTON.crank - PISTON.rod, 1e-9);
  near(pistonPinY(180), PISTON.crankY + PISTON.crank - PISTON.rod, 1e-9);
  for (let d = 1; d < 720; d++) assert.ok(pistonPinY(d) > pistonPinY(0) - 1e-9 && pistonPinY(d) < pistonPinY(180) + 1e-9);
  assert.deepEqual([0, 180, 360, 540].map((d) => pistonStroke(d + 1).stroke), STROKES);
  // Over four shaft turns: the rotor fires four times, the piston engine twice.
  let rotary = 0, piston = 0;
  for (let d = 0; d < 1440; d++) {
    for (let k = 0; k < 3; k++) if (strokeOf(cycle().tdcOverlap + d * DEG, k).stroke === "power" && strokeOf(cycle().tdcOverlap + (d - 1) * DEG, k).stroke !== "power") rotary++;
    if (pistonStroke(d).stroke === "power" && pistonStroke(d - 1).stroke !== "power") piston++;
  }
  assert.equal(rotary, 4);
  assert.equal(piston, 2);
  // The toggle swaps the dials and chart for the piston engine.
  const on = frame(1, { compare: true }), off = frame(1);
  assert.equal(on.piston.a!.display, "inline");
  assert.equal(on.panel.a!.display, "none");
  assert.equal(off.piston.a!.display, "none");
});

test("frames and markup", () => {
  const phi = cycle().tdcOverlap + 123 * DEG, f = frame(phi), svg = svgMarkup(phi);
  for (const key of Object.keys(f)) assert.ok(svg.includes(`data-k="${key}"`), `element for ${key}`);
  assert.equal(frame(phi, { labels: false }).labels.a!.opacity, "0");
  assert.equal(frame(phi, { labels: false }).lab0.a!.opacity, "0");
  for (const s of STROKES) assert.ok(STROKE_SAYS[s].startsWith("Face A:"));
  const doc = previewSvg(1);
  assert.ok(doc.startsWith("<svg") && doc.includes('viewBox="0 0 600 400"') && !doc.includes("var(--"));
  assert.ok(!/NaN|undefined|Infinity/.test(doc), "no bad numbers in the SVG");
});
