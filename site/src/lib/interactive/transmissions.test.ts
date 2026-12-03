import assert from "node:assert/strict";
import { test } from "node:test";
import {
  AUTOMATIC, BELT, CG, CONVERTER, COLLAR_OF, CVT, CVT_TARGET_RPM, MANUAL, MANUAL_SHIFT_RPM, MG, MODES, PLANETARY, TARGET, THROTTLES,
  TIRE_DIAMETER, beltLength, beltPath, beltRadii, carrierSpeed, drive, engaged, frame, kmh, planetSpeed, planetaryAngles,
  previewSvg, ringSpeed, rpmAt, stateAt, sunSpeed, wheelRpm, type Sample,
} from "./transmissions.ts";

const close = (a: number, b: number, tol: number, msg?: string) => assert.ok(Math.abs(a - b) <= tol, `${msg ?? ""} ${a} vs ${b} (±${tol})`);
const frac = (x: number) => ((x % 1) + 1) % 1;
/** Distance between two values on a circle of circumference 1. */
const cyc = (a: number, b: number) => Math.min(frac(a - b), frac(b - a));
const moving = (s: Sample) => s.v > 0.01;

test("engine rpm follows from road speed, tire size and overall ratio", () => {
  // P215/55R16: 16 in rim + 2 × 55 % × 215 mm = 642.9 mm
  close(TIRE_DIAMETER, 0.6429, 0.0001);
  // 110 km/h in 6th: 30.56 m/s ÷ 2.0197 m per turn = 15.13 turns/s = 907.7 rpm at the wheels,
  // × 0.686 × 4.105 = 2,556 rpm at the engine.
  const wheel = (110 / 3.6 / (Math.PI * 0.6429)) * 60;
  close(wheel, 907.7, 0.1);
  close(rpmAt(110 / 3.6, 0.686 * 4.105), wheel * 0.686 * 4.105, 0.01);
  close(rpmAt(110 / 3.6, 0.686 * 4.105), 2556, 1);
  // The simulated manual ends the drive cruising in 6th at exactly that.
  for (const th of THROTTLES) {
    const last = drive("manual", th).samples.at(-1)!;
    assert.equal(last.gear, 6);
    close(kmh(last.v), 110, 1e-9);
    close(last.rpm, wheel * 0.686 * 4.105, 0.01);
  }
  // In gear with the clutch engaged, the engine turns at road speed × gear × final drive.
  for (const th of THROTTLES) {
    for (const s of drive("manual", th).samples) {
      close(s.outRpm, wheelRpm(s.v) * MANUAL.finalDrive, 1e-6);
      if (!s.from && s.clutch === 1 && moving(s)) {
        close(s.inRpm, s.outRpm * MANUAL.ratios[s.gear - 1], 1e-6);
        close(s.rpm, s.inRpm, 1e-6);
      }
    }
  }
});

test("manual gearbox drawing: every pair spans the same shafts and gives its published ratio", () => {
  close(MG.rIn + MG.rCs, MG.C, 1e-9);
  MANUAL.ratios.forEach((ratio, i) => {
    const { rc, ro } = MG.pairs[i];
    close(rc + ro, MG.C, 1e-9, `pair ${i + 1} centre distance`);
    close((MG.rCs / MG.rIn) * (ro / rc), ratio, 1e-9, `gear ${i + 1} ratio`);
  });
  // Each gear sits next to the collar that locks it, on the side the collar slides to.
  for (const [g, { c, side }] of Object.entries(COLLAR_OF)) {
    const col = MG.collars[c];
    assert.equal(side < 0 ? col.left : col.right, Number(g));
    assert.ok(side < 0 ? MG.x[Number(g)] < col.x : MG.x[Number(g)] > col.x);
  }
});

