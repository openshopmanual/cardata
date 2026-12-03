import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BATTERY, BATTERY_J, CAR, ETA, FADE_END, G, INPUT, MPH, ROUND_TRIP, T_CRUISE,
  fadeStart, frame, phaseKey, phaseText, previewSvg, roadLoad, sample, simulate, split, totals,
  type Battery, type Input,
} from "./regen-braking.ts";

const INPUTS = Object.keys(INPUT) as Input[];
const BATTERIES = Object.keys(BATTERY) as Battery[];
const ALL = INPUTS.flatMap((input) => BATTERIES.map((battery) => ({ input, battery })));
const close = (a: number, b: number, rel: number, msg: string) =>
  assert.ok(Math.abs(a - b) <= rel * Math.max(Math.abs(a), Math.abs(b), 1e-9), `${msg}: ${a} vs ${b}`);

/** Every 10 ms through the stop (from the first braking instant to standstill). */
function* braking(sim: ReturnType<typeof simulate>) {
  for (let tb = 0; tb < sim.tStop; tb += 0.01) yield sample(sim, T_CRUISE + tb);
}

test("efficiency: one way is the square root of the ~70% round trip", () => {
  close(ETA * ETA, ROUND_TRIP, 1e-12, "η² = round trip");
  assert.ok(ETA > 0.83 && ETA < 0.84);
});

test("energy bookkeeping: battery + conversion losses + friction heat + air & tyres = kinetic energy lost", () => {
  for (const opts of ALL) {
    const sim = simulate(opts);
    const tt = totals(sim);
    close(tt.ke0, 0.5 * CAR.mass * CAR.v0 ** 2, 1e-12, "½mv²");
    close(tt.sum, tt.ke0, 1e-9, `${opts.input}/${opts.battery} sum`);
    // Conversion losses are exactly the (1 − η) share of what the generator took at the wheels.
    if (tt.battery > 0) close(tt.losses / tt.battery, (1 - ETA) / ETA, 1e-9, "loss share");
    // Not all of it comes back: the battery always gets less than the kinetic energy.
    assert.ok(tt.battery < ETA * tt.ke0);
    // Part way through, too: energy so far = ½m(v0² − v²).
    for (const st of braking(sim)) {
      const lost = 0.5 * CAR.mass * (CAR.v0 ** 2 - st.v ** 2);
      close(st.eBatt + st.eLoss + st.eFric + st.eRoad, lost, 1e-6, "running sum");
    }
  }
});

test("air and tyre energy matches the closed form for a steady deceleration", () => {
  for (const opts of ALL) {
    const sim = simulate(opts);
    const a = sim.decel, v0 = CAR.v0, d = v0 ** 2 / (2 * a);
    // ∫F ds with F = crr·m·g + ½ρCdA·v², and ∫v² ds = ∫v³ dt = v0⁴ / 4a.
    const exact = CAR.crr * CAR.mass * G * d + 0.5 * CAR.rho * CAR.cdA * (v0 ** 4 / (4 * a));
    close(totals(sim).road, exact, 1e-4, `${opts.input}/${opts.battery} road`);
  }
});

test("regen energy agrees with an independent integration over speed", () => {
  for (const opts of ALL) {
    const sim = simulate(opts);
    // Steady deceleration: ds = v dv / a. Simpson's rule over speed.
    const N = 20000, h = CAR.v0 / N;
    let sum = 0;
    for (let k = 0; k <= N; k++) {
      const v = k * h, w = k === 0 || k === N ? 1 : k % 2 ? 4 : 2;
      sum += w * split(v, sim.decel, sim.accept).regen * v;
    }
    const regenWork = (sum * h) / 3 / sim.decel;
    close(totals(sim).battery, ETA * regenWork, 2e-3, `${opts.input}/${opts.battery} regen`);
  }
});

test("stopping time and distance follow from the deceleration", () => {
  for (const opts of ALL) {
    const sim = simulate(opts);
    close(sim.tStop, CAR.v0 / sim.decel, 1e-9, "t = v0 / a");
    close(sim.s[sim.s.length - 1], CAR.v0 ** 2 / (2 * sim.decel), 1e-6, "d = v0² / 2a");
    // Road load alone never exceeds what the driver asks for, so the brakes always have work to do.
    assert.ok(roadLoad(CAR.v0) < CAR.mass * sim.decel);
  }
});

