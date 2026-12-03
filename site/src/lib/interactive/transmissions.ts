/**
 * Manual, automatic and CVT transmissions, each driven through the same run: pull away, speed up
 * to 110 km/h, settle into a cruise. Pure functions, no DOM: the drive is simulated once per
 * (mode, throttle) and then looked up by time, so it runs the same in tests, in node and in the
 * browser. The component (components/interactive/Transmissions.astro) applies frame() to its
 * SVG every animation frame; previewSvg() draws the same frame as a standalone SVG.
 *
 * The car is a 2016–2021 Honda Civic 2.0 (158 hp at 6,500 rpm, 138 lb-ft at 4,200 rpm) on
 * P215/55R16 tires, with Honda's published ratios for its 6-speed manual and its CVT (2016 Civic
 * Sedan press kit, powertrain section). The automatic is a teaching three-speed built from the
 * one planetary gearset that is drawn, behind a torque converter, in the same car.
 */
import { clamp, easeInOut, lerp, n, polar, type Pt } from "./svg.ts";

export type Mode = "manual" | "automatic" | "cvt";
export type Throttle = "light" | "full";
export const MODES: readonly Mode[] = ["manual", "automatic", "cvt"];
export const THROTTLES: readonly Throttle[] = ["light", "full"];

/* ------------------------------------------------------------------------------------------ */
/* The car                                                                                     */
/* ------------------------------------------------------------------------------------------ */

/** P215/55R16: a 16-inch rim plus two sidewalls, each 55 % of the 215 mm section width. */
export const TIRE = { width: 215, aspect: 55, rim: 16 } as const;
/** Metres. Unloaded diameter, 0.643 m. */
export const TIRE_DIAMETER = (TIRE.rim * 25.4 + (2 * TIRE.width * TIRE.aspect) / 100) / 1000;
export const TIRE_CIRCUMFERENCE = Math.PI * TIRE_DIAMETER;
const RADIUS = TIRE_DIAMETER / 2;

/** Wheel speed (rpm) at road speed v (m/s). */
export const wheelRpm = (v: number) => (v / TIRE_CIRCUMFERENCE) * 60;
/** Engine speed (rpm) at road speed v (m/s) through an overall ratio (gear × final drive), no slip. */
export const rpmAt = (v: number, overallRatio: number) => wheelRpm(v) * overallRatio;
export const kmh = (v: number) => v * 3.6;
export const mph = (v: number) => v * 2.236936;

/** Honda Civic 2.0 6MT: gear ratios and final reduction (2016 Civic Sedan press kit). */
export const MANUAL = { ratios: [3.643, 2.08, 1.361, 1.024, 0.83, 0.686], finalDrive: 4.105 } as const;
/** Honda Civic 2.0 CVT: forward ratio range and final reduction (same press kit). */
export const CVT = { low: 2.526, high: 0.408, finalDrive: 4.68 } as const;

/** The teaching automatic's one planetary gearset: tooth counts. Zr = Zs + 2·Zp, 3 planets. */
export const PLANETARY = { sun: 30, planet: 15, ring: 60, planets: 3 } as const;
type Planetary = { sun: number; planet: number; ring: number };
/**
 * Willis' equation for a simple planetary set, (ωs − ωc)/(ωr − ωc) = −Zr/Zs, written without the
 * division: Zs·ωs + Zr·ωr = (Zs + Zr)·ωc. Each function gives one member's speed from the other two.
 */
export const carrierSpeed = (ws: number, wr: number, p: Planetary = PLANETARY) => (p.sun * ws + p.ring * wr) / (p.sun + p.ring);
export const sunSpeed = (wr: number, wc: number, p: Planetary = PLANETARY) => ((p.sun + p.ring) * wc - p.ring * wr) / p.sun;
export const ringSpeed = (ws: number, wc: number, p: Planetary = PLANETARY) => ((p.sun + p.ring) * wc - p.sun * ws) / p.ring;
/** A planet's own speed (absolute), from its mesh with the sun: ωp − ωc = −(Zs/Zp)(ωs − ωc). */
export const planetSpeed = (ws: number, wc: number, p: Planetary = PLANETARY) => wc - (p.sun / p.planet) * (ws - wc);

/**
 * The three gears of the teaching automatic, carrier always the output:
 * 1st: sun driven, ring held        → 1 + Zr/Zs = 3.0
 * 2nd: ring driven, sun held        → 1 + Zs/Zr = 1.5
 * 3rd: sun and ring both driven     → 1.0 (the whole set turns as one)
 * Clutch C1 joins the input to the sun, C2 to the ring; brake B1 holds the ring, B2 the sun.
 */
export const AUTOMATIC = {
  ratios: [1 + PLANETARY.ring / PLANETARY.sun, 1 + PLANETARY.sun / PLANETARY.ring, 1],
  finalDrive: 3.0,
  elements: [
    { c1: 1, c2: 0, b1: 1, b2: 0 },
    { c1: 0, c2: 1, b1: 0, b2: 1 },
    { c1: 1, c2: 1, b1: 0, b2: 0 },
  ],
} as const;

/* ------------------------------------------------------------------------------------------ */
/* Engine, torque converter, road                                                              */
/* ------------------------------------------------------------------------------------------ */

export const IDLE = 750;
/**
 * Full-throttle torque (N·m) against rpm: an approximation shaped around Honda's published peaks,
 * 138 lb-ft (187 N·m) at 4,200 rpm and 158 hp (118 kW, 173 N·m) at 6,500 rpm.
 */
const TORQUE: readonly [number, number][] = [
  [500, 100], [1000, 135], [1500, 148], [2000, 158], [2500, 166], [3000, 174], [3500, 181],
  [4200, 187], [5000, 185], [5500, 182], [6000, 178], [6500, 173], [6800, 165], [7200, 0],
];
export function engineTorque(rpm: number): number {
  if (rpm <= TORQUE[0][0]) return TORQUE[0][1];
  for (let i = 1; i < TORQUE.length; i++) {
    const [r1, t1] = TORQUE[i];
    if (rpm <= r1) {
      const [r0, t0] = TORQUE[i - 1];
      return lerp(t0, t1, (rpm - r0) / (r1 - r0));
    }
  }
  return 0;
}

/**
 * Torque converter, the usual way it is modelled: the torque the pump (impeller) absorbs is
 * (engine rpm / K)², where the capacity factor K depends on the speed ratio SR = turbine / engine,
 * and the turbine puts out the pump torque times a torque ratio that falls from about 2 at stall
 * to 1 at the coupling point, where the stator starts to freewheel.
 */
export const CONVERTER = { k: 150, stallTorqueRatio: 2.0, coupling: 0.86 } as const;
export const torqueRatio = (sr: number) =>
  sr >= CONVERTER.coupling ? 1 : CONVERTER.stallTorqueRatio - ((CONVERTER.stallTorqueRatio - 1) * Math.max(0, sr)) / CONVERTER.coupling;
const capacity = (sr: number) => CONVERTER.k / Math.sqrt(Math.max(1e-9, 1 - clamp(sr) ** 6));
export const pumpTorque = (ne: number, nt: number) => (ne <= 0 ? 0 : (ne / capacity(nt / ne)) ** 2);

/** Root of an increasing or decreasing f between lo and hi (f changes sign). */
function bisect(f: (x: number) => number, lo: number, hi: number) {
  const up = f(hi) > f(lo);
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0 === up) hi = mid;
    else lo = mid;
  }
  return (lo + hi) / 2;
}
/** Engine speed where the converter takes exactly what the engine makes at this throttle. */
export function converterEngineSpeed(nt: number, throttle: number): number {
  const lo = Math.max(nt, 1) * (1 + 1e-9);
  if (throttle * engineTorque(lo) <= pumpTorque(lo, nt)) return lo;
  return bisect((ne) => throttle * engineTorque(ne) - pumpTorque(ne, nt), lo, 7200);
}
/** Engine speed at which the turbine puts out `turbineTorque` (holding a steady speed). */
function converterSpeedFor(nt: number, turbineTorque: number): number {
  const lo = Math.max(nt, 1) * (1 + 1e-9);
  return bisect((ne) => pumpTorque(ne, nt) * torqueRatio(nt / ne) - turbineTorque, lo, 9000);
}

