/**
 * Scene for <RegenBraking />: how regenerative braking slows a car and charges its battery.
 *
 * A compact electric car cruises at 80 km/h, then slows to a stop. Each instant the brake
 * controller works out the retarding force the driver asked for (mass × deceleration), takes
 * off what air drag and tyre rolling resistance already provide, and gives the rest to the
 * motor/generator up to the most it can take right now. The friction brakes make up the
 * difference ("brake blending"). The regen limit is the smallest of:
 *
 * - the motor's force limit, 0.3 g (Bosch says its blending hardware allows virtually full regen
 *   up to 0.3 g),
 * - the motor/generator's power limit (power = force × speed, so force ≤ P / v),
 * - the battery's charge acceptance, which is low when the battery is nearly full or cold.
 *   Only η of the power taken at the wheels reaches the battery, so force ≤ P_batt / (η·v).
 *
 * At low speed regen is ramped out and friction takes over (a motor makes torque there only with
 * poor efficiency). Bookkeeping: kinetic energy lost = battery + conversion losses + friction heat +
 * air & tyres, to rounding. The tests check that, and that no limit is ever exceeded.
 *
 * Pure functions, no DOM: runs in node for tests and for previewSvg().
 */
import { clamp, n } from "./svg.ts";

/* ------------------------------------------------------------------ physics */

export const G = 9.81;
export const KMH = 1 / 3.6;
export const MPH = 0.44704;

/**
 * Wheel-to-battery efficiency (one way). Boretti (SAE 2013-01-2872) measured a round-trip
 * regenerative braking efficiency of about 70% for a Nissan Leaf on the city cycle
 * (wheels → battery → wheels). Assuming the losses split evenly between the two trips,
 * each way is √0.70 ≈ 84%.
 */
export const ROUND_TRIP = 0.7;
export const ETA = Math.sqrt(ROUND_TRIP);

/** An illustrative compact electric car, front motor. Not any one model. */
export const CAR = {
  /** Kerb weight plus driver, kg. */
  mass: 1800,
  /** Speed when the driver starts to slow down: 80 km/h (50 mph). */
  v0: 80 * KMH,
  /** Rolling-resistance coefficient. */
  crr: 0.009,
  /** Drag area Cd·A, m², and air density, kg/m³. */
  cdA: 0.6,
  rho: 1.2,
  /** Usable battery capacity, kWh. */
  batteryKWh: 60,
  /** Most power the motor/generator and inverter can take, measured at the wheels, W. */
  regenPowerMax: 75_000,
  /** Most braking force the motor can make: 0.3 g. */
  regenForceMax: 0.3 * 1800 * G,
} as const;

export const BATTERY_J = CAR.batteryKWh * 3.6e6;

export type Battery = "normal" | "full" | "cold";
/** Battery states: starting charge and how much power it can accept (W, at the battery). */
export const BATTERY: Record<Battery, { label: string; soc0: number; accept: number }> = {
  normal: { label: "Normal", soc0: 0.6, accept: 100_000 },
  full: { label: "Nearly full", soc0: 0.97, accept: 5_000 },
  cold: { label: "Cold", soc0: 0.6, accept: 20_000 },
};

export type Input = "light" | "medium" | "hard" | "one-pedal";
/** What the driver does, as a steady deceleration in g. One-pedal: Nissan's e-Pedal max, 0.2 g. */
export const INPUT: Record<Input, { label: string; g: number }> = {
  light: { label: "Light braking", g: 0.15 },
  medium: { label: "Medium braking", g: 0.3 },
  hard: { label: "Hard braking", g: 0.7 },
  "one-pedal": { label: "One-pedal driving", g: 0.2 },
};

export interface Options {
  input: Input;
  battery: Battery;
}
export const DEFAULTS: Options = { input: "medium", battery: "normal" };

/** Air drag plus rolling resistance, N. Zero once stopped. */
export const roadLoad = (v: number) => (v > 0 ? CAR.crr * CAR.mass * G + 0.5 * CAR.rho * CAR.cdA * v * v : 0);

/**
 * Regen blend-out at low speed. It ends at 5 mph and starts earlier the harder the stop, so
 * the hand-over to the friction brakes always takes about the same time. Values from the
 * example in Ford's patent US 9,211,871: from 15 mph at 0.4 g, from 25 mph at 0.8 g.
 */