test("regen never exceeds its limits", () => {
  const eps = 1e-6;
  for (const opts of ALL) {
    const sim = simulate(opts);
    for (const st of braking(sim)) {
      assert.ok(st.pRegen >= 0 && st.pFric >= 0, "no negative power");
      assert.ok(st.pRegen <= CAR.regenPowerMax + eps, `motor/generator power ${st.pRegen}`);
      assert.ok(st.pBatt <= BATTERY[opts.battery].accept + eps, `battery acceptance ${st.pBatt}`);
      if (st.v > 0) assert.ok(st.pRegen / st.v <= CAR.regenForceMax + eps, "motor force");
      assert.ok(st.pRegen <= st.pCap + eps, "within the current cap");
      close(st.pBatt, ETA * st.pRegen, 1e-12, "battery gets η of regen");
    }
  }
});

test("friction brakes make up exactly the difference, and only when regen can't", () => {
  for (const opts of ALL) {
    const sim = simulate(opts);
    const want = CAR.mass * sim.decel;
    for (const st of braking(sim)) {
      if (st.v < 1e-6) continue;
      // Regen + friction + air & tyres deliver the deceleration asked for.
      close((st.pRegen + st.pFric + st.pRoad) / st.v, want, 1e-9, "demand met");
      // Friction only when regen is at its cap; otherwise regen does it all.
      if (st.pFric > 1e-3) close(st.pRegen, st.pCap, 1e-9, "regen maxed before friction");
      else assert.ok(st.pCap >= st.pRegen);
    }
  }
});

test("regen fades out at low speed and the friction brakes finish the stop", () => {
  // Ford's example: blend-out from 15 mph at 0.4 g and from 25 mph at 0.8 g, ending at 5 mph.
  close(fadeStart(0.4 * G) / MPH, 15, 1e-9, "0.4 g");
  close(fadeStart(0.8 * G) / MPH, 25, 1e-9, "0.8 g");
  for (const opts of ALL) {
    const sim = simulate(opts);
    for (const st of braking(sim)) {
      if (st.v <= FADE_END) {
        assert.equal(st.pRegen, 0, "no regen below 5 mph");
        assert.ok(st.pFric > 0 || st.v === 0);
        assert.equal(st.phase, "fade");
      }
    }
    // Every stop uses some friction at the end, even light braking with a happy battery.
    assert.ok(totals(sim).friction > 0);
  }
});

test("harder stops and a full or cold battery recover less", () => {
  const rec = (input: Input, battery: Battery) => totals(simulate({ input, battery })).recovered;
  for (const b of BATTERIES) assert.ok(rec("light", b) > rec("medium", b) && rec("medium", b) > rec("hard", b), b);
  for (const i of INPUTS) assert.ok(rec(i, "normal") > rec(i, "cold") && rec(i, "cold") > rec(i, "full"), i);
  // Light braking with a normal battery is all regen until the blend-out.
  const light = simulate({ input: "light", battery: "normal" });
  for (const st of braking(light)) if (st.phase !== "fade") assert.equal(st.pFric, 0);
  // Hard braking is mostly friction.
  const hard = totals(simulate({ input: "hard", battery: "normal" }));
  assert.ok(hard.friction > hard.battery);
});

test("phases come in order and each is announced once", () => {
  const order = (input: Input, battery: Battery) => {
    const sim = simulate({ input, battery });
    const keys: string[] = [];
    for (let t = 0; t < sim.period; t += 0.01) {
      const k = phaseKey(sample(sim, t));
      if (k !== keys[keys.length - 1]) keys.push(k);
    }
    return keys.join(" > ");
  };
  assert.equal(order("light", "normal"), "drive: > regen: > fade: > stopped:");
  assert.equal(order("medium", "normal"), "drive: > blend:motor > regen: > fade: > stopped:");
  assert.equal(order("hard", "normal"), "drive: > blend:motor > fade: > stopped:");
  assert.equal(order("light", "full"), "drive: > blend:battery > fade: > stopped:");
  assert.equal(order("light", "cold"), "drive: > blend:battery > regen: > fade: > stopped:");
  assert.equal(order("one-pedal", "normal"), "drive: > regen: > fade: > stopped:");
  for (const opts of ALL) {
    const sim = simulate(opts);
    const texts = new Set<string>();
    for (let t = 0; t < sim.period; t += 0.05) texts.add(phaseText(sim, sample(sim, t)));
    assert.ok(texts.size >= 4 && texts.size <= 5, `${opts.input}/${opts.battery}: ${texts.size} announcements`);
    for (const s of texts) assert.ok(!/NaN|undefined/.test(s), s);
  }
});