const MASS = 1350; // kg, car and driver
const CDA = 0.62; // m², drag coefficient × frontal area
const CRR = 0.011;
const RHO = 1.2;
const G = 9.81;
/** Rolling resistance and air drag (N) at v (m/s). */
export const roadLoad = (v: number) => (v > 0 ? MASS * G * CRR + 0.5 * RHO * CDA * v * v : 0);
/** Spinning parts make the car feel heavier in low gears (rule of thumb: 1.04 + a·N²). */
const massFactor = (overall: number) => 1.04 + 0.0018 * overall * overall;
const EFFICIENCY: Record<Mode, number> = { manual: 0.93, automatic: 0.88, cvt: 0.86 };

/* ------------------------------------------------------------------------------------------ */
/* The drive                                                                                   */
/* ------------------------------------------------------------------------------------------ */

/** Cruising speed: 110 km/h (68 mph). */
export const TARGET = 110 / 3.6;
/** Seconds of idling before the car pulls away. */
export const START = 0.8;
/** Fraction of full-throttle torque the driver asks for. */
const THROTTLE: Record<Throttle, number> = { light: 0.65, full: 1 };
/** Manual: engine rpm at which the driver shifts up. Full throttle: near the 6,500 rpm power peak. */
export const MANUAL_SHIFT_RPM: Record<Throttle, number> = { light: 3000, full: 6300 };
const LAUNCH_RPM: Record<Throttle, number> = { light: 1300, full: 2500 };
const MANUAL_SHIFT_TIME: Record<Throttle, number> = { light: 1.1, full: 0.75 };
/** Automatic: turbine rpm at which the transmission shifts up. */
export const AUTO_SHIFT_RPM: Record<Throttle, number> = { light: 2600, full: 6000 };
const AUTO_SHIFT_TIME: Record<Throttle, number> = { light: 0.8, full: 0.55 };
/** CVT: the engine speed it holds while the ratio changes. */
export const CVT_TARGET_RPM: Record<Throttle, number> = { light: 2400, full: 6200 };
/** CVT: fastest ratio change the pulleys make, per second. */
const CVT_RATE = 1.2;

/** One moment of the drive. All numbers, so moments in between can be interpolated. */
export interface Sample {
  /** animation time, s: steady stretches of the drive play faster than shifts (see pace()) */
  t: number;
  /** time in the drive itself, s */
  st: number;
  /** road speed, m/s */
  v: number;
  /** engine rpm */
  rpm: number;
  /** gearbox input rpm: manual input shaft, automatic turbine, CVT drive pulley */
  inRpm: number;
  /** gearbox output rpm (before the final drive): wheel rpm × final drive */
  outRpm: number;
  /** drive force at the tires, N */
  force: number;
  /** gearbox ratio in use (CVT: the current ratio) */
  ratio: number;
  /** gear in use (0 in a CVT); during a shift, `from` and `to` are set */
  gear: number;
  from: number;
  to: number;
  /** manual clutch: 0 released (pedal down) … 1 fully engaged */
  clutch: number;
  /** manual collars: −1 = engaged with the gear on its left, 0 neutral, 1 = right */
  c0: number;
  c1: number;
  c2: number;
  /** synchro ring at work: collar × 2 + (1 for its right side), or −1 */
  sync: number;
  /** torque converter: lock-up clutch 0 … 1, speed ratio, torque ratio, stator held (1) or freewheeling (0) */
  lockup: number;
  sr: number;
  tr: number;
  stator: number;
  /** automatic shift elements, 0 released … 1 applied */
  eC1: number;
  eC2: number;
  eB1: number;
  eB2: number;
  /** planetary member speeds, rpm (the carrier turns at outRpm) */
  ws: number;
  wr: number;
  /** cumulative angles, radians: engine, gearbox input, gearbox output, sun, ring */
  aE: number;
  aIn: number;
  aOut: number;
  aS: number;
  aR: number;
  /** CVT belt travel, in drawing units; converter fluid circulation, rpm·s */
  belt: number;
  flow: number;
  /** what is happening, in words: announced when it changes */
  phase: string;
}

export interface Drive {
  mode: Mode;
  throttle: Throttle;
  samples: Sample[];
  /** seconds */
  duration: number;
  trace: { d: string; at: number[]; len: number[] };
}

const DT = 1 / 120;
const REC = 2; // keep every 2nd step: 60 samples a second
export const RATE = 1 / DT / REC;
const TAU = 2 * Math.PI;
const ORD = ["", "1st", "2nd", "3rd", "4th", "5th", "6th"];
export const ordinal = (g: number) => ORD[g] ?? String(g);
const NUMBER = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const fmt = (v: number) => NUMBER.format(Math.round(v));

const blank = (): Sample => ({
  t: 0, st: 0, v: 0, rpm: IDLE, inRpm: 0, outRpm: 0, force: 0, ratio: 0, gear: 0, from: 0, to: 0,
  clutch: 0, c0: 0, c1: 0, c2: 0, sync: -1, lockup: 0, sr: 0, tr: 0, stator: 0,
  eC1: 0, eC2: 0, eB1: 0, eB2: 0, ws: 0, wr: 0, aE: 0, aIn: 0, aOut: 0, aS: 0, aR: 0, belt: 0, flow: 0, phase: "",
});

/** Which collar (0–2, left to right) and which side of it (−1 left, 1 right) locks each gear. */
export const COLLAR_OF: Record<number, { c: 0 | 1 | 2; side: -1 | 1 }> = {
  1: { c: 2, side: 1 }, 2: { c: 2, side: -1 },
  3: { c: 1, side: 1 }, 4: { c: 1, side: -1 },
  5: { c: 0, side: 1 }, 6: { c: 0, side: -1 },
};
const setCollarAt = (s: Sample, c: number, value: number) => {
  if (c === 0) s.c0 = value;
  else if (c === 1) s.c1 = value;
  else s.c2 = value;
};
const setCollar = (s: Sample, g: number, amount: number) => setCollarAt(s, COLLAR_OF[g].c, COLLAR_OF[g].side * amount);

const PHASE = {
  manual: {
    idle: "Engine idling. Clutch pedal down, 1st gear selected.",
    launch: "Pulling away in 1st: the clutch slips until engine and gearbox turn together.",
    gear: (g: number) => `${ordinal(g)} gear, clutch engaged.`,
    shift: (a: number, b: number) => `Shifting ${ordinal(a)} to ${ordinal(b)}: clutch disengaged, no drive to the wheels.`,
    cruise: "Cruising in 6th at 110 km/h.",
  },
  automatic: {
    idle: "Idling in Drive. The torque converter slips, so the car can stand still in gear.",
    launch: "Pulling away: the torque converter slips and multiplies torque.",
    gear: (g: number) =>
      ["", "1st gear: sun gear driven, ring gear held.", "2nd gear: ring gear driven, sun gear held.", "3rd gear: sun and ring locked together, 1 to 1."][g],
    shift: (a: number, b: number) => `Shifting ${ordinal(a)} to ${ordinal(b)}: one clutch releases as the next applies, so drive continues.`,
    locking: "Torque converter clutch locking up.",
    locked: "3rd gear, torque converter locked up: no slip.",
  },
  cvt: {
    idle: "Idling in Drive.",
    launch: `Pulling away at the lowest ratio, ${CVT.low.toFixed(2)} to 1.`,
    hold: (rpm: number) => `Ratio changing continuously: the engine holds about ${fmt(rpm)} rpm as speed rises.`,
    easing: `At cruising speed: the ratio moves up toward ${CVT.high.toFixed(2)} to 1.`,
    cruise: `Cruising at the highest ratio, ${CVT.high.toFixed(2)} to 1: about ${fmt(Math.round(rpmAt(TARGET, CVT.high * CVT.finalDrive) / 10) * 10)} rpm.`,
  },
};

/** Keep every REC-th step of the simulation. */
function recorder() {
  const out: Sample[] = [];
  let step = 0;
  return {
    out,
    push(s: Sample) {
      if (step++ % REC === 0) out.push({ ...s, st: (out.length * REC) * DT });
    },
  };
}

/** Steady stretches between events play this many times faster than real time. */
export const FAST = 2.5;
/**
 * Animation time for each sample, and the angles of everything that turns, integrated over
 * animation time (so parts on screen always turn at real speed / SLOWDOWN, whatever the pace).
 * Launches, shifts and lock-ups play at real speed; the steady pulls between them play FAST.
 */