export const FADE_END = 5 * MPH;
export const FADE_TIME = (10 * MPH) / (0.4 * G);
export const fadeStart = (decel: number) => FADE_END + decel * FADE_TIME;
/** 1 above the blend-out, 0 below 5 mph, a straight ramp between. */
export const fade = (v: number, decel: number) => clamp((v - FADE_END) / (fadeStart(decel) - FADE_END));

export type Limit = "motor" | "battery" | "speed";

/** Most regen force at the wheels right now, N, and which limit sets it (ignoring blend-out). */
export function regenLimit(v: number, accept: number): { force: number; by: "motor" | "battery" } {
  if (v <= 0) return { force: 0, by: "motor" };
  const motor = Math.min(CAR.regenForceMax, CAR.regenPowerMax / v);
  const battery = accept / (ETA * v);
  return battery < motor ? { force: battery, by: "battery" } : { force: motor, by: "motor" };
}

/** How the retarding force is shared at speed v (m/s) for a deceleration (m/s²). Forces in N. */
export function split(v: number, decel: number, accept: number) {
  const demand = CAR.mass * decel;
  const road = roadLoad(v);
  const brake = Math.max(0, demand - road);
  const lim = regenLimit(v, accept);
  const f = fade(v, decel);
  const cap = lim.force * f;
  const regen = Math.min(brake, cap);
  const friction = brake - regen;
  const limitedBy: Limit | null = friction > 1e-6 ? (f < 1 ? "speed" : lim.by) : null;
  return { demand, road, brake, regen, friction, cap, fade: f, limitedBy };
}

/* ------------------------------------------------------------------ simulation */

/** Seconds of cruising before the stop, and of standing still after it, before the loop restarts. */
export const T_CRUISE = 1.5;
export const T_HOLD = 3.5;
/** Integration step, s. */
const DT = 0.002;

export interface Sim {
  opts: Options;
  /** Deceleration, m/s². */
  decel: number;
  accept: number;
  soc0: number;
  /** Kinetic energy at the start of the stop, J. */
  ke0: number;
  /** Time from first braking to standstill, s, and the whole loop, s. */
  tStop: number;
  period: number;
  /** Samples through the stop: time since braking began, speed, distance, cumulative energies (J). */
  t: number[];
  v: number[];
  s: number[];
  eBatt: number[];
  eLoss: number[];
  eFric: number[];
  eRoad: number[];
  /** Power the motor draws from the battery while cruising, W, and at the wheels. */
  pCruiseWheel: number;
  pCruiseBatt: number;
}

const cache = new Map<string, Sim>();