test("battery charge: drops a little while cruising, rises by what regen stored", () => {
  for (const opts of ALL) {
    const sim = simulate(opts);
    const start = sample(sim, 0), cruiseEnd = sample(sim, T_CRUISE - 1e-9), end = sample(sim, sim.period - 1e-9);
    close(start.soc, BATTERY[opts.battery].soc0, 1e-12, "start");
    assert.ok(cruiseEnd.soc < start.soc);
    close(end.soc, BATTERY[opts.battery].soc0 + (totals(sim).battery - sim.pCruiseBatt * T_CRUISE) / BATTERY_J, 1e-9, "end");
    let last = -Infinity;
    for (const st of braking(sim)) {
      assert.ok(st.soc >= last - 1e-12, "charge never falls while braking");
      last = st.soc;
    }
  }
});

test("the animation loops and its frames are clean", () => {
  const sim = simulate({ input: "medium", battery: "normal" });
  for (const t of [0.3, 2, 5.5, 8.9, 10]) assert.deepEqual(sample(sim, t + sim.period), sample(sim, t));
  // Flow lines get thicker with power.
  const w = (t: number) => Number(frame(sim, sample(sim, t)).attrs.flowA["stroke-width"]);
  assert.ok(w(T_CRUISE + 0.1) > w(T_CRUISE + 5.5) && w(T_CRUISE + 5.5) > 0);
  for (const opts of ALL) {
    const s = simulate(opts);
    for (let t = 0; t < s.period; t += 0.37) {
      const svg = previewSvg(t, opts);
      assert.ok(!/NaN|undefined|Infinity/.test(svg), `${opts.input}/${opts.battery} at ${t}`);
      // No element carries the same attribute twice (that would be invalid SVG).
      for (const tag of svg.match(/<[a-z]+\s[^>]*>/g) ?? []) {
        const names = [...tag.matchAll(/\s([a-z-]+)="/g)].map((m) => m[1]);
        assert.equal(new Set(names).size, names.length, tag);
      }
    }
  }
});

test("numbers quoted in content/learn/regenerative-braking/index.mdx match the model", () => {
  // If the model changes, update the article's text and table too.
  const pct = (input: Input, battery: Battery) => Math.round(totals(simulate({ input, battery })).recovered * 100);
  const table: Record<Input, [number, number, number]> = {
    light: [75, 52, 15],
    "one-pedal": [76, 41, 11],
    medium: [69, 28, 7],
    hard: [28, 10, 3],
  };
  for (const input of INPUTS) assert.deepEqual([pct(input, "normal"), pct(input, "cold"), pct(input, "full")], table[input], input);
  const sim = simulate({ input: "medium", battery: "normal" });
  assert.equal(Math.round(sim.ke0 / 1000), 444); // kJ
  assert.equal(Math.round(sim.ke0 / 3600), 123); // Wh
  assert.equal(Math.round((sim.ke0 / 3600 / 60_000) * 1000) / 10, 0.2); // % of a 60 kWh battery
  assert.equal(Math.round((CAR.mass * 0.3 * G) / 100) / 10, 5.3); // kN at 0.3 g
  assert.equal(Math.round((CAR.mass * 0.3 * G * CAR.v0) / 1000), 118); // kW at 80 km/h
  // Medium stop: regen alone from about 53 km/h.
  let t = T_CRUISE;
  while (sample(sim, t).phase === "blend") t += 0.001;
  assert.equal(Math.round(sample(sim, t).v * 3.6), 53);
  assert.ok(pct("hard", "normal") < 100 / 3); // "less than a third"
});