function pace(mode: Mode, raw: Sample[]): Sample[] {
  const dt = 1 / RATE, near = Math.round(0.5 * RATE), smooth = Math.round(0.25 * RATE);
  const busy = raw.map((s, i) =>
    s.st < START + 0.5 || s.from > 0 || (mode === "manual" && s.clutch < 0.999) || (s.lockup > 0 && s.lockup < 1) || (i > 0 && s.phase !== raw[i - 1].phase),
  );
  const fast = raw.map((_, i) => {
    for (let j = Math.max(0, i - near); j <= Math.min(raw.length - 1, i + near); j++) if (busy[j]) return 1;
    return FAST;
  });
  const k = fast.map((_, i) => {
    let sum = 0, cnt = 0;
    for (let j = Math.max(0, i - smooth); j <= Math.min(raw.length - 1, i + smooth); j++) (sum += fast[j]), cnt++;
    return sum / cnt;
  });
  const w = (rpm: number, dtau: number) => (rpm * TAU * dtau) / 60;
  let t = 0;
  const acc = { aE: 0, aIn: 0, aOut: 0, aS: 0, aR: 0, belt: 0, flow: 0 };
  return raw.map((s, i) => {
    const out = { ...s, ...acc, t };
    const dtau = dt / k[i];
    acc.aE += w(s.rpm, dtau);
    acc.aIn += w(s.inRpm, dtau);
    acc.aOut += w(s.outRpm, dtau);
    acc.aS += w(s.ws, dtau);
    acc.aR += w(s.wr, dtau);
    acc.flow += Math.max(0, s.rpm - s.inRpm) * dtau;
    if (mode === "cvt") acc.belt += w(s.inRpm, dtau) * beltRadii(s.ratio || CVT.low).r1;
    t += dtau;
    return out;
  });
}

const accelerate = (v: number, force: number, overall: number) =>
  Math.max(0, v + ((force - roadLoad(v)) / (MASS * massFactor(overall))) * DT);

function simulateManual(throttle: Throttle): Sample[] {
  const R = MANUAL.ratios, FD = MANUAL.finalDrive, thr = THROTTLE[throttle], eta = EFFICIENCY.manual;
  const rec = recorder();
  let t = 0, v = 0, g = 1, cruise = false, since = 0, done = 0;
  let stage: "idle" | "launch" | "gear" | "shift" = "idle";
  const sh = { from: 1, to: 2, t0: 0, dur: 1, rpm0: -1 };
  for (let guard = 0; guard < 120 * 90; guard++) {
    const s = blank();
    const outRpm = wheelRpm(v) * FD;
    s.outRpm = outRpm;
    s.v = v;
    let overall = 0;
    if (stage === "idle") {
      s.rpm = IDLE;
      setCollar(s, 1, easeInOut(clamp((t - 0.1) / 0.45)));
      s.gear = 1;
      s.ratio = R[0];
      s.phase = PHASE.manual.idle;
      if (t >= START) stage = "launch";
    } else if (stage === "launch") {
      const u = t - START;
      // The pedal comes up to the bite point and the clutch passes the engine's torque while it
      // slips; it is fully engaged only once the gearbox has caught up with the engine.
      const bite = easeInOut(clamp(u / (throttle === "full" ? 0.6 : 0.9)));
      s.rpm = lerp(IDLE, LAUNCH_RPM[throttle], easeInOut(clamp(u / 0.35)));
      s.inRpm = outRpm * R[0];
      s.clutch = bite * (0.6 + 0.35 * clamp(s.inRpm / s.rpm));
      setCollar(s, 1, 1);
      s.gear = 1;
      s.ratio = R[0];
      overall = R[0] * FD;
      s.force = (bite * thr * engineTorque(s.rpm) * overall * eta) / RADIUS;
      s.phase = PHASE.manual.launch;
      if (s.inRpm >= s.rpm && u > 0.3) {
        stage = "gear";
        since = 0;
      }
    }
    if (stage === "gear") {
      s.inRpm = s.rpm = outRpm * R[g - 1];
      s.clutch = 1;
      setCollar(s, g, 1);
      s.gear = g;
      s.ratio = R[g - 1];
      overall = R[g - 1] * FD;
      s.force = cruise ? roadLoad(v) : (thr * engineTorque(s.rpm) * overall * eta) / RADIUS;
      s.phase = cruise && g === 6 ? PHASE.manual.cruise : PHASE.manual.gear(g);
      since += DT;
      const up = !cruise && g < 6 && s.rpm >= MANUAL_SHIFT_RPM[throttle];
      const settle = cruise && g < 6 && since > 0.5; // at cruising speed, shift on up to 6th
      if (up || settle) {
        Object.assign(sh, { from: g, to: g + 1, t0: t, dur: MANUAL_SHIFT_TIME[up ? throttle : "light"], rpm0: -1 });
        stage = "shift";
      } else if (cruise && g === 6 && (done += DT) > 3) break;
    }
    if (stage === "shift") {
      // Clutch out, collar out of the old gear, synchro brings the input shaft to the new gear's
      // speed, collar into the new gear, clutch in.
      const tau = clamp((t - sh.t0) / sh.dur);
      const rOld = R[sh.from - 1], rNew = R[sh.to - 1];
      const inOld = outRpm * rOld, inNew = outRpm * rNew;
      s.from = sh.from;
      s.to = sh.to;
      s.clutch = tau < 0.2 ? 1 - easeInOut(tau / 0.2) : tau < 0.75 ? 0 : easeInOut((tau - 0.75) / 0.25);
      const o = COLLAR_OF[sh.from], w = COLLAR_OF[sh.to];
      setCollarAt(s, o.c, o.side * (1 - easeInOut(clamp((tau - 0.2) / 0.18))));
      if (tau >= 0.42) {
        const amount = tau < 0.5 ? 0.55 * easeInOut((tau - 0.42) / 0.08) : tau < 0.62 ? 0.55 : lerp(0.55, 1, easeInOut(clamp((tau - 0.62) / 0.1)));
        setCollarAt(s, w.c, w.side * amount);
      }
      s.sync = tau >= 0.46 && tau < 0.64 ? w.c * 2 + (w.side > 0 ? 1 : 0) : -1;
      s.inRpm = tau < 0.46 ? inOld : tau < 0.62 ? lerp(inOld, inNew, easeInOut((tau - 0.46) / 0.16)) : inNew;
      if (tau >= 0.2 && sh.rpm0 < 0) sh.rpm0 = inOld;
      s.rpm = tau < 0.2 ? inOld : tau < 0.85 ? lerp(sh.rpm0, inNew, easeInOut((tau - 0.2) / 0.65)) : inNew;
      const r = tau < 0.5 ? rOld : rNew;
      s.ratio = tau < 0.42 ? rOld : tau < 0.62 ? 0 : rNew;
      overall = s.clutch > 0 ? r * FD : 0;
      s.force = cruise ? s.clutch * roadLoad(v) : (s.clutch * thr * engineTorque(s.rpm) * r * FD * eta) / RADIUS;
      s.phase = PHASE.manual.shift(sh.from, sh.to);
      if (tau >= 1) {
        g = sh.to;
        stage = "gear";
        since = 0;
      }
    }
    rec.push(s);
    if (!cruise) v = accelerate(v, s.force, overall);
    if (!cruise && v >= TARGET) {
      cruise = true;
      v = TARGET;
    }
    t += DT;
  }
  return rec.out;
}

/** Planetary member speeds while in gear `a`, or shifting from `a` to `b`, at gearbox ratio i. */
export function memberSpeeds(a: number, b: number, i: number, wc: number): { ws: number; wr: number } {
  const [i1, i2] = AUTOMATIC.ratios;
  const lo = Math.min(a, b), hi = Math.max(a, b);
  if (lo === hi) {
    if (lo === 1) return { ws: i * wc, wr: 0 };
    if (lo === 2) return { ws: 0, wr: i * wc };
    return { ws: wc, wr: wc };
  }
  if (lo === 1 && hi === 2) {
    // Both clutches slipping: the sun slows from input speed to a stop while the ring speeds up.
    const ws = (i1 * wc * (i - i2)) / (i1 - i2);
    return { ws, wr: ringSpeed(ws, wc) };
  }
  // 2 ↔ 3: the ring stays on the input; the sun is released from its brake and joins it.
  const wr = i * wc;
  return { ws: sunSpeed(wr, wc), wr };
}