/** Runs the stop for these options (cached). */
export function simulate(opts: Options = DEFAULTS): Sim {
  const key = `${opts.input}/${opts.battery}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const decel = INPUT[opts.input].g * G;
  const { accept, soc0 } = BATTERY[opts.battery];
  const sim: Sim = {
    opts, decel, accept, soc0,
    ke0: 0.5 * CAR.mass * CAR.v0 ** 2,
    tStop: 0, period: 0,
    t: [0], v: [CAR.v0], s: [0], eBatt: [0], eLoss: [0], eFric: [0], eRoad: [0],
    pCruiseWheel: roadLoad(CAR.v0) * CAR.v0,
    pCruiseBatt: (roadLoad(CAR.v0) * CAR.v0) / ETA,
  };
  let t = 0, v = CAR.v0, s = 0, eb = 0, el = 0, ef = 0, er = 0;
  for (let i = 0; i < 1e6 && v > 0; i++) {
    // Forces held over the step, evaluated at its middle speed.
    const vMid0 = Math.max(0, v - 0.5 * decel * DT);
    const f = split(vMid0, decel, accept);
    const a = (f.road + f.regen + f.friction) / CAR.mass;
    let dt = DT;
    if (v - a * dt <= 0) dt = v / a;
    const v1 = Math.max(0, v - a * dt);
    const ds = 0.5 * (v + v1) * dt; // exact for a steady deceleration over the step
    t += dt;
    s += ds;
    eb += ETA * f.regen * ds;
    el += (1 - ETA) * f.regen * ds;
    ef += f.friction * ds;
    er += f.road * ds;
    v = v1;
    sim.t.push(t); sim.v.push(v); sim.s.push(s);
    sim.eBatt.push(eb); sim.eLoss.push(el); sim.eFric.push(ef); sim.eRoad.push(er);
  }
  sim.tStop = t;
  sim.period = T_CRUISE + t + T_HOLD;
  cache.set(key, sim);
  return sim;
}

export type Phase = "drive" | "regen" | "blend" | "fade" | "stopped";

export interface State {
  /** Time within the loop, s. */
  t: number;
  phase: Phase;
  /** Which limit holds regen back, when friction is helping. */
  limitedBy: Limit | null;
  /** Speed m/s, distance m since the loop began. */
  v: number;
  s: number;
  /** Instantaneous powers, W. Drive: battery → wheels while cruising. */
  pDriveWheel: number;
  pDriveBatt: number;
  /** Braking: taken at the wheels by the motor/generator, into the battery, lost converting, friction, air & tyres. */
  pRegen: number;
  pBatt: number;
  pLoss: number;
  pFric: number;
  pRoad: number;
  /** Most regen possible right now, measured at the wheels, W. */
  pCap: number;
  /** Energy since braking began, J. */
  eBatt: number;
  eLoss: number;
  eFric: number;
  eRoad: number;
  /** Battery energy used while cruising this loop, J. */
  eDrive: number;
  /** Battery state of charge, 0–1. */
  soc: number;
}

/** Index of the last sample at or before time tb (binary search). */
function at(sim: Sim, tb: number) {
  let lo = 0, hi = sim.t.length - 1;
  if (tb >= sim.t[hi]) return hi;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (sim.t[mid] <= tb) lo = mid;
    else hi = mid;
  }
  return lo;
}

/** The whole state at time t (seconds; loops). */
export function sample(sim: Sim, tAbs: number): State {
  const t = ((tAbs % sim.period) + sim.period) % sim.period;
  const zero = { pDriveWheel: 0, pDriveBatt: 0, pRegen: 0, pBatt: 0, pLoss: 0, pFric: 0, pRoad: 0, pCap: 0, eBatt: 0, eLoss: 0, eFric: 0, eRoad: 0 };
  const eDriveAll = sim.pCruiseBatt * T_CRUISE;
  if (t < T_CRUISE) {
    const eDrive = sim.pCruiseBatt * t;
    return {
      ...zero, t, phase: "drive", limitedBy: null, v: CAR.v0, s: CAR.v0 * t,
      pDriveWheel: sim.pCruiseWheel, pDriveBatt: sim.pCruiseBatt, eDrive,
      soc: sim.soc0 - eDrive / BATTERY_J,
    };
  }
  const tb = t - T_CRUISE;
  const last = sim.t.length - 1;
  const sCruise = CAR.v0 * T_CRUISE;
  if (tb >= sim.tStop) {
    return {
      ...zero, t, phase: "stopped", limitedBy: null, v: 0, s: sCruise + sim.s[last],
      eBatt: sim.eBatt[last], eLoss: sim.eLoss[last], eFric: sim.eFric[last], eRoad: sim.eRoad[last],
      eDrive: eDriveAll, soc: sim.soc0 + (sim.eBatt[last] - eDriveAll) / BATTERY_J,
    };
  }
  const i = at(sim, tb), j = Math.min(i + 1, last);
  const u = j > i ? (tb - sim.t[i]) / (sim.t[j] - sim.t[i]) : 0;
  const lerp = (a: number[]) => a[i] + (a[j] - a[i]) * u;
  const v = lerp(sim.v);
  const f = split(v, sim.decel, sim.accept);
  const eBatt = lerp(sim.eBatt);
  const phase: Phase = f.fade < 1 ? "fade" : f.friction > 1e-6 ? "blend" : "regen";
  return {
    t, phase, limitedBy: f.limitedBy, v, s: sCruise + lerp(sim.s),
    pDriveWheel: 0, pDriveBatt: 0,
    pRegen: f.regen * v, pBatt: ETA * f.regen * v, pLoss: (1 - ETA) * f.regen * v,
    pFric: f.friction * v, pRoad: f.road * v, pCap: f.cap * v,
    eBatt, eLoss: lerp(sim.eLoss), eFric: lerp(sim.eFric), eRoad: lerp(sim.eRoad),
    eDrive: eDriveAll, soc: sim.soc0 + (eBatt - eDriveAll) / BATTERY_J,
  };
}

/** Totals for a whole stop, J, and the share that reached the battery. */
export function totals(sim: Sim) {
  const k = sim.t.length - 1;
  const r = { battery: sim.eBatt[k], losses: sim.eLoss[k], friction: sim.eFric[k], road: sim.eRoad[k] };
  return { ...r, sum: r.battery + r.losses + r.friction + r.road, ke0: sim.ke0, recovered: r.battery / sim.ke0 };
}

/* ------------------------------------------------------------------ words */

const wh = (j: number) => Math.round(j / 3600);
const kw = (w: number) => Math.round(w / 1000);
export const fmtSpeed = (v: number) => `${Math.round(v / KMH)} km/h`;
export const fmtMph = (v: number) => `${Math.round(v / MPH)} mph`;

/** Key that changes exactly when the announcement should. */
export const phaseKey = (st: State) => `${st.phase}:${st.phase === "blend" ? st.limitedBy : ""}`;

/** One sentence for the aria-live region, describing the phase now showing. */
export function phaseText(sim: Sim, st: State): string {
  const onePedal = sim.opts.input === "one-pedal";
  switch (st.phase) {
    case "drive":
      return `Cruising at ${fmtSpeed(CAR.v0)} (${fmtMph(CAR.v0)}). The battery powers the motor, which drives the front wheels.`;
    case "regen":
      return onePedal
        ? "Foot off the accelerator: the motor runs as a generator and slows the car by itself, charging the battery. The friction brakes are idle."
        : `${INPUT[sim.opts.input].label}: the motor runs as a generator and does all of the braking, charging the battery. The friction brakes are idle.`;
    case "blend":
      return st.limitedBy === "battery"
        ? `The ${BATTERY[sim.opts.battery].label.toLowerCase()} battery can only take about ${kw(sim.accept)} kW, so regen is held back and the friction brakes do the rest.`
        : `${onePedal ? "One-pedal deceleration" : INPUT[sim.opts.input].label} asks for more than the motor/generator can absorb: regen is at its limit and the friction brakes add the rest.`;
    case "fade":
      return `Below about ${Math.round(fadeStart(sim.decel) / MPH)} mph regen fades out, and the friction brakes take over to finish the stop.`;
    case "stopped": {
      const tt = totals(sim);
      return `Stopped. ${wh(tt.battery)} of the car's ${wh(tt.ke0)} Wh of motion energy reached the battery (${Math.round(tt.recovered * 100)}%). Conversion losses ${wh(tt.losses)} Wh, friction brake heat ${wh(tt.friction)} Wh, air and tyres ${wh(tt.road)} Wh. The friction brakes hold the car still.`;
    }
  }
}