test("manual: the engaged gear turns with the output shaft, the others spin freely, one gear at a time", () => {
  const { rIn, rCs, pairs } = MG;
  for (const th of THROTTLES) {
    for (const s of drive("manual", th).samples) {
      const gears = [1, 2, 3, 4, 5, 6].filter((g) => engaged(s, g));
      assert.ok(gears.length <= 1, `two gears engaged at ${s.t}`);
      if (!gears.length || !moving(s)) continue;
      const cs = (s.inRpm * rIn) / rCs; // countershaft speed
      for (let g = 1; g <= 6; g++) {
        const gearRpm = (cs * pairs[g - 1].rc) / pairs[g - 1].ro;
        if (g === gears[0]) close(gearRpm, s.outRpm, 1e-6 * s.outRpm + 1e-9, `gear ${g} locked`);
        else assert.ok(Math.abs(gearRpm - s.outRpm) > 0.05 * s.outRpm, `gear ${g} should spin at its own speed`);
      }
    }
  }
});

test("manual: shifts go 1 to 6 in order, with the clutch out and no drive while the collar moves", () => {
  for (const th of THROTTLES) {
    const S = drive("manual", th).samples;
    const shifts = [...new Set(S.filter((s) => s.from).map((s) => `${s.from}>${s.to}`))];
    assert.deepEqual(shifts, ["1>2", "2>3", "3>4", "4>5", "5>6"]);
    for (const s of S.filter((x) => x.from)) {
      const inNeutral = [1, 2, 3, 4, 5, 6].every((g) => !engaged(s, g));
      if (inNeutral) {
        assert.equal(s.clutch, 0, `clutch must be out in neutral (${s.t})`);
        assert.equal(s.force, 0, `no drive in neutral (${s.t})`);
      }
    }
    // The synchro works (input shaft speed changing) only with the clutch out.
    for (const s of S.filter((x) => x.sync >= 0)) assert.equal(s.clutch, 0);
    // Never below idle, never past the power peak.
    assert.ok(Math.min(...S.map((s) => s.rpm)) >= 740);
    assert.ok(Math.max(...S.map((s) => s.rpm)) <= 6500);
  }
  // Light throttle shifts early, full throttle near the power peak.
  const peak = (th: "light" | "full") => Math.max(...drive("manual", th).samples.map((s) => s.rpm));
  assert.ok(peak("light") < MANUAL_SHIFT_RPM.light + 150);
  assert.ok(peak("full") > 6200);
});

test("planetary gearset: Willis' equation and the ratios from holding different members", () => {
  const { sun: Zs, ring: Zr, planet: Zp, planets } = PLANETARY;
  assert.equal(Zr, Zs + 2 * Zp, "ring = sun + two planets");
  assert.equal((Zs + Zr) % planets, 0, "planets can be spaced evenly");
  const willis = (ws: number, wr: number, wc: number) => close((ws - wc) / (wr - wc), -Zr / Zs, 1e-12);
  // Ring held, sun in, carrier out: reduction 1 + Zr/Zs.
  let wc = carrierSpeed(1000, 0);
  close(1000 / wc, 1 + Zr / Zs, 1e-12);
  willis(1000, 0, wc);
  // Sun held, ring in, carrier out: reduction 1 + Zs/Zr.
  wc = carrierSpeed(0, 1000);
  close(1000 / wc, 1 + Zs / Zr, 1e-12);
  willis(0, 1000, wc);
  // Carrier held, sun in: the ring turns backwards, ratio −Zr/Zs (reverse).
  const wr = ringSpeed(1000, 0);
  close(1000 / wr, -Zr / Zs, 1e-12);
  willis(1000, wr, 0);
  // Sun held, carrier in, ring out: overdrive Zr/(Zs + Zr).
  close(ringSpeed(0, 1000), (1000 * (Zs + Zr)) / Zr, 1e-9);
  // Two members locked together: the whole set turns as one.
  close(carrierSpeed(1000, 1000), 1000, 1e-12);
  close(sunSpeed(700, 700), 700, 1e-12);
  // A planet meshes with the ring too: ωp − ωc = (Zr/Zp)(ωr − ωc).
  for (const [ws, wr2] of [[1000, 0], [0, 1000], [300, -200]]) {
    const c = carrierSpeed(ws, wr2);
    close(planetSpeed(ws, c) - c, (Zr / Zp) * (wr2 - c), 1e-9);
  }
  // The automatic's three gears are exactly those.
  assert.deepEqual(AUTOMATIC.ratios, [1 + Zr / Zs, 1 + Zs / Zr, 1]);
});