function simulateConverterDrive(mode: "automatic" | "cvt", throttle: Throttle): Sample[] {
  const thr = THROTTLE[throttle], eta = EFFICIENCY[mode];
  const FD = mode === "automatic" ? AUTOMATIC.finalDrive : CVT.finalDrive;
  const R = AUTOMATIC.ratios;
  const rec = recorder();
  let t = 0, v = 0, g = 1, lock = 0, cruise = false, since = 0, done = 0, coupled = false;
  let i = mode === "automatic" ? R[0] : CVT.low;
  let stage: "idle" | "gear" | "shift" = "idle";
  const sh = { from: 1, to: 2, t0: 0, dur: 1 };
  for (let guard = 0; guard < 120 * 90; guard++) {
    const s = blank();
    const outRpm = wheelRpm(v) * FD;
    s.v = v;
    s.outRpm = outRpm;
    let tau = 0;
    let el: { c1: number; c2: number; b1: number; b2: number } = AUTOMATIC.elements[g - 1];
    if (mode === "automatic") {
      i = R[g - 1];
      if (stage === "shift") {
        // Torque phase: the oncoming element takes the load from the offgoing one, ratio unchanged.
        // Inertia phase: the ratio, and with it the turbine speed, moves to the new gear.
        tau = clamp((t - sh.t0) / sh.dur);
        const iO = R[sh.from - 1], iN = R[sh.to - 1], h = clamp(tau / 0.35);
        i = tau < 0.35 ? iO : lerp(iO, iN, easeInOut((tau - 0.35) / 0.65));
        const A = AUTOMATIC.elements[sh.from - 1], B = AUTOMATIC.elements[sh.to - 1];
        el = { c1: lerp(A.c1, B.c1, h), c2: lerp(A.c2, B.c2, h), b1: lerp(A.b1, B.b1, h), b2: lerp(A.b2, B.b2, h) };
        s.from = sh.from;
        s.to = sh.to;
      }
      Object.assign(s, { eC1: el.c1, eC2: el.c2, eB1: el.b1, eB2: el.b2 });
      s.gear = g;
    }
    const nt = stage === "idle" ? 0 : outRpm * i;
    let ne: number, tt: number;
    if (stage === "idle") {
      ne = IDLE;
      tt = 0;
    } else if (cruise) {
      tt = (roadLoad(v) * RADIUS) / (i * FD * eta);
      ne = lock >= 1 ? nt : lerp(converterSpeedFor(nt, tt), nt, lock);
    } else if (lock >= 1) {
      ne = nt;
      tt = thr * engineTorque(nt);
    } else {
      const neC = converterEngineSpeed(nt, thr);
      ne = lerp(neC, nt, lock);
      tt = lerp(torqueRatio(nt / neC) * thr * engineTorque(neC), thr * engineTorque(nt), lock);
    }
    s.rpm = Math.max(ne, stage === "idle" ? IDLE : 0);
    s.inRpm = nt;
    s.ratio = i;
    s.lockup = lock;
    s.sr = s.rpm > 0 ? nt / s.rpm : 0;
    s.tr = lock >= 1 ? 1 : lerp(torqueRatio(s.sr), 1, lock);
    s.stator = lock < 0.5 && s.sr < CONVERTER.coupling ? 1 : 0;
    const iOut = stage === "shift" && tau < 0.35 ? lerp(R[sh.from - 1], R[sh.to - 1], tau / 0.35) : i;
    s.force = stage === "idle" ? 0 : cruise ? roadLoad(v) : (tt * iOut * FD * eta) / RADIUS;
    if (mode === "automatic" && stage !== "idle") Object.assign(s, memberSpeeds(stage === "shift" ? sh.from : g, stage === "shift" ? sh.to : g, i, outRpm));

    // Phase, and what the controller does next.
    if (stage === "idle") {
      s.phase = PHASE[mode].idle;
      if (t >= START) stage = "gear";
    } else if (mode === "automatic") {
      if (!coupled && s.sr >= CONVERTER.coupling) coupled = true;
      if (stage === "shift") s.phase = PHASE.automatic.shift(sh.from, sh.to);
      else if (lock >= 1) s.phase = PHASE.automatic.locked;
      else if (lock > 0) s.phase = PHASE.automatic.locking;
      else s.phase = g === 1 && !coupled ? PHASE.automatic.launch : PHASE.automatic.gear(g);
      if (stage === "shift" && tau >= 1) {
        g = sh.to;
        stage = "gear";
        since = 0;
      } else if (stage === "gear") {
        since += DT;
        const up = !cruise && g < 3 && nt >= AUTO_SHIFT_RPM[throttle];
        if (up || (cruise && g < 3 && since > 0.4)) {
          Object.assign(sh, { from: g, to: g + 1, t0: t, dur: AUTO_SHIFT_TIME[up ? throttle : "light"] });
          stage = "shift";
        }
      }
      const wantLock = stage === "gear" && g === 3 && since > 0.3 && (cruise || (throttle === "light" && v > 75 / 3.6));
      if (wantLock || lock > 0) lock = Math.min(1, lock + DT / 0.8);
      if (cruise && lock >= 1 && (done += DT) > 3) {
        rec.push(s);
        break;
      }
    } else {
      // CVT: the pulleys move the ratio toward whatever holds the engine at its target speed,
      // as fast as they can; at cruise, toward the highest ratio.
      const want = cruise ? CVT.high : clamp(CVT_TARGET_RPM[throttle] / Math.max(outRpm, 1e-6), CVT.high, CVT.low);
      i += clamp(want - i, -CVT_RATE * DT, CVT_RATE * DT);
      if (lock > 0 || (v > 15 / 3.6 && s.sr > 0.8)) lock = Math.min(1, lock + DT / 0.6);
      if (cruise) s.phase = Math.abs(s.ratio - CVT.high) < 0.005 ? PHASE.cvt.cruise : PHASE.cvt.easing;
      else s.phase = s.ratio > CVT.low - 0.005 ? PHASE.cvt.launch : PHASE.cvt.hold(CVT_TARGET_RPM[throttle]);
      if (cruise && Math.abs(i - CVT.high) < 1e-6 && lock >= 1 && (done += DT) > 3) {
        rec.push(s);
        break;
      }
    }
    rec.push(s);
    if (!cruise) v = accelerate(v, s.force, i * FD);
    if (!cruise && v >= TARGET) {
      cruise = true;
      v = TARGET;
    }
    t += DT;
  }
  return rec.out;
}

const KEYS = Object.keys(blank()).filter((k) => k !== "phase") as (keyof Sample)[];
const STEPPED = new Set<keyof Sample>(["gear", "from", "to", "sync"]);

const cache = new Map<string, Drive>();
/** The whole drive for one transmission and throttle, simulated once and cached. */
export function drive(mode: Mode, throttle: Throttle): Drive {
  const key = `${mode}/${throttle}`;
  let d = cache.get(key);
  if (!d) {
    const samples = pace(mode, mode === "manual" ? simulateManual(throttle) : simulateConverterDrive(mode, throttle));
    d = { mode, throttle, samples, duration: samples[samples.length - 1].t, trace: traceOf(samples) };
    cache.set(key, d);
  }
  return d;
}