/* ------------------------------------------------------------------ drawing */

export const VIEW = { w: 600, h: 400 };
const GROUND = 248;
const WHEEL_R = 38;
const REAR = { x: 145, y: GROUND - WHEEL_R };
const FRONT = { x: 455, y: GROUND - WHEEL_R };
const MOTOR = { x: 388, y: 194, r: 17 };
const INVERTER = { x: 250, y: 140, w: 54, h: 28 };
const BATT = { x: 196, y: 200, w: 172, h: 25 };
/** Where the power-flow lines go: wheel hub → motor, and motor → inverter → battery. */
const FLOW_A = [FRONT, MOTOR];
const FLOW_B = [MOTOR, { x: INVERTER.x + INVERTER.w / 2, y: INVERTER.y + INVERTER.h / 2 }, { x: INVERTER.x + INVERTER.w / 2, y: BATT.y }];
/** Bars. */
const BAR = { x: 16, w: 568, h: 26, y1: 292, y2: 362 };
/** Braking-power bar spans 0–300 kW. */
export const P_SCALE = 300_000;
/** Visual scale for the road and wheels: SVG units per metre travelled (slowed down to be seen). */
const VIS = 8;
/** Flow-line dash travel per joule, so dashes run faster the more power flows. */
const DASH_PER_J = 60 / 75_000;

type Attrs = Record<string, string | number>;
export interface Frame {
  attrs: Record<string, Attrs>;
  text: Record<string, string>;
}

const width = (p: number, pMax = CAR.regenPowerMax) => (p > 1 ? n(2 + 12 * Math.min(1, p / pMax)) : 0);
const pts = (a: { x: number; y: number }[]) => a.map((p) => `${n(p.x)},${n(p.y)}`).join(" ");
const line = (a: { x: number; y: number }[]) => "M" + a.map((p) => `${n(p.x)} ${n(p.y)}`).join("L");

/** Arrowhead with its tip at `to`, pointing along from → to, sized for a line of width w. */
function head(from: { x: number; y: number }, to: { x: number; y: number }, w: number) {
  const dx = to.x - from.x, dy = to.y - from.y, d = Math.hypot(dx, dy) || 1;
  const ux = dx / d, uy = dy / d, L = 8 + w, H = 4 + w * 0.9;
  return pts([to, { x: to.x - ux * L - uy * H, y: to.y - uy * L + ux * H }, { x: to.x - ux * L + uy * H, y: to.y - uy * L - ux * H }]);
}
/** A point `d` back from `p` towards `q`. */
const towards = (p: { x: number; y: number }, q: { x: number; y: number }, d: number) => {
  const dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1;
  return { x: p.x + (dx / L) * d, y: p.y + (dy / L) * d };
};