test("automatic: Willis holds at every moment of the drive, shifts included", () => {
  const { sun: Zs, ring: Zr } = PLANETARY;
  for (const th of THROTTLES) {
    for (const s of drive("automatic", th).samples) {
      close(Zs * s.ws + Zr * s.wr, (Zs + Zr) * s.outRpm, 1e-6 * (1 + s.outRpm));
      close(Zs * s.aS + Zr * s.aR, (Zs + Zr) * s.aOut, 1e-6 * (1 + s.aOut));
      if (!s.from && moving(s)) {
        // The member joined to the input turns at turbine speed; the held one stands still.
        if (s.gear === 1) (close(s.ws, s.inRpm, 1e-6 * s.inRpm), assert.equal(s.wr, 0));
        if (s.gear === 2) (close(s.wr, s.inRpm, 1e-6 * s.inRpm), assert.equal(s.ws, 0));
        if (s.gear === 3) (close(s.ws, s.outRpm, 1e-9), close(s.wr, s.outRpm, 1e-9));
        close(s.inRpm, s.outRpm * AUTOMATIC.ratios[s.gear - 1], 1e-6 * s.inRpm);
      }
    }
  }
});

test("planetary drawing: planet teeth fall into the sun's and the ring's gaps at any position", () => {
  const { sun: Zs, ring: Zr, planet: Zp } = PLANETARY;
  const TAU = 2 * Math.PI;
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 40 - 20;
  for (let k = 0; k < 200; k++) {
    const thS = rnd(), thR = rnd(), thC = carrierSpeed(thS, thR); // angles obey Willis like speeds
    const a = planetaryAngles(thS, thR, thC);
    for (const p of a.planets) {
      // Facing the sun (angle ψ from the centre): sun tooth phase + planet tooth phase = ½ (tooth meets gap).
      const fs = ((p.psi - a.sun) * Zs) / TAU, fpS = ((p.psi + Math.PI - p.phi) * Zp) / TAU;
      assert.ok(cyc(fs + fpS, 0.5) < 1e-6, `sun mesh ${k}`);
      // Facing the ring (the same direction ψ, outward): planet phase − ring phase = ½.
      const fr = ((p.psi - a.ring) * Zr) / TAU, fpR = ((p.psi - p.phi) * Zp) / TAU;
      assert.ok(cyc(fpR - fr, 0.5) < 1e-6, `ring mesh ${k}`);
    }
  }
});

test("automatic: the converter multiplies torque at launch, shifts never cut the drive, lock-up at cruise", () => {
  for (const th of THROTTLES) {
    const S = drive("automatic", th).samples;
    const launch = S.find((s) => s.st > 0.85)!;
    assert.ok(launch.sr < 0.1 && launch.tr > 1.9 && launch.stator === 1, "stall: big slip, about 2:1, stator held");
    for (const s of S) {
      if (s.sr >= CONVERTER.coupling) assert.equal(s.tr, 1, "no multiplication past the coupling point");
      if (s.stator) assert.ok(s.sr < CONVERTER.coupling);
    }
    // From pulling away to cruising there is always drive at the wheels, through every shift.
    const drivingPart = S.filter((s) => s.st > 0.9 && s.v < TARGET - 1e-6);
    assert.ok(drivingPart.every((s) => s.force > 300), "drive never stops");
    const shifts = [...new Set(S.filter((s) => s.from).map((s) => `${s.from}>${s.to}`))];
    assert.deepEqual(shifts, ["1>2", "2>3"]);
    // Clutch to clutch: the offgoing element is still partly on while the oncoming one comes on.
    const overlap = (from: number, key: "eC1" | "eB1" | "eB2", onKey: "eC1" | "eC2" | "eB2") =>
      S.some((s) => s.from === from && s[key] > 0.2 && s[key] < 0.8 && s[onKey] > 0.2 && s[onKey] < 0.8);
    assert.ok(overlap(1, "eB1", "eC2") && overlap(1, "eC1", "eB2"), "1→2 overlap");
    assert.ok(overlap(2, "eB2", "eC1"), "2→3 overlap");
    const last = S.at(-1)!;
    assert.equal(last.gear, 3);
    assert.equal(last.lockup, 1);
    close(last.rpm, last.inRpm, 1e-9, "locked up: no slip");
    close(last.rpm, rpmAt(TARGET, AUTOMATIC.finalDrive), 0.01);
  }
});