/** Index of the last sample at or before animation time t. */
function indexAt(times: (i: number) => number, count: number, t: number) {
  let lo = 0, hi = count - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (times(mid) <= t) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
/** The drive at animation time t (seconds, clamped to the drive), interpolated between samples. */
export function stateAt(d: Drive, t: number): Sample {
  const tt = clamp(t, 0, d.duration), S = d.samples;
  const i = indexAt((j) => S[j].t, S.length, tt);
  const a = S[i], b = S[Math.min(i + 1, S.length - 1)];
  const f = b.t > a.t ? (tt - a.t) / (b.t - a.t) : 0;
  const s = { ...a };
  for (const k of KEYS) if (!STEPPED.has(k)) (s[k] as number) = lerp(a[k] as number, b[k] as number, f);
  s.t = tt;
  return s;
}

/** The live numbers under the animation. */
export function readout(d: Drive, s: Sample): string {
  let what: string;
  if (d.mode === "cvt") what = `ratio ${s.ratio.toFixed(2)}`;
  else if (s.from) what = `${ordinal(s.from)} → ${ordinal(s.to)}`;
  else what = `${ordinal(s.gear)} gear${d.mode === "automatic" && s.lockup >= 0.99 ? ", locked up" : ""}`;
  return `${what} · ${fmt(Math.round(s.rpm / 10) * 10)} rpm · ${fmt(kmh(s.v))} km/h (${fmt(mph(s.v))} mph)`;
}

/* ------------------------------------------------------------------------------------------ */
/* Geometry                                                                                    */
/* ------------------------------------------------------------------------------------------ */

/** Parts on screen turn this much slower than the real ones, so they can be followed by eye. */
export const SLOWDOWN = 200;
const VIS = 1 / SLOWDOWN;

/**
 * The manual gearbox, side view: input shaft and output shaft on one line, countershaft below.
 * The input gear drives the countershaft; each countershaft gear drives a gear that turns freely
 * on the output shaft until a collar locks it. Every pair spans the same centre distance C, so
 * r_out + r_counter = C, and pair n gives (rC0/rIn)·(rOut/rCounter) = ratio n.
 */
export const MG = (() => {
  const y = 92, ycs = 170, C = ycs - y, k = 1.45;
  const rIn = C / (1 + k), rCs = C - rIn;
  const pairs = MANUAL.ratios.map((ratio) => {
    const rc = C / (1 + ratio / k);
    return { rc, ro: C - rc };
  });
  const x: Record<number, number> = { 6: 152, 5: 216, 4: 256, 3: 320, 2: 360, 1: 424 };
  const collars = [
    { x: 197, left: 6, right: 5 },
    { x: 301, left: 4, right: 3 },
    { x: 405, left: 2, right: 1 },
  ];
  return { y, ycs, C, k, rIn, rCs, pairs, x, xIn: 116, w: 26, collars };
})();

/** Planetary drawing: module 3, so pitch radii are 1.5 × tooth count. */
export const PG = (() => {
  const m = 3, c = { x: 420, y: 118 };
  const rs = (m * PLANETARY.sun) / 2, rp = (m * PLANETARY.planet) / 2, rr = (m * PLANETARY.ring) / 2;
  return { m, c, rs, rp, rr, a: rs + rp, outer: rr + 14 };
})();
/** Ring turned half a tooth (in general π·Zp/Zr) so that its teeth meet the planets' gaps. */
const RING_PHASE = (Math.PI * PLANETARY.planet) / PLANETARY.ring;

/**
 * Drawn angles (radians, clockwise on screen) of the planetary members. Planet j sits at angle
 * ψ = θc + 2πj/N and is turned so its teeth fall in the sun's gaps; it then also meshes with
 * the ring because Willis holds for the angles and (Zs + Zr)/N is a whole number.
 */
export function planetaryAngles(thS: number, thR: number, thC: number, p = PLANETARY) {
  const planets = Array.from({ length: p.planets }, (_, j) => {
    const psi = thC + (TAU * j) / p.planets;
    return { psi, phi: psi + Math.PI - Math.PI / p.planet + ((psi - thS) * p.sun) / p.planet };
  });
  return { sun: thS, ring: thR + RING_PHASE, carrier: thC, planets };
}

/** CVT: pulley centres and the belt's fixed length. */
export const CG = (() => {
  const y = 104, x1 = 165, x2 = 435, rim = 82, maxR = 78;
  return { y, x1, x2, C: x2 - x1, rim, maxR };
})();
/** Length of an open belt around pulleys of radii r1, r2 with centres C apart. */
export function beltLength(r1: number, r2: number, C = CG.C) {
  const b = Math.asin((r2 - r1) / C);
  return 2 * C * Math.cos(b) + Math.PI * (r1 + r2) + 2 * b * (r2 - r1);
}
/** The belt is as long as it is at the lowest ratio with the driven pulley at its largest. */
export const BELT = beltLength(CG.maxR / CVT.low, CG.maxR);
/** Belt radii on the drive (r1) and driven (r2) pulleys for ratio i = r2/r1, belt length fixed. */
export function beltRadii(i: number): { r1: number; r2: number } {
  const r1 = bisect((r) => beltLength(r, i * r) - BELT, 1, 120);
  return { r1, r2: i * r1 };
}
/** SVG path of the belt, and its length (which is BELT). */
export function beltPath(r1: number, r2: number): { d: string; length: number } {
  const { x1, x2, y, C } = CG;
  const b = Math.asin((r2 - r1) / C);
  const nu = { x: -Math.sin(b), y: -Math.cos(b) }, nl = { x: -Math.sin(b), y: Math.cos(b) };
  const p = (x: number, r: number, k: Pt) => `${n(x + r * k.x)} ${n(y + r * k.y)}`;
  const d =
    `M${p(x1, r1, nu)}L${p(x2, r2, nu)}A${n(r2)} ${n(r2)} 0 ${b > 0 ? 1 : 0} 1 ${p(x2, r2, nl)}` +
    `L${p(x1, r1, nl)}A${n(r1)} ${n(r1)} 0 ${b < 0 ? 1 : 0} 1 ${p(x1, r1, nu)}Z`;
  const span = Math.hypot(x2 + r2 * nu.x - (x1 + r1 * nu.x), r2 * nu.y - r1 * nu.y);
  return { d, length: 2 * span + r2 * (Math.PI + 2 * b) + r1 * (Math.PI - 2 * b) };
}

/** A spur gear outline around (0, 0): Z trapezoid teeth, tooth 0 centred on angle 0. */
function gearPath(z: number, pitch: number, m: number, internal = false) {
  const pts: Pt[] = [];
  const h = Math.PI / z;
  const root = internal ? pitch + 1.25 * m : pitch - 1.25 * m;
  const tip = internal ? pitch - m : pitch + m;
  for (let k = 0; k < z; k++) {
    const c = (TAU * k) / z;
    pts.push(polar({ x: 0, y: 0 }, root, c - 0.62 * h), polar({ x: 0, y: 0 }, tip, c - 0.3 * h));
    pts.push(polar({ x: 0, y: 0 }, tip, c + 0.3 * h), polar({ x: 0, y: 0 }, root, c + 0.62 * h));
  }
  return pts.map((q, i) => `${i ? "L" : "M"}${n(q.x)} ${n(q.y)}`).join("") + "Z";
}
const circlePath = (r: number) => `M${n(r)} 0A${n(r)} ${n(r)} 0 1 1 ${n(-r)} 0A${n(r)} ${n(r)} 0 1 1 ${n(r)} 0Z`;
const SHAPES = {
  sun: gearPath(PLANETARY.sun, PG.rs, PG.m) + circlePath(8),
  planet: gearPath(PLANETARY.planet, PG.rp, PG.m) + circlePath(5),
  ring: circlePath(PG.outer) + gearPath(PLANETARY.ring, PG.rr, PG.m, true),
  carrier: (() => {
    const pts = [0, 1, 2].map((j) => polar({ x: 0, y: 0 }, PG.a + 16, (TAU * j) / 3));
    return `M${pts.map((q) => `${n(q.x)} ${n(q.y)}`).join("L")}Z`;
  })(),
  spokes: [0, 1, 2].map((j) => { const a = polar({ x: 0, y: 0 }, 16, (TAU * j) / 3), b = polar({ x: 0, y: 0 }, CG.rim - 8, (TAU * j) / 3); return `M${n(a.x)} ${n(a.y)}L${n(b.x)} ${n(b.y)}`; }).join(""),
};

/* ------------------------------------------------------------------------------------------ */
/* Drawing                                                                                     */
/* ------------------------------------------------------------------------------------------ */

/** One SVG element: tag, a stable key (data-k), attributes, optional text. */
export type El = { tag: string; k: string; a: Record<string, string | number>; text?: string };
const E = (tag: string, k: string, a: Record<string, string | number>, text?: string): El => ({ tag, k, a, text });

/** Attribute value as written into the SVG, in the preview and in the browser alike. */
export const attr = (v: string | number) => (typeof v === "number" ? String(n(v)) : v);
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
export function serialize(els: El[]): string {
  return els
    .map((e) => `<${e.tag} data-k="${e.k}"${Object.entries(e.a).map(([k, v]) => ` ${k}="${esc(attr(v))}"`).join("")}>${e.text ? esc(e.text) : ""}</${e.tag}>`)
    .join("");
}

/** Teeth of a gear seen from the side: lines across its face, those turned toward us. */
function stripes(x0: number, w: number, cy: number, r: number, th: number) {
  const z = Math.max(10, Math.round((TAU * r) / 7));
  let d = "";
  for (let j = 0; j < z; j++) {
    const p = th + (TAU * j) / z;
    if (Math.sin(p) <= 0.05) continue;
    d += `M${n(x0 + 2)} ${n(cy - r * Math.cos(p))}H${n(x0 + w - 2)}`;
  }
  return d || "M0 0";
}
const rect = (k: string, x: number, y: number, w: number, h: number, cls: string) => E("rect", k, { x, y, width: w, height: h, class: cls });
const text = (k: string, x: number, y: number, s: string, cls = "tx-lbl", anchor = "middle") => E("text", k, { x, y, "text-anchor": anchor, class: cls }, s);

const collarPos = (s: Sample, c: number) => (c === 0 ? s.c0 : c === 1 ? s.c1 : s.c2);
/** Is gear g locked to the output shaft by its collar? */
export const engaged = (s: Sample, g: number) => collarPos(s, COLLAR_OF[g].c) * COLLAR_OF[g].side > 0.97;

/** Gap left at each mesh line, so the two gears of a pair read as two. */
const GAP = 1.6;
function manualEls(s: Sample, els: El[]) {
  const { y, ycs, rIn, rCs, pairs, x, xIn, w, collars } = MG;
  const power = s.clutch > 0.02 && s.force > 1;
  const pc = (on: boolean) => (on && power ? "tx-drive" : "tx-free");
  const thIn = s.aIn * VIS, thCs = (-thIn * rIn) / rCs, thE = s.aE * VIS;

  // Engine and clutch
  els.push(rect("m-crank", 0, y - 7, 34, 14, "tx-engine"));
  els.push(rect("m-fly", 30, y - 60, 12, 120, "tx-engine"), E("path", "m-fly-t", { d: stripes(30, 12, y, 60, thE), class: "tx-teeth" }));
  const xd = lerp(46.5, 43, s.clutch), xp = lerp(56, 49, s.clutch);
  els.push(rect("m-in", 46, y - 5, 100, 10, pc(true)));
  els.push(rect("m-disc", xd, y - 50, 5, 100, s.clutch > 0.02 ? "tx-drive" : "tx-free"));
  els.push(rect("m-pp", xp, y - 52, 8, 104, "tx-engine"), E("path", "m-pp-t", { d: stripes(xp, 8, y, 52, thE), class: "tx-teeth" }));
  els.push(E("path", "m-cover", { d: `M42 ${y - 58}H66V${y + 58}H42`, class: "tx-cover" }));

  // Shafts
  els.push(rect("m-cs", 108, ycs - 5, 346, 10, pc(true)));
  els.push(rect("m-out", 144, y - 5, 440, 10, power ? "tx-drive" : "tx-free"));
  els.push(E("path", "m-arrow", { d: `M584 ${y - 12}L599 ${y}L584 ${y + 12}Z`, class: power ? "tx-drive" : "tx-free" }));

  // Constant-mesh pair: input gear and the countershaft gear it drives
  const ri = rIn - GAP, rcs = rCs - GAP;
  els.push(rect("m-gi", xIn, y - ri, w, 2 * ri, pc(true)), E("path", "m-gi-t", { d: stripes(xIn, w, y, ri, thIn), class: "tx-teeth" }));
  els.push(rect("m-gc0", xIn, ycs - rcs, w, 2 * rcs, pc(true)), E("path", "m-gc0-t", { d: stripes(xIn, w, ycs, rcs, thCs), class: "tx-teeth" }));

  // The six pairs
  for (let g = 1; g <= 6; g++) {
    const { rc, ro } = pairs[g - 1], on = engaged(s, g), x0 = x[g];
    const thO = (-thCs * rc) / ro, c = rc - GAP, o = ro - GAP;
    els.push(rect(`m-gc${g}`, x0, ycs - c, w, 2 * c, pc(on)), E("path", `m-gc${g}-t`, { d: stripes(x0, w, ycs, c, thCs), class: "tx-teeth" }));
    els.push(rect(`m-go${g}`, x0, y - o, w, 2 * o, pc(on)), E("path", `m-go${g}-t`, { d: stripes(x0, w, y, o, thO), class: "tx-teeth" }));
  }
  // Collars, synchro rings, dog teeth
  collars.forEach((c, i) => {
    const pos = collarPos(s, i);
    els.push(rect(`m-col${i}`, c.x - 11 + pos * 7, y - 17, 22, 34, "tx-move"));
    for (const side of [-1, 1] as const) {
      const code = i * 2 + (side > 0 ? 1 : 0);
      els.push(rect(`m-syn${code}`, side < 0 ? c.x - 14 : c.x + 12, y - 15, 2, 30, s.sync === code ? "tx-move" : "tx-free"));
      const g = side < 0 ? c.left : c.right;
      els.push(rect(`m-dog${g}`, side < 0 ? x[g] + w : x[g] - 4, y - 13, 4, 26, pc(engaged(s, g))));
    }
  });
  // Labels
  for (let g = 1; g <= 6; g++) els.push(text(`m-num${g}`, x[g] + w / 2, 27, String(g), engaged(s, g) ? "tx-num on" : "tx-num"));
  els.push(text("m-l-clutch", 44, 22, "clutch"), text("m-l-engine", 2, 184, "engine", "tx-lbl", "start"));
  els.push(text("m-l-wheels", 598, 76, "to wheels", "tx-lbl", "end"), text("m-l-cs", 598, 216, "countershaft", "tx-lbl", "end"));
}

const FLOW_SCALE = 0.012;
function automaticEls(s: Sample, els: El[]) {
  const y = 118, xt = 109, xi = 113, Rt = 54, rho = 30;
  const power = s.force > 1;
  els.push(rect("a-crank", 0, y - 6, 38, 12, "tx-engine"));
  els.push(E("rect", "a-house", { x: 36, y: y - 92, width: 150, height: 184, rx: 26, class: "tx-house" }));
  const xl = lerp(58, 40, s.lockup);
  const luCls = s.lockup >= 0.99 ? "tx-drive" : s.lockup > 0 ? "tx-move" : "tx-free";
  els.push(rect("a-lu0", xl, y - 86, 6, 64, luCls), rect("a-lu1", xl, y + 22, 6, 64, luCls));
  els.push(rect("a-hub", 92, y - 30, 6, 60, power ? "tx-drive" : "tx-free"));
  for (const [j, sgn] of [[0, -1], [1, 1]] as const) {
    const cy = y + sgn * Rt;
    els.push(E("path", `a-tb${j}`, { d: `M${xt} ${cy - rho}A${rho} ${rho} 0 0 0 ${xt} ${cy + rho}Z`, class: power ? "tx-drive" : "tx-free" }));
    els.push(E("path", `a-im${j}`, { d: `M${xi} ${cy - rho}A${rho} ${rho} 0 0 1 ${xi} ${cy + rho}Z`, class: "tx-engine" }));
    const sy = sgn < 0 ? cy + rho - 14 : cy - rho + 2;
    els.push(rect(`a-st${j}`, 103, sy, 16, 12, s.stator ? "tx-held" : "tx-free"));
    // Fluid: out along the impeller (away from the axis), across, back in along the turbine
    const sweep = sgn < 0 ? 0 : 1;
    els.push(E("path", `a-fl${j}`, {
      d: `M127 ${cy}A16 17 0 0 ${sweep} 95 ${cy}A16 17 0 0 ${sweep} 127 ${cy}`,
      class: "tx-flow",
      "stroke-dashoffset": -s.flow * FLOW_SCALE,
      opacity: clamp((s.rpm - s.inRpm) / 150),
    }));
  }
  els.push(rect("a-shaft", 96, y - 5, 196, 10, power ? "tx-drive" : "tx-free"));
  els.push(E("path", "a-arrow", { d: `M290 ${y - 12}L304 ${y}L290 ${y + 12}Z`, class: power ? "tx-drive" : "tx-free" }));

  // Planetary gearset, end on
  const { c, a } = PG;
  const ang = planetaryAngles(s.aS * VIS, s.aR * VIS, s.aOut * VIS);
  const deg = (r: number) => n((r * 180) / Math.PI);
  const member = (applied: number, held: number) => (held > 0.5 ? "tx-held" : applied > 0.5 && power ? "tx-drive" : "tx-free");
  els.push(E("circle", "a-band", { cx: c.x, cy: c.y, r: PG.outer + 6, class: s.eB1 > 0.5 ? "tx-band-on" : "tx-band-off" }));
  els.push(E("path", "a-ring", { d: SHAPES.ring, "fill-rule": "evenodd", transform: `translate(${c.x} ${c.y}) rotate(${deg(ang.ring)})`, class: member(s.eC2, s.eB1) }));
  els.push(E("path", "a-car", { d: SHAPES.carrier, transform: `translate(${c.x} ${c.y}) rotate(${deg(ang.carrier)})`, class: "tx-carrier" }));
  ang.planets.forEach((p, j) => {
    const q = polar(c, a, p.psi);
    els.push(E("path", `a-p${j}`, { d: SHAPES.planet, "fill-rule": "evenodd", transform: `translate(${n(q.x)} ${n(q.y)}) rotate(${deg(p.phi)})`, class: "tx-free" }));
  });
  els.push(E("path", "a-sun", { d: SHAPES.sun, "fill-rule": "evenodd", transform: `translate(${c.x} ${c.y}) rotate(${deg(ang.sun)})`, class: member(s.eC1, s.eB2) }));
  ang.planets.forEach((p, j) => {
    const q = polar(c, a, p.psi);
    els.push(E("circle", `a-pin${j}`, { cx: q.x, cy: q.y, r: 6, class: "tx-pin" }));
  });
  // Labels
  const role = s.from
    ? `${ordinal(s.from)} → ${ordinal(s.to)}: clutches swap`
    : ["", "1st: sun in, ring held", "2nd: ring in, sun held", "3rd: all locked, 1 : 1"][s.gear];
  els.push(text("a-l-tc", 111, 242, "torque converter"), text("a-l-ring", 530, 32, "ring", "tx-lbl", "start"));
  els.push(text("a-l-sun", c.x, c.y + 8, "sun", "tx-lbl halo"), text("a-l-role", c.x, 254, role));
}

/** Upper half of a cut through a CVT pulley: fixed half, sliding half, belt between them. */
function pulleyCut(xc: number, r: number, mirror: boolean) {
  const yA = 252, sc = 0.62, tan = 0.3, B = 16, T = 10, rh = 7, rt = CG.rim * sc, rd = r * sc;
  const xf = xc + tan * 33 - B / 2;
  const F = (rho: number) => xf - tan * rho;
  const M = (rho: number) => xf + B + tan * rho - 2 * tan * rd;
  const X = (v: number) => (mirror ? 2 * xc - v : v);
  const poly = (pts: [number, number][]) => `M${pts.map(([px, py]) => `${n(X(px))} ${n(yA - py)}`).join("L")}Z`;
  return {
    fixed: poly([[F(rh) - T, rh], [F(rh), rh], [F(rt), rt], [F(rt) - T, rt]]),
    moving: poly([[M(rh), rh], [M(rh) + T, rh], [M(rt) + T, rt], [M(rt), rt]]),
    belt: poly([[F(rd - 5), rd - 5], [M(rd - 5), rd - 5], [M(rd + 5), rd + 5], [F(rd + 5), rd + 5]]),
    axis: `M${xc - 62} ${yA}H${xc + 62}`,
  };
}

function cvtEls(s: Sample, els: El[]) {
  const { x1, x2, y, rim } = CG;
  const { r1, r2 } = beltRadii(s.ratio || CVT.low);
  const power = s.force > 1;
  const deg = (r: number) => n((r * 180) / Math.PI);
  for (const [j, cx, r, a] of [[1, x1, r1, s.aIn], [2, x2, r2, s.aOut]] as const) {
    els.push(E("circle", `c-p${j}`, { cx, cy: y, r: rim, class: "tx-sheave" }));
    els.push(E("circle", `c-e${j}`, { cx, cy: y, r, class: "tx-face" }));
    els.push(E("path", `c-s${j}`, { d: SHAPES.spokes, transform: `translate(${cx} ${y}) rotate(${deg(a * VIS)})`, class: "tx-spoke" }));
    els.push(E("circle", `c-h${j}`, { cx, cy: y, r: 12, class: power ? "tx-drive" : "tx-free" }));
  }
  const belt = beltPath(r1, r2).d;
  els.push(E("path", "c-belt", { d: belt, class: power ? "tx-belt on" : "tx-belt" }));
  els.push(E("path", "c-seg", { d: belt, class: "tx-seg", "stroke-dashoffset": -s.belt * VIS }));
  els.push(text("c-ratio", 300, 114, `${s.ratio.toFixed(2)} : 1`, "tx-big"));
  for (const [j, cx, r, mirror] of [[1, x1, r1, false], [2, x2, r2, true]] as const) {
    const cut = pulleyCut(cx, r, mirror);
    els.push(E("path", `c-ax${j}`, { d: cut.axis, class: "tx-axisline" }));
    els.push(E("path", `c-fx${j}`, { d: cut.fixed, class: "tx-free" }), E("path", `c-mv${j}`, { d: cut.moving, class: "tx-move" }));
    els.push(E("path", `c-bb${j}`, { d: cut.belt, class: power ? "tx-drive" : "tx-held" }));
  }
  els.push(text("c-l-eng", 4, 22, "from engine", "tx-lbl", "start"), text("c-l-wh", 596, 22, "to wheels", "tx-lbl", "end"));
}

/* Chart: engine rpm against road speed. */
export const CH = { x0: 84, x1: 520, y0: 368, y1: 272, vmax: 120, rmax: 7000 } as const;
const chX = (kmhV: number) => CH.x0 + (kmhV / CH.vmax) * (CH.x1 - CH.x0);
const chY = (rpm: number) => CH.y0 - (rpm / CH.rmax) * (CH.y0 - CH.y1);
/** Engine rpm per km/h through an overall ratio. */
const slope = (overall: number) => rpmAt(1 / 3.6, overall);
function rayEnd(overall: number): Pt {
  const k = slope(overall);
  return k * CH.vmax > CH.rmax ? { x: chX(CH.rmax / k), y: chY(CH.rmax) } : { x: chX(CH.vmax), y: chY(k * CH.vmax) };
}
/** Most push the tires get (full throttle, 1st gear), for scaling the push bar. */
const MAX_FORCE = 9000;

function traceOf(samples: Sample[]): Drive["trace"] {
  const at: number[] = [], len: number[] = [];
  let d = "", L = 0, px = 0, py = 0;
  for (let i = 0; i < samples.length; i += 3) {
    const s = samples[i], x = chX(kmh(s.v)), y = chY(s.rpm);
    if (i) L += Math.hypot(x - px, y - py);
    d += `${i ? "L" : "M"}${n(x)} ${n(y)}`;
    at.push(s.t);
    len.push(L);
    px = x;
    py = y;
  }
  return { d, at, len };
}
function traceLength(d: Drive, t: number) {
  const { at, len } = d.trace;
  const j = indexAt((i) => at[i], at.length, t);
  if (j >= at.length - 1) return len[len.length - 1] + 0.01;
  return lerp(len[j], len[j + 1], (t - at[j]) / (at[j + 1] - at[j])) + 0.01;
}

function chartEls(d: Drive, s: Sample, els: El[]) {
  const p = d.mode[0];
  els.push(E("path", `${p}-x-axis`, { d: `M${CH.x0} ${CH.y1 - 4}V${CH.y0}H${CH.x1 + 6}`, class: "tx-axis" }));
  for (const r of [2000, 4000, 6000]) {
    els.push(E("path", `${p}-x-g${r}`, { d: `M${CH.x0} ${chY(r)}H${CH.x1}`, class: "tx-grid" }));
    els.push(text(`${p}-x-y${r}`, CH.x0 - 8, chY(r) + 8, fmt(r).replace(",", ""), "tx-tick", "end"));
  }
  for (const k of [0, 50]) els.push(text(`${p}-x-x${k}`, chX(k), CH.y0 + 25, String(k), "tx-tick"));
  els.push(text(`${p}-x-x100`, chX(100) - 18, CH.y0 + 25, "100 km/h", "tx-tick", "start"));
  els.push(text(`${p}-x-rpm`, CH.x0 - 8, CH.y1 - 2, "rpm", "tx-tick", "end"));
  if (d.mode === "cvt") {
    const a = rayEnd(CVT.low * CVT.finalDrive), b = rayEnd(CVT.high * CVT.finalDrive);
    els.push(E("path", `${p}-x-band`, { d: `M${CH.x0} ${CH.y0}L${n(a.x)} ${n(a.y)}H${CH.x1}V${n(b.y)}Z`, class: "tx-region" }));
  } else {
    const ratios = d.mode === "manual" ? MANUAL.ratios : AUTOMATIC.ratios, fd = d.mode === "manual" ? MANUAL.finalDrive : AUTOMATIC.finalDrive;
    ratios.forEach((r, j) => {
      const e = rayEnd(r * fd);
      els.push(E("path", `${p}-x-r${j}`, { d: `M${CH.x0} ${CH.y0}L${n(e.x)} ${n(e.y)}`, class: "tx-ray" }));
    });
  }
  els.push(E("path", `${p}-x-trace`, { d: d.trace.d, class: "tx-trace", "stroke-dasharray": `${n(traceLength(d, s.t))} 9999` }));
  els.push(E("circle", `${p}-x-dot`, { cx: chX(kmh(s.v)), cy: chY(s.rpm), r: 7, class: "tx-dot" }));
  const h = clamp(s.force / MAX_FORCE) * (CH.y0 - CH.y1);
  els.push(rect(`${p}-x-barbg`, 548, CH.y1, 24, CH.y0 - CH.y1, "tx-barbg"), rect(`${p}-x-bar`, 548, CH.y0 - h, 24, h, "tx-bar"));
  els.push(text(`${p}-x-barl`, 560, CH.y0 + 25, "push", "tx-tick"));
}

/** Everything to draw for one moment of a drive, in drawing order. */
export function frame(d: Drive, s: Sample): El[] {
  const els: El[] = [];
  if (d.mode === "manual") manualEls(s, els);
  else if (d.mode === "automatic") automaticEls(s, els);
  else cvtEls(s, els);
  chartEls(d, s, els);
  return els;
}

/* ------------------------------------------------------------------------------------------ */
/* Colours                                                                                     */
/* ------------------------------------------------------------------------------------------ */

const RULES: [string, string][] = [
  ["text", "font-family: var(--font-body, sans-serif)"],
  [".tx-engine", "fill: var(--ix-burn); stroke: var(--ix-line); stroke-width: 1.5"],
  [".tx-drive", "fill: var(--ix-energy); stroke: var(--ix-line); stroke-width: 1.5"],
  [".tx-free", "fill: var(--ix-metal); stroke: var(--ix-line); stroke-width: 1.5"],
  [".tx-held", "fill: var(--ix-metal-3); stroke: var(--ix-line); stroke-width: 1.5"],
  [".tx-move", "fill: var(--ix-intake); stroke: var(--ix-line); stroke-width: 1.5"],
  [".tx-teeth", "fill: none; stroke: var(--ix-line); stroke-width: 1.2; opacity: 0.45"],
  [".tx-cover", "fill: none; stroke: var(--ix-burn); stroke-width: 3"],
  [".tx-house", "fill: var(--ix-intake); fill-opacity: 0.12; stroke: var(--ix-burn); stroke-width: 5"],
  [".tx-flow", "fill: none; stroke: var(--ix-intake); stroke-width: 3.5; stroke-dasharray: 7 7; stroke-linecap: round"],
  [".tx-band-on", "fill: none; stroke: var(--ix-metal-3); stroke-width: 7"],
  [".tx-band-off", "fill: none; stroke: var(--ix-metal-2); stroke-width: 2; stroke-dasharray: 4 6"],
  [".tx-carrier", "fill: var(--ix-energy); fill-opacity: 0.55; stroke: var(--ix-line); stroke-width: 1.5"],
  [".tx-pin", "fill: var(--ix-energy); stroke: var(--ix-line); stroke-width: 1.5"],
  [".tx-sheave", "fill: var(--ix-metal); stroke: var(--ix-line); stroke-width: 1.5"],
  [".tx-face", "fill: var(--ix-metal-2); stroke: none"],
  [".tx-spoke", "fill: none; stroke: var(--ix-metal-3); stroke-width: 5; stroke-linecap: round"],
  [".tx-belt", "fill: none; stroke: var(--ix-metal-3); stroke-width: 10; stroke-linejoin: round"],
  [".tx-belt.on", "stroke: var(--ix-energy)"],
  [".tx-seg", "fill: none; stroke: var(--ix-line); stroke-width: 10; stroke-dasharray: 1.5 4.5; opacity: 0.4"],
  [".tx-axisline", "fill: none; stroke: var(--ix-line); stroke-width: 1; stroke-dasharray: 8 3 2 3"],
  [".tx-lbl", "font-size: 22px; font-weight: 600; fill: var(--ix-text)"],
  [".tx-lbl.halo", "paint-order: stroke; stroke: var(--ix-bg); stroke-width: 5px; stroke-linejoin: round"],
  [".tx-num", "font-size: 22px; font-weight: 700; fill: var(--ix-metal-3)"],
  [".tx-num.on", "fill: var(--ix-energy)"],
  [".tx-big", "font-size: 30px; font-weight: 700; fill: var(--ix-text)"],
  [".tx-tick", "font-size: 22px; fill: var(--ix-text)"],
  [".tx-axis", "fill: none; stroke: var(--ix-line); stroke-width: 1.5"],
  [".tx-grid", "fill: none; stroke: var(--ix-metal-2); stroke-width: 1; stroke-dasharray: 2 5"],
  [".tx-ray", "fill: none; stroke: var(--ix-metal-2); stroke-width: 1.5; stroke-dasharray: 6 5"],
  [".tx-region", "fill: var(--ix-intake); fill-opacity: 0.16; stroke: none"],
  [".tx-trace", "fill: none; stroke: var(--ix-highlight); stroke-width: 4; stroke-linejoin: round; stroke-linecap: round"],
  [".tx-dot", "fill: var(--ix-highlight); stroke: var(--ix-bg); stroke-width: 1.5"],
  [".tx-bar", "fill: var(--ix-energy)"],
  [".tx-barbg", "fill: none; stroke: var(--ix-line); stroke-width: 1.5"],
];
/** The scene's CSS for the page: every rule scoped to the component's root. */
export const CSS = RULES.map(([sel, body]) => `[data-ix="transmissions"] svg ${sel} { ${body} }`).join("\n");

/** Light-mode values of the --ix-* tokens (global.css), for previews: librsvg has no var(). */
const LIGHT: Record<string, string> = {
  "--ix-line": "#1b1b1b", "--ix-metal": "#c9c4b8", "--ix-metal-2": "#a39d90", "--ix-metal-3": "#6f6a60",
  "--ix-bg": "#ece6d6", "--ix-intake": "#3b82c4", "--ix-compress": "#e0a800", "--ix-burn": "#e8590c",
  "--ix-exhaust": "#8a8580", "--ix-energy": "#2b8a3e", "--ix-highlight": "#d9480f", "--ix-text": "#1b1b1b",
};

/** A whole SVG document for one moment, with concrete colours, for rendering to PNG with sharp. */
export function previewSvg(mode: Mode, throttle: Throttle, t: number, width = 1200): string {
  const d = drive(mode, throttle);
  const css = RULES.map(([sel, body]) => `${sel} { ${body.replace(/var\((--[\w-]+)(?:,\s*([^)]+))?\)/g, (_, v, fb) => LIGHT[v] ?? fb ?? "black")} }`).join("\n");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="${width}" height="${(width * 2) / 3}">` +
    `<style>${css}</style><rect width="600" height="400" fill="${LIGHT["--ix-bg"]}"/>${serialize(frame(d, stateAt(d, t)))}</svg>`
  );
}