/** Everything that changes with time, as attribute values and text. */
export function frame(sim: Sim, st: State): Frame {
  const a: Record<string, Attrs> = {};
  const text: Record<string, string> = {};
  const vis = st.s * VIS;
  const turn = n(((vis / WHEEL_R) * 180) / Math.PI % 360);
  a.wheelR = { transform: `rotate(${turn} ${REAR.x} ${REAR.y})` };
  a.wheelF = { transform: `rotate(${turn} ${FRONT.x} ${FRONT.y})` };
  a.lane = { "stroke-dashoffset": n(vis % 50) };
  const glow = st.pFric > 1 ? n(0.15 + 0.85 * Math.sqrt(Math.min(1, st.pFric / 200_000))) : 0;
  a.glowR = { opacity: glow };
  a.glowF = { opacity: glow };

  // Power flow. Braking: wheel → motor → inverter → battery. Cruising: the other way.
  const drive = st.phase === "drive";
  const pA = drive ? st.pDriveWheel : st.pRegen;
  const pB = drive ? st.pDriveBatt : st.pBatt;
  const wA = width(pA), wB = width(pB);
  const eA = drive ? st.eDrive * ETA : st.eBatt / ETA;
  const eB = drive ? st.eDrive : st.eBatt;
  const cls = drive ? "drive" : "regen";
  a.flowA = { class: `rb-flow ${cls}`, "stroke-width": wA, "stroke-dashoffset": n((drive ? 1 : -1) * ((eA * DASH_PER_J) % 36)) };
  a.flowB = { class: `rb-flow ${cls}`, "stroke-width": wB, "stroke-dashoffset": n((drive ? 1 : -1) * ((eB * DASH_PER_J) % 36)) };
  if (drive) {
    // Heads at the motor (from the inverter) and at the wheel rim (from the motor).
    a.headB = { class: `rb-head ${cls}`, points: head(FLOW_B[1], towards(MOTOR, FLOW_B[1], MOTOR.r + 1), wB), opacity: wB ? 1 : 0 };
    a.headA = { class: `rb-head ${cls}`, points: head(MOTOR, towards(FRONT, MOTOR, 26), wA), opacity: wA ? 1 : 0 };
  } else {
    a.headB = { class: `rb-head ${cls}`, points: head(FLOW_B[1], { x: FLOW_B[2].x, y: BATT.y - 1 }, wB), opacity: wB ? 1 : 0 };
    a.headA = { class: `rb-head ${cls}`, points: head(FRONT, towards(MOTOR, FRONT, MOTOR.r + 1), wA), opacity: wA ? 1 : 0 };
  }
  text.motor = st.phase === "drive" || st.phase === "stopped" || st.pRegen < 1 ? "Motor" : "Generator";

  // Battery charge.
  a.battFill = { width: n(BATT.w * clamp(st.soc)) };
  text.soc = `Battery ${(st.soc * 100).toFixed(2)}%`;
  text.speed = fmtSpeed(st.v);
  text.mph = fmtMph(st.v);

  // Braking power bar: regen | friction, with the regen limit marked.
  const px = (p: number) => n((BAR.w * Math.min(p, P_SCALE)) / P_SCALE);
  const wr = px(st.pRegen), wf = px(st.pFric);
  a.pRegen = { width: wr };
  a.pFric = { x: n(BAR.x + wr), width: wf };
  const showCap = !drive && st.phase !== "stopped" && st.pCap < P_SCALE;
  a.pCap = { x1: n(BAR.x + px(st.pCap)), x2: n(BAR.x + px(st.pCap)), opacity: showCap ? 1 : 0 };
  if (drive) {
    text.pLabelA = `Driving: ${kw(st.pDriveBatt)} kW from battery`;
    text.pLabelB = "";
  } else {
    text.pLabelA = `Regen ${kw(st.pRegen)} kW`;
    text.pLabelB = `Friction ${kw(st.pFric)} kW`;
  }
  a.pSwA = { class: drive ? "rb-sw drive" : "rb-sw regen" };
  a.pSwB = { opacity: drive ? 0 : 1 };

  // Energy bar: where the motion energy has gone so far.
  const ex = (e: number) => (BAR.w * e) / sim.ke0;
  let x = BAR.x;
  for (const [k, e] of [["eBatt", st.eBatt], ["eLoss", st.eLoss], ["eFric", st.eFric], ["eRoad", st.eRoad]] as const) {
    const w = ex(e);
    a[k] = { x: n(x), width: n(w) };
    x += w;
  }
  text.eLabel = drive
    ? `Motion energy at ${fmtSpeed(CAR.v0)}: ${wh(sim.ke0)} Wh`
    : `To battery ${wh(st.eBatt)} of ${wh(sim.ke0)} Wh (${Math.round((100 * st.eBatt) / sim.ke0)}%)`;
  return { attrs: a, text };
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** The SVG's inner markup for a frame. Elements that change carry data-k="…". */
export function svgBody(f: Frame): string {
  const d = (k: string) => Object.entries(f.attrs[k] ?? {}).map(([name, v]) => ` ${name}="${esc(String(v))}"`).join("") + ` data-k="${k}"`;
  const t = (k: string) => `${esc(f.text[k] ?? "")}`;
  const arch = (c: { x: number }) => {
    const r = WHEEL_R + 8, dy = 226 - (GROUND - WHEEL_R), dx = Math.sqrt(r * r - dy * dy);
    return { right: n(c.x + dx), left: n(c.x - dx), r };
  };
  const fa = arch(FRONT), ra = arch(REAR);
  const body =
    `M58 226L50 200L54 160Q58 140 88 132L176 84Q250 70 336 78L412 126L526 136Q552 142 556 172L554 218Q552 226 540 226` +
    `L${fa.right} 226A${fa.r} ${fa.r} 0 1 0 ${fa.left} 226L${ra.right} 226A${ra.r} ${ra.r} 0 1 0 ${ra.left} 226Z`;
  const glass = "M92 138L180 92Q250 80 330 86L392 128L100 132Z";
  const wheel = (c: { x: number; y: number }, k: string, glowKey: string) => {
    const spokes = [0, 1, 2, 3, 4].map((i) => {
      const ang = (i * 2 * Math.PI) / 5;
      return `M${n(c.x + 7 * Math.cos(ang))} ${n(c.y + 7 * Math.sin(ang))}L${n(c.x + 25 * Math.cos(ang))} ${n(c.y + 25 * Math.sin(ang))}`;
    }).join("");
    return (
      `<circle class="rb-tyre" cx="${c.x}" cy="${c.y}" r="${WHEEL_R}"/>` +
      `<circle class="rb-rim" cx="${c.x}" cy="${c.y}" r="27"/>` +
      `<circle class="rb-disc" cx="${c.x}" cy="${c.y}" r="21"/>` +
      `<circle class="rb-glow" cx="${c.x}" cy="${c.y}" r="21"${d(glowKey)}/>` +
      // Caliper: a block gripping the top-rear of the disc. It doesn't turn.
      `<path class="rb-caliper" d="M${c.x - 22} ${c.y - 6}A23 23 0 0 1 ${c.x - 6} ${c.y - 22}L${c.x - 3} ${c.y - 13}A14 14 0 0 0 ${c.x - 13} ${c.y - 3}Z"/>` +
      `<g${d(k)}><path class="rb-spoke" d="${spokes}"/><circle class="rb-hub" cx="${c.x}" cy="${c.y}" r="6"/></g>`
    );
  };
  // Static class unless the frame sets one (one source per attribute: no duplicates).
  const sw = (x: number, y: number, cls: string, k?: string) =>
    `<rect${k && "class" in (f.attrs[k] ?? {}) ? "" : ` class="${cls}"`} x="${x}" y="${y - 15}" width="16" height="16" rx="2"${k ? d(k) : ""}/>`;
  return [
    // Road.
    `<rect class="rb-road" x="0" y="${GROUND}" width="${VIEW.w}" height="14"/>`,
    `<path class="rb-lane" d="M0 ${GROUND + 7}H${VIEW.w}"${d("lane")}/>`,
    // Car body (x-ray: the parts inside are drawn over it).
    `<path class="rb-body" d="${body}"/>`,
    `<path class="rb-glass" d="${glass}"/>`,
    // Battery pack under the floor, with its charge as a fill.
    `<rect class="rb-batt-fill" x="${BATT.x}" y="${BATT.y}" height="${BATT.h}" rx="3"${d("battFill")}/>`,
    `<rect class="rb-batt" x="${BATT.x}" y="${BATT.y}" width="${BATT.w}" height="${BATT.h}" rx="3"/>`,
    `<text class="rb-t" x="${BATT.x + 10}" y="${BATT.y + 20}">Battery</text>`,
    // Drive shaft from the motor to the front wheel.
    `<path class="rb-shaft" d="${line(FLOW_A)}"/>`,
    // Power flow lines (under the parts they connect).
    `<path d="${line(FLOW_B)}"${d("flowB")}/>`,
    wheel(REAR, "wheelR", "glowR"),
    wheel(FRONT, "wheelF", "glowF"),
    `<path d="${line(FLOW_A)}"${d("flowA")}/>`,
    `<circle class="rb-motor" cx="${MOTOR.x}" cy="${MOTOR.y}" r="${MOTOR.r}"/>`,
    `<path class="rb-coil" d="M${MOTOR.x - 9} ${MOTOR.y}q3 -7 6 0t6 0t6 0"/>`,
    `<rect class="rb-inverter" x="${INVERTER.x}" y="${INVERTER.y}" width="${INVERTER.w}" height="${INVERTER.h}" rx="3"/>`,
    `<path class="rb-coil" d="M${INVERTER.x + 10} ${INVERTER.y + 14}q4.5 -8 9 0t9 0t9 0t9 0"/>`,
    `<polygon${d("headA")}/>`,
    `<polygon${d("headB")}/>`,
    // Labels.
    `<text class="rb-t" x="${INVERTER.x - 6}" y="${INVERTER.y + 20}" text-anchor="end">Inverter</text>`,
    `<text class="rb-t" x="${MOTOR.x - 10}" y="${MOTOR.y - 33}" text-anchor="middle"${d("motor")}>${t("motor")}</text>`,
    // Readouts.
    `<text class="rb-t rb-big" x="16" y="40"${d("speed")}>${t("speed")}</text>`,
    `<text class="rb-t" x="168" y="40"${d("mph")}>${t("mph")}</text>`,
    `<text class="rb-t" x="584" y="40" text-anchor="end"${d("soc")}>${t("soc")}</text>`,
    // Braking power now.
    sw(BAR.x, BAR.y1 - 10, "rb-sw regen", "pSwA"),
    `<text class="rb-t" x="${BAR.x + 24}" y="${BAR.y1 - 10}"${d("pLabelA")}>${t("pLabelA")}</text>`,
    sw(310, BAR.y1 - 10, "rb-sw friction", "pSwB"),
    `<text class="rb-t" x="334" y="${BAR.y1 - 10}"${d("pLabelB")}>${t("pLabelB")}</text>`,
    `<rect class="rb-track" x="${BAR.x}" y="${BAR.y1}" width="${BAR.w}" height="${BAR.h}"/>`,
    `<rect class="rb-seg regen" x="${BAR.x}" y="${BAR.y1}" height="${BAR.h}"${d("pRegen")}/>`,
    `<rect class="rb-seg friction" y="${BAR.y1}" height="${BAR.h}"${d("pFric")}/>`,
    `<line class="rb-cap" y1="${BAR.y1 - 5}" y2="${BAR.y1 + BAR.h + 5}"${d("pCap")}/>`,
    `<rect class="rb-frame" x="${BAR.x}" y="${BAR.y1}" width="${BAR.w}" height="${BAR.h}"/>`,
    // Energy so far.
    `<text class="rb-t" x="${BAR.x}" y="${BAR.y2 - 10}"${d("eLabel")}>${t("eLabel")}</text>`,
    `<rect class="rb-track" x="${BAR.x}" y="${BAR.y2}" width="${BAR.w}" height="${BAR.h}"/>`,
    `<rect class="rb-seg battery" y="${BAR.y2}" height="${BAR.h}"${d("eBatt")}/>`,
    `<rect class="rb-seg loss" y="${BAR.y2}" height="${BAR.h}"${d("eLoss")}/>`,
    `<rect class="rb-seg friction" y="${BAR.y2}" height="${BAR.h}"${d("eFric")}/>`,
    `<rect class="rb-seg road" y="${BAR.y2}" height="${BAR.h}"${d("eRoad")}/>`,
    `<rect class="rb-frame" x="${BAR.x}" y="${BAR.y2}" width="${BAR.w}" height="${BAR.h}"/>`,
  ].join("");
}

/** Colour tokens (the --ix-* names) for each class; `css` maps a token to a CSS colour. */
export function sceneCss(css: (token: string) => string, font = "var(--font-body)"): string {
  const s = ".rb-svg";
  return [
    `${s} .rb-road{fill:${css("metal-3")}}`,
    `${s} .rb-lane{stroke:${css("bg")};stroke-width:3;stroke-dasharray:26 24;fill:none}`,
    `${s} .rb-body{fill:${css("metal")};stroke:${css("line")};stroke-width:2.5;stroke-linejoin:round}`,
    `${s} .rb-glass{fill:${css("bg")};stroke:${css("line")};stroke-width:2;opacity:.7}`,
    `${s} .rb-batt{fill:none;stroke:${css("line")};stroke-width:2}`,
    `${s} .rb-batt-fill{fill:${css("energy")};opacity:.35}`,
    `${s} .rb-shaft{stroke:${css("metal-3")};stroke-width:7;stroke-linecap:round;fill:none}`,
    `${s} .rb-flow{fill:none;stroke-dasharray:24 12;stroke-linejoin:round}`,
    `${s} .rb-flow.regen{stroke:${css("energy")}}`,
    `${s} .rb-flow.drive{stroke:${css("intake")}}`,
    `${s} .rb-head.regen{fill:${css("energy")}}`,
    `${s} .rb-head.drive{fill:${css("intake")}}`,
    `${s} .rb-tyre{fill:${css("metal-3")};stroke:${css("line")};stroke-width:2}`,
    `${s} .rb-rim{fill:${css("metal")};stroke:${css("line")};stroke-width:1.5}`,
    `${s} .rb-disc{fill:${css("metal-2")}}`,
    `${s} .rb-glow{fill:${css("burn")}}`,
    `${s} .rb-caliper{fill:${css("metal-3")};stroke:${css("line")};stroke-width:1.5}`,
    `${s} .rb-spoke{stroke:${css("line")};stroke-width:3.5;stroke-linecap:round;fill:none}`,
    `${s} .rb-hub{fill:${css("metal-2")};stroke:${css("line")};stroke-width:1.5}`,
    `${s} .rb-motor,${s} .rb-inverter{fill:${css("metal-2")};stroke:${css("line")};stroke-width:2}`,
    `${s} .rb-coil{fill:none;stroke:${css("line")};stroke-width:2}`,
    `${s} .rb-t{font:600 22px ${font};fill:${css("text")}}`,
    `${s} .rb-big{font-size:32px;font-weight:700}`,
    `${s} .rb-track{fill:${css("bg")}}`,
    `${s} .rb-frame{fill:none;stroke:${css("line")};stroke-width:1.5}`,
    `${s} .rb-seg{stroke:${css("bg")};stroke-width:1}`,
    `${s} .regen.rb-seg,${s} .rb-seg.battery,${s} .rb-sw.regen{fill:${css("energy")}}`,
    `${s} .rb-seg.friction,${s} .rb-sw.friction{fill:${css("burn")}}`,
    `${s} .rb-seg.loss{fill:${css("compress")}}`,
    `${s} .rb-seg.road{fill:${css("exhaust")}}`,
    `${s} .rb-sw.drive{fill:${css("intake")}}`,
    `${s} .rb-cap{stroke:${css("line")};stroke-width:3;stroke-dasharray:6 4}`,
  ].join("\n");
}

/** Light-mode values of the --ix-* tokens (from global.css), for previews. */
export const LIGHT: Record<string, string> = {
  line: "#1b1b1b", metal: "#c9c4b8", "metal-2": "#a39d90", "metal-3": "#6f6a60", bg: "#ece6d6",
  intake: "#3b82c4", compress: "#e0a800", burn: "#e8590c", exhaust: "#8a8580", energy: "#2b8a3e",
  highlight: "#d9480f", text: "#1b1b1b",
};

/** A whole SVG document for time t, with concrete colours: render it with sharp to look at a frame. */
export function previewSvg(t: number, opts: Options = DEFAULTS, size?: { width: number }): string {
  const sim = simulate(opts);
  const f = frame(sim, sample(sim, t));
  const wh = size ? ` width="${size.width}" height="${Math.round((size.width * VIEW.h) / VIEW.w)}"` : "";
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" class="rb-svg" viewBox="0 0 ${VIEW.w} ${VIEW.h}"${wh}>` +
    `<style>${sceneCss((k) => LIGHT[k], "DejaVu Sans, Arial, sans-serif")}</style>` +
    `<rect width="${VIEW.w}" height="${VIEW.h}" fill="${LIGHT.bg}"/>` +
    svgBody(f) +
    `</svg>`
  );
}