test("CVT: belt length stays the same while the ratio sweeps the whole range", () => {
  const { C, maxR } = CG;
  let prev = 0;
  for (let k = 0; k <= 60; k++) {
    const i = CVT.low + ((CVT.high - CVT.low) * k) / 60;
    const { r1, r2 } = beltRadii(i);
    close(r2 / r1, i, 1e-9, "ratio = driven radius / drive radius");
    close(beltLength(r1, r2), BELT, 1e-6 * BELT, "exact belt length");
    close(beltPath(r1, r2).length, BELT, 1e-6 * BELT, "drawn belt is as long");
    // The textbook approximation, L ≈ 2C + π(r1 + r2) + (r2 − r1)²/C, agrees within 0.5 %.
    close(2 * C + Math.PI * (r1 + r2) + (r2 - r1) ** 2 / C, BELT, 0.005 * BELT, "approximate belt length");
    assert.ok(r1 > prev, "drive pulley grows as the ratio falls");
    prev = r1;
    assert.ok(r1 <= maxR + 1e-9 && r2 <= maxR + 1e-9 && Math.min(r1, r2) > 25, "belt stays on the sheaves");
  }
  close(beltRadii(CVT.low).r2, maxR, 1e-6);
});

test("CVT: the ratio changes without steps and holds the engine near its target", () => {
  for (const th of THROTTLES) {
    const S = drive("cvt", th).samples;
    for (let k = 1; k < S.length; k++) {
      assert.ok(S[k].ratio <= CVT.low + 1e-9 && S[k].ratio >= CVT.high - 1e-9);
      assert.ok(Math.abs(S[k].ratio - S[k - 1].ratio) < 0.03, "no steps");
      if (S[k].v < TARGET - 1e-6) assert.ok(S[k].ratio <= S[k - 1].ratio + 1e-12, "ratio only falls while speeding up");
    }
    const hold = S.filter((s) => s.phase.startsWith("Ratio changing"));
    const target = CVT_TARGET_RPM[th];
    for (const s of hold) close(s.rpm, target, 0.02 * target, `${th} holds ${target}`);
    assert.ok(kmh(hold.at(-1)!.v) - kmh(hold[0].v) > 40, "while the car gains speed");
    const last = S.at(-1)!;
    close(last.ratio, CVT.high, 1e-9);
    close(last.rpm, rpmAt(TARGET, CVT.high * CVT.finalDrive), 0.01);
  }
  assert.ok(CVT_TARGET_RPM.light < CVT_TARGET_RPM.full);
});

test("rpm against speed: a sawtooth for stepped gears, no teeth for the CVT", () => {
  const drops = (mode: (typeof MODES)[number], th: (typeof THROTTLES)[number]) => {
    // Count falls of more than 300 rpm from a peak (each one a tooth of the saw).
    const S = drive(mode, th).samples.filter((s) => s.v < TARGET - 1e-6 && s.st > 1.5);
    let n = 0, hi = 0, lo = Infinity, falling = false;
    for (const s of S) {
      if (!falling) {
        hi = Math.max(hi, s.rpm);
        if (s.rpm < hi - 300) (n++, (falling = true), (lo = s.rpm));
      } else {
        lo = Math.min(lo, s.rpm);
        if (s.rpm > lo + 100) (falling = false), (hi = s.rpm);
      }
    }
    return n;
  };
  assert.equal(drops("manual", "light"), 5);
  assert.equal(drops("manual", "full"), 2); // 1→2 and 2→3; 3→4…6 happen at cruising speed
  assert.equal(drops("automatic", "light"), 2);
  assert.equal(drops("automatic", "full"), 1); // 1→2; 2→3 at cruising speed
  assert.equal(drops("cvt", "light"), 0);
  assert.equal(drops("cvt", "full"), 0);
});

test("announcements: one per change, in a sensible order", () => {
  const phases = (mode: (typeof MODES)[number], th: (typeof THROTTLES)[number]) =>
    drive(mode, th).samples.map((s) => s.phase).filter((p, i, a) => p !== a[i - 1]);
  assert.deepEqual(phases("manual", "full"), [
    "Engine idling. Clutch pedal down, 1st gear selected.",
    "Pulling away in 1st: the clutch slips until engine and gearbox turn together.",
    "1st gear, clutch engaged.",
    "Shifting 1st to 2nd: clutch disengaged, no drive to the wheels.",
    "2nd gear, clutch engaged.",
    "Shifting 2nd to 3rd: clutch disengaged, no drive to the wheels.",
    "3rd gear, clutch engaged.",
    "Shifting 3rd to 4th: clutch disengaged, no drive to the wheels.",
    "4th gear, clutch engaged.",
    "Shifting 4th to 5th: clutch disengaged, no drive to the wheels.",
    "5th gear, clutch engaged.",
    "Shifting 5th to 6th: clutch disengaged, no drive to the wheels.",
    "Cruising in 6th at 110 km/h.",
  ]);
  const auto = phases("automatic", "full");
  assert.equal(auto[1], "Pulling away: the torque converter slips and multiplies torque.");
  assert.equal(auto.at(-1), "3rd gear, torque converter locked up: no slip.");
  const cvt = phases("cvt", "full");
  assert.deepEqual(cvt.slice(1).map((p) => p.split(/[,:]/)[0]), ["Pulling away at the lowest ratio", "Ratio changing continuously", "At cruising speed", "Cruising at the highest ratio"]);
  for (const m of MODES) for (const th of THROTTLES) assert.ok(phases(m, th).length < 20, "no flicker");
});

test("frames: the same elements and attributes at every moment, so the page only updates them", () => {
  for (const m of MODES) {
    const shape = (th: (typeof THROTTLES)[number], t: number) =>
      frame(drive(m, th), stateAt(drive(m, th), t)).map((e) => `${e.tag}#${e.k}[${Object.keys(e.a).join(",")}]`);
    const ref = shape("light", 0);
    assert.equal(new Set(ref).size, ref.length, "keys are unique");
    for (const th of THROTTLES) {
      const d = drive(m, th);
      for (const t of [0, 1, 3.3, d.duration / 2, d.duration, d.duration + 5]) assert.deepEqual(shape(th, t), ref, `${m}/${th} at ${t}`);
    }
    const svg = previewSvg(m, "full", 4);
    assert.ok(svg.startsWith("<svg") && svg.endsWith("</svg>") && !svg.includes("NaN") && !svg.includes("var("));
  }
});

test("time: animation time runs forward and stateAt interpolates within the drive", () => {
  for (const m of MODES) {
    for (const th of THROTTLES) {
      const d = drive(m, th);
      for (let k = 1; k < d.samples.length; k++) assert.ok(d.samples[k].t > d.samples[k - 1].t);
      // Shifts play at real speed: animation time and drive time advance together there.
      const sh = d.samples.filter((s) => s.from);
      for (let k = 1; k < sh.length; k++) if (sh[k].from === sh[k - 1].from) close(sh[k].t - sh[k - 1].t, sh[k].st - sh[k - 1].st, 1e-9);
      const a = d.samples[100], b = d.samples[101], mid = stateAt(d, (a.t + b.t) / 2);
      close(mid.v, (a.v + b.v) / 2, 1e-9);
      assert.equal(stateAt(d, d.duration + 10).t, d.duration);
    }
  }
});
