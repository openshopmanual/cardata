/**
 * Scene for <RotaryEngine />: how a Wankel rotary engine works.
 *
 * Everything here is worked out from the geometry, in millimetres, for a Mazda 13B-sized
 * engine (generating radius R = 105 mm, eccentricity e = 15 mm). Coordinates are SVG-style:
 * x to the right, y DOWN, so a growing angle turns clockwise on screen.
 *
 * - Housing: the epitrochoid  H(θ) = e·(cos 3θ, sin 3θ) + R·(cos θ, sin θ).
 * - Eccentric shaft angle φ. The rotor centre orbits the shaft centre at radius e (angle φ)
 *   and the rotor turns at φ/3 the same way, so apex k sits at θ = φ/3 + 120°·k on the housing.
 * - Rotor flanks: the inner envelope of the housing seen from the rotor, found numerically,
 *   less a running clearance. Chamber areas are polygon areas.
 * - Strokes, spark timing and port positions all come from the computed chamber areas,
 *   not from hard-coded angles.
 *
 * Pure functions, no DOM: runs in node for tests and for previewSvg().
 */
import { area, n, pathOf, type Pt } from "./svg.ts";

const TAU = 2 * Math.PI;
export const DEG = Math.PI / 180;

/* ------------------------------------------------------------------ mechanism */

/** Generating radius (rotor centre to apex), mm. Mazda 13B. */
export const R = 105;
/** Eccentricity (shaft centre to rotor centre), mm. Mazda 13B. */
export const E = 15;
/** Teeth: the rotor's internal ring gear and the fixed gear on the side housing (3 : 2). */
export const RING_TEETH = 36;
export const FIXED_TEETH = 24;
/** Pitch radii follow from the eccentricity: ring − fixed = e, ring : fixed = 3 : 2. */
export const RING_PITCH = 3 * E;
export const FIXED_PITCH = 2 * E;

/** A point on the housing's inner surface (the trochoid). */
export const housingPoint = (theta: number): Pt => ({
  x: E * Math.cos(3 * theta) + R * Math.cos(theta),
  y: E * Math.sin(3 * theta) + R * Math.sin(theta),
});
/** Rotor centre at shaft angle φ: it orbits the shaft centre (0, 0) at radius e. */
export const rotorCentre = (phi: number): Pt => ({ x: E * Math.cos(phi), y: E * Math.sin(phi) });
/** Rotor rotation at shaft angle φ: one third, same direction (forced by the 3 : 2 gears). */
export const rotorAngle = (phi: number) => phi / 3;
/** Housing parameter θ of apex k at shaft angle φ. */
export const apexTheta = (phi: number, k: number) => phi / 3 + (TAU * k) / 3;
/** Apex k (0, 1, 2) at shaft angle φ: rotor centre + R in the apex's direction. */
export const apex = (phi: number, k: number): Pt => {
  const c = rotorCentre(phi), a = apexTheta(phi, k);
  return { x: c.x + R * Math.cos(a), y: c.y + R * Math.sin(a) };
};
/** Rotor-frame point → world point at shaft angle φ. */
export const toWorld = (q: Pt, phi: number): Pt => {
  const c = rotorCentre(phi), a = rotorAngle(phi), cs = Math.cos(a), sn = Math.sin(a);
  return { x: c.x + q.x * cs - q.y * sn, y: c.y + q.x * sn + q.y * cs };
};
/** World point → rotor-frame point at shaft angle φ. */
export const toRotor = (p: Pt, phi: number): Pt => {
  const c = rotorCentre(phi), a = -rotorAngle(phi), cs = Math.cos(a), sn = Math.sin(a);
  const dx = p.x - c.x, dy = p.y - c.y;
  return { x: dx * cs - dy * sn, y: dx * sn + dy * cs };
};
/** Where the ring gear touches the fixed gear: opposite the rotor centre, 2e from the shaft. */
export const gearContact = (phi: number): Pt => ({ x: -FIXED_PITCH * Math.cos(phi), y: -FIXED_PITCH * Math.sin(phi) });

/* ------------------------------------------------------------------ rotor shape */

/** Housing polyline used for the envelope, chamber areas and drawing. */
export const HOUSING_STEPS = 1440;
const housingPts: Pt[] = Array.from({ length: HOUSING_STEPS }, (_, i) => housingPoint((TAU * i) / HOUSING_STEPS));

/** Directions sampled around the rotor centre (0.5° apart). */
export const ENV_STEPS = 720;

/**
 * The inner envelope: for each direction ψ from the rotor centre (rotor frame), the closest the
 * housing ever comes over all shaft angles. A rotor whose outline stays inside it can turn
 * without touching the housing. Found by casting rays from the rotor centre at every shaft
 * angle. One shaft turn is enough: a turn later the same picture is rotated by 120°, which the
 * three-fold fold at the end covers.
 */
export function innerEnvelope(dirSteps = ENV_STEPS, phiSteps = 360): Float64Array {
  const env = new Float64Array(dirSteps).fill(Infinity);
  const step = TAU / dirSteps;
  const local = housingPts.map(() => ({ x: 0, y: 0, a: 0 }));
  for (let j = 0; j < phiSteps; j++) {
    const phi = (TAU * j) / phiSteps;
    housingPts.forEach((p, i) => {
      const q = toRotor(p, phi);
      local[i].x = q.x;
      local[i].y = q.y;
      local[i].a = Math.atan2(q.y, q.x);
    });
    for (let i = 0; i < local.length; i++) {
      const p = local[i], q = local[(i + 1) % local.length];
      let a0 = p.a, a1 = q.a;
      if (a1 < a0) [a0, a1] = [a1, a0];
      if (a1 - a0 > Math.PI) [a0, a1] = [a1, a0 + TAU]; // segment crosses ±180°
      for (let b = Math.ceil(a0 / step); b * step <= a1; b++) {
        const ang = b * step, dx = Math.cos(ang), dy = Math.sin(ang);
        const ex = q.x - p.x, ey = q.y - p.y, den = dx * ey - dy * ex;
        if (Math.abs(den) < 1e-12) continue;
        const t = (p.x * ey - p.y * ex) / den; // distance along the ray
        const bin = ((b % dirSteps) + dirSteps) % dirSteps;
        if (t > 0 && t < env[bin]) env[bin] = t;
      }
    }
  }
  const third = dirSteps / 3, folded = new Float64Array(dirSteps);
  for (let i = 0; i < dirSteps; i++) folded[i] = Math.min(env[i], env[(i + third) % dirSteps], env[(i + 2 * third) % dirSteps]);
  return folded;
}

let envCache: Float64Array | undefined;
export const envelope = () => (envCache ??= innerEnvelope());

/** Envelope radius in rotor-frame direction ψ (linear between samples). */
export function envelopeAt(psi: number): number {
  const env = envelope(), f = (((psi / TAU) % 1) + 1) % 1 * env.length;
  const i = Math.floor(f), t = f - i;
  return env[i % env.length] * (1 - t) + env[(i + 1) % env.length] * t;
}

/** Running clearance between rotor flank and housing, mm. */
export const CLEARANCE = 1;
/** The rotor body stops this far short of the apex; the apex seal bridges the gap. */
export const TIP_GAP = 2.5;
/** Apex seal: width and how deep it sits in the rotor, mm. */
export const SEAL_W = 3;
export const SEAL_DEPTH = 9;
/** Combustion recess in each flank: centre (ψ from the face's trailing apex), half-width, depth. */
export const RECESS = { centre: 64 * DEG, half: 33 * DEG, depth: 7 };

/** Rotor side-face outline radius at ψ (the silhouette, no recess). */
export const flankRadius = (psi: number) => Math.min(envelopeAt(psi) - CLEARANCE, R - TIP_GAP);

/** Depth of the combustion recess at ψ (0 outside it). */
export function recessDepth(psi: number): number {
  const local = (((psi % (TAU / 3)) + TAU / 3) % (TAU / 3)) - RECESS.centre;
  if (Math.abs(local) >= RECESS.half) return 0;
  const c = Math.cos((local / RECESS.half) * (Math.PI / 2));
  return RECESS.depth * c * c;
}

export const ROTOR_STEPS = 360;
/** The rotor's outline (rotor frame), starting at apex 0 and running with ψ. With `recess`, a mid-plane section that dips into the pockets. */
export const rotorOutline = ({ recess = false } = {}): Pt[] =>
  Array.from({ length: ROTOR_STEPS }, (_, i) => {
    const psi = (TAU * i) / ROTOR_STEPS, r = flankRadius(psi) - (recess ? recessDepth(psi) : 0);
    return { x: r * Math.cos(psi), y: r * Math.sin(psi) };
  });

/** Flank of face k in the rotor frame, from apex k to apex k+1. `recess` follows the pocket. */
export function flank(k: number, { recess = false, steps = 120 } = {}): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const psi = (TAU / 3) * (k + i / steps), r = flankRadius(psi) - (recess ? recessDepth(psi) : 0);
    pts.push({ x: r * Math.cos(psi), y: r * Math.sin(psi) });
  }
  return pts;
}

/* ------------------------------------------------------------------ chambers */

/** Housing arc from θ0 to θ1 (θ1 > θ0), sampled at the housing resolution. */
function housingArc(theta0: number, theta1: number): Pt[] {
  const step = TAU / HOUSING_STEPS, pts = [housingPoint(theta0)];
  for (let i = Math.floor(theta0 / step) + 1; i * step < theta1; i++) pts.push(housingPoint(i * step));
  pts.push(housingPoint(theta1));
  return pts;
}

/**
 * Chamber k at shaft angle φ: the space between rotor face k (apex k to apex k+1) and the
 * housing. A polygon: along the housing from apex k to apex k+1, back along the flank.
 */
export function chamberPolygon(phi: number, k: number, { recess = false } = {}): Pt[] {
  const t0 = apexTheta(phi, k);
  const side = flank(k, { recess }).map((q) => toWorld(q, phi)).reverse();
  return [...housingArc(t0, t0 + TAU / 3), ...side];
}

/** Chamber "volume" as an area, mm² (times the rotor width for a volume). Recess included. */
export const chamberArea = (phi: number, k: number) => Math.abs(area(chamberPolygon(phi, k, { recess: true })));

/** Centroid of a polygon. */
export function centroid(pts: Pt[]): Pt {
  let a = 0, x = 0, y = 0;
  pts.forEach((p, i) => {
    const q = pts[(i + 1) % pts.length], c = p.x * q.y - q.x * p.y;
    a += c;
    x += (p.x + q.x) * c;
    y += (p.y + q.y) * c;
  });
  return { x: x / (3 * a), y: y / (3 * a) };
}

/* ------------------------------------------------------------------ the cycle */

export type Stroke = "intake" | "compression" | "power" | "exhaust";
export const STROKES: Stroke[] = ["intake", "compression", "power", "exhaust"];

export interface Cycle {
  /** Shaft angles (radians) at which chamber 0 reaches each extreme, within [0, 6π). */
  tdcOverlap: number; // smallest volume between exhaust and intake (port side)
  bdcIntake: number; // largest volume, end of intake
  tdcSpark: number; // smallest volume between compression and power (plug side)
  bdcPower: number; // largest volume, end of power
  vMin: number;
  vMax: number;
  /** Housing parameter θ of the two minor-axis points: where the plugs and the ports go. */
  plugTheta: number;
  portTheta: number;
  /** +1 if chambers travel towards growing θ. */
  travel: 1 | -1;
}

/** Golden-section search for a local extreme of f on [a, b]. */
function extreme(f: (x: number) => number, a: number, b: number, max: boolean): number {
  const g = (Math.sqrt(5) - 1) / 2, s = max ? -1 : 1;
  let c = b - g * (b - a), d = a + g * (b - a);
  for (let i = 0; i < 60; i++) {
    if (s * f(c) < s * f(d)) b = d;
    else a = c;
    c = b - g * (b - a);
    d = a + g * (b - a);
  }
  return (a + b) / 2;
}

/**
 * Work out the cycle from the chamber areas: sample chamber 0 over a full rotor turn (three
 * shaft turns), find the two smallest and two largest volumes, then decide which minimum is
 * the firing one by where it happens. The plugs go at the top minor axis (y < 0): a choice,
 * since the housing is symmetric; everything else follows from it.
 */
export function analyseCycle(samples = 360): Cycle {
  const step = (3 * TAU) / samples, v = Array.from({ length: samples }, (_, i) => chamberArea(i * step, 0));
  const mins: number[] = [], maxs: number[] = [];
  for (let i = 0; i < samples; i++) {
    const a = v[(i + samples - 1) % samples], b = v[i], c = v[(i + 1) % samples];
    if (b < a && b <= c) mins.push(extreme((p) => chamberArea(p, 0), (i - 1) * step, (i + 1) * step, false));
    if (b > a && b >= c) maxs.push(extreme((p) => chamberArea(p, 0), (i - 1) * step, (i + 1) * step, true));
  }
  if (mins.length !== 2 || maxs.length !== 2) throw new Error(`expected 2 minima and 2 maxima, got ${mins.length} and ${maxs.length}`);
  const norm = (p: number) => ((p % (3 * TAU)) + 3 * TAU) % (3 * TAU);
  const [m0, m1] = mins.map(norm);
  const top = (p: number) => centroid(chamberPolygon(p, 0, { recess: true })).y < 0;
  const tdcSpark = top(m0) ? m0 : m1, tdcOverlap = top(m0) ? m1 : m0;
  // The maximum after each minimum (going forward in shaft angle).
  const after = (p: number) => maxs.map(norm).map((q) => ({ q, d: norm(q - p) })).sort((a, b) => a.d - b.d)[0].q;
  // Face centre (rotor-frame direction 60°) in housing terms at each minimum.
  const faceTheta = (p: number) => {
    const c = centroid(chamberPolygon(p, 0, { recess: true }));
    return Math.atan2(c.y, c.x);
  };
  const before = faceTheta(tdcSpark - 0.05), later = faceTheta(tdcSpark + 0.05);
  return {
    tdcOverlap,
    bdcIntake: after(tdcOverlap),
    tdcSpark,
    bdcPower: after(tdcSpark),
    vMin: chamberArea(tdcSpark, 0),
    vMax: chamberArea(after(tdcSpark), 0),
    plugTheta: norm(apexTheta(tdcSpark, 0) + TAU / 6) % TAU,
    portTheta: norm(apexTheta(tdcOverlap, 0) + TAU / 6) % TAU,
    travel: Math.sin(later - before) > 0 ? 1 : -1,
  };
}

let cycleCache: Cycle | undefined;
export const cycle = () => (cycleCache ??= analyseCycle());

/** Where chamber k is in its own cycle at shaft angle φ: degrees after its overlap TDC, [0, 1080). */
export function cycleDeg(phi: number, k: number): number {
  // Chamber k at φ looks exactly like chamber 0 at φ + 360°·k (the apexes are 120° apart).
  const d = (phi + TAU * k - cycle().tdcOverlap) / DEG;
  return ((d % 1080) + 1080) % 1080;
}

/** Stroke boundaries in cycle degrees, from the computed extremes: [intake, compression, power, exhaust] starts. */
export function strokeStarts(): number[] {
  const c = cycle(), rel = (p: number) => ((((p - c.tdcOverlap) / DEG) % 1080) + 1080) % 1080;
  return [0, rel(c.bdcIntake), rel(c.tdcSpark), rel(c.bdcPower)];
}

export interface StrokeState {
  stroke: Stroke;
  /** 0 → 1 through the stroke. */
  progress: number;
  /** Degrees into the chamber's cycle (0 = overlap TDC, start of intake). */
  deg: number;
}
export function strokeOf(phi: number, k: number): StrokeState {
  const deg = cycleDeg(phi, k), s = strokeStarts();
  let i = 3;
  while (i > 0 && deg < s[i]) i--;
  const end = i < 3 ? s[i + 1] : 1080;
  return { stroke: STROKES[i], progress: (deg - s[i]) / (end - s[i]), deg };
}

/* ------------------------------------------------------------------ plugs, spark, ports */

/**
 * Two spark plugs per rotor, either side of the plug-side minor axis. "Leading" is ahead in the
 * direction the rotor turns, "trailing" behind it. Offsets are in housing angle θ.
 */
export const PLUGS = { leading: 6 * DEG, trailing: -10 * DEG };
/** Ignition, shaft degrees relative to the firing TDC (negative = before). Leading fires first. */
export const SPARK = { leading: -10, trailing: -4 };
/** How long a spark flash stays visible, shaft degrees. */
export const SPARK_SHOW = 28;

export const plugTheta = (which: keyof typeof PLUGS) => cycle().plugTheta + cycle().travel * PLUGS[which];

/** Port timing targets, shaft degrees: exhaust opens before BDC and closes after TDC; intake opens after TDC and closes after BDC. */
export const PORT_TIMING = { exhaustOpenBBDC: 75, exhaustCloseATDC: 45, intakeOpenATDC: 25, intakeCloseABDC: 45 };

/**
 * The exhaust port is a slot through the rotor housing (peripheral port), on the side of the
 * overlap minor axis that chambers come from. An apex seal uncovers and covers it, so its two
 * edges sit where the leading apex is when the port should open and the trailing apex is when it
 * should close. Returns the housing angles of its edges, in travel order.
 */
export function exhaustPortTheta(): [number, number] {
  const c = cycle(), t = PORT_TIMING;
  const open = c.bdcPower - t.exhaustOpenBBDC * DEG, close = c.tdcOverlap + TAU * 3 + t.exhaustCloseATDC * DEG;
  // Chamber 0 runs from apex 0 (trailing) to apex 1 (leading) when travel is +1.
  const lead = c.travel > 0 ? 1 : 0, trail = 1 - lead;
  const a = apexTheta(open, lead), b = apexTheta(close, trail);
  const norm = (x: number) => ((x % TAU) + TAU) % TAU;
  return [norm(a), norm(b)];
}

/** Ray from the shaft centre at angle a: distance to the edge of a (star-shaped) polygon. */
function rayTo(poly: Pt[], a: number, from: Pt = { x: 0, y: 0 }): number {
  const dx = Math.cos(a), dy = Math.sin(a);
  let best = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const px = p.x - from.x, py = p.y - from.y, ex = q.x - p.x, ey = q.y - p.y, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-12) continue;
    const t = (px * ey - py * ex) / den, u = (px * dy - py * dx) / den;
    if (t > 0 && u >= 0 && u <= 1 && t < best) best = t;
  }
  return best;
}

/** Rotor silhouette in world coordinates at shaft angle φ. */
export const rotorWorld = (phi: number) => rotorOutline().map((q) => toWorld(q, phi));

/** Inner edge of the intake port, mm from the shaft centre: outside the circle the rotor's oil seals sweep. */
export const INTAKE_INNER = 74;
/** Metal left between the port and the rotor's side face at the opening and closing moments, mm. */
export const PORT_LAND = 1.5;

/**
 * The intake port is a hole in the side housing (side port), on the side of the overlap minor
 * axis that chambers move towards. The rotor's flat side face covers and uncovers it, so its
 * outer edges are the rotor outline at the moment it should open and at the moment it should
 * close: whatever lies under the rotor at both moments, and outside INTAKE_INNER, is the port.
 */
export function intakePort(): Pt[] {
  const c = cycle(), t = PORT_TIMING;
  const open = c.tdcOverlap + t.intakeOpenATDC * DEG, close = c.bdcIntake + t.intakeCloseABDC * DEG;
  const atOpen = rotorWorld(open), atClose = rotorWorld(close);
  // Search the half of the housing the intake chamber moves into, ray by ray from the shaft centre.
  const port = housingPoint(c.portTheta + c.travel * 0.6), centre = Math.atan2(port.y, port.x);
  const outer: Pt[] = [], inner: Pt[] = [];
  for (let i = 0; i <= 360; i++) {
    const a = centre + c.travel * (i * 0.25 * DEG);
    const r = Math.min(rayTo(atOpen, a), rayTo(atClose, a)) - PORT_LAND;
    if (r <= INTAKE_INNER + 0.5) {
      if (outer.length) break;
      continue;
    }
    outer.push({ x: r * Math.cos(a), y: r * Math.sin(a) });
    inner.push({ x: INTAKE_INNER * Math.cos(a), y: INTAKE_INNER * Math.sin(a) });
  }
  return [...outer, ...inner.reverse()];
}

/** Is world point p covered by the rotor at φ? If not, which chamber is it in? */
export function chamberAt(p: Pt, phi: number): number | null {
  const q = toRotor(p, phi), psi = Math.atan2(q.y, q.x), r = Math.hypot(q.x, q.y);
  if (r <= flankRadius(psi)) return null;
  const w = ((psi % TAU) + TAU) % TAU;
  return Math.floor(w / (TAU / 3)) % 3;
}

/** Fraction of the intake port's area that chamber k uncovers at φ, and the most-exposed chamber. */
let portSamplesCache: Pt[] | undefined;
function portSamples(): Pt[] {
  if (portSamplesCache) return portSamplesCache;
  const port = intakePort(), xs = port.map((p) => p.x), ys = port.map((p) => p.y), pts: Pt[] = [];
  const inside = (p: Pt) => {
    let c = false;
    for (let i = 0, j = port.length - 1; i < port.length; j = i++) {
      const a = port[i], b = port[j];
      if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) c = !c;
    }
    return c;
  };
  for (let x = Math.min(...xs); x <= Math.max(...xs); x += 1.5)
    for (let y = Math.min(...ys); y <= Math.max(...ys); y += 1.5) if (inside({ x, y })) pts.push({ x, y });
  return (portSamplesCache = pts);
}
export function intakeOpen(phi: number): { chamber: number | null; fraction: number } {
  const pts = portSamples(), count = [0, 0, 0];
  for (const p of pts) {
    const k = chamberAt(p, phi);
    if (k !== null) count[k]++;
  }
  const k = count.indexOf(Math.max(...count));
  return count[k] ? { chamber: k, fraction: count[k] / pts.length } : { chamber: null, fraction: 0 };
}
/** Which chamber the exhaust port opens into at φ (by the apex positions), and how much of its mouth is open. */
export function exhaustOpen(phi: number): { chamber: number | null; fraction: number } {
  const [a, b] = exhaustPortTheta(), steps = 20, count = [0, 0, 0];
  for (let i = 0; i <= steps; i++) {
    const th = a + ((((b - a) % TAU) + TAU) % TAU) * (i / steps);
    // Which chamber's housing arc contains θ: chamber k spans θ_k … θ_k + 120°.
    const rel = (((th - apexTheta(phi, 0)) % TAU) + TAU) % TAU;
    count[Math.floor(rel / (TAU / 3)) % 3]++;
  }
  // The port mouth is open to whichever chamber covers most of it; an apex crossing it splits it.
  const k = count.indexOf(Math.max(...count));
  return { chamber: k, fraction: count[k] / (steps + 1) };
}

/* ------------------------------------------------------------------ gas and spark */

export type Gas = "intake" | "compress" | "burn" | "exhaust";
/** What the gas in chamber k is doing at φ, and how strongly it is burning (0–1). */
export function gasOf(phi: number, k: number): { gas: Gas; burn: number } {
  const s = strokeOf(phi, k), fire = strokeStarts()[2] + SPARK.leading;
  if (s.stroke === "intake") return { gas: "intake", burn: 0 };
  if (s.stroke === "compression") return s.deg >= fire ? { gas: "burn", burn: 1 } : { gas: "compress", burn: 0 };
  if (s.stroke === "power") return { gas: "burn", burn: 1 - 0.7 * s.progress };
  return { gas: "exhaust", burn: 0 };
}
/** Spark flash strength (0–1) at each plug at φ. */
export function sparkAt(phi: number): { leading: number; trailing: number; chamber: number } {
  const out = { leading: 0, trailing: 0, chamber: -1 };
  for (let k = 0; k < 3; k++) {
    const deg = cycleDeg(phi, k), tdc = strokeStarts()[2];
    for (const which of ["leading", "trailing"] as const) {
      const since = deg - (tdc + SPARK[which]);
      if (since >= 0 && since < SPARK_SHOW) {
        out[which] = 1 - since / SPARK_SHOW;
        out.chamber = k;
      }
    }
  }
  return out;
}

/* ------------------------------------------------------------------ drawing */

export const VIEW = { w: 600, h: 400 };
/** Engine drawing: px per mm and where the shaft centre sits in the viewBox. */
export const S = 1.28;
export const CX = 205;
export const CY = 205;
/** Rotor housing wall thickness, mm. */
const WALL = 14;
/** Animation speed at 1×: shaft degrees per second. */
export const SHAFT_DEG_PER_S = 90;
/** Where the animation starts, in face A's cycle (shaft degrees after its overlap TDC). */
export const START_DEG = 0;

const v = (p: Pt): Pt => ({ x: CX + S * p.x, y: CY + S * p.y });
const sc = (p: Pt): Pt => ({ x: S * p.x, y: S * p.y });
const f1 = (x: number) => String(n(x));

/** Shaft angle (radians) at animation time t (seconds). */
export const shaftAt = (t: number) => cycle().tdcOverlap + (START_DEG + t * SHAFT_DEG_PER_S) * DEG;

const housingNormal = (theta: number): Pt => {
  const tx = -3 * E * Math.sin(3 * theta) - R * Math.sin(theta), ty = 3 * E * Math.cos(3 * theta) + R * Math.cos(theta), l = Math.hypot(tx, ty);
  return { x: ty / l, y: -tx / l };
};
const offsetHousing = (theta: number, d: number): Pt => {
  const p = housingPoint(theta), nn = housingNormal(theta);
  return { x: p.x + nn.x * d, y: p.y + nn.y * d };
};

/** A gear outline: z teeth on pitch radius rp, teeth outward (external) or inward (internal). Tooth 0 is centred on angle `phase`. */
export function gearPath(z: number, rp: number, internal: boolean, phase = 0): Pt[] {
  const m = (2 * rp) / z, add = 0.9 * m, ded = 1.05 * m, pts: Pt[] = [];
  const tip = internal ? rp - add : rp + add, root = internal ? rp + ded : rp - ded;
  for (let i = 0; i < z; i++) {
    const a = phase + (TAU * i) / z, w = TAU / z;
    for (const [f, r] of [[-0.5, root], [-0.27, root], [-0.13, tip], [0.13, tip], [0.27, root]] as const) {
      const ang = a + f * w;
      pts.push({ x: r * Math.cos(ang), y: r * Math.sin(ang) });
    }
  }
  return pts;
}
const circlePath = (c: Pt, r: number) => `M${n(c.x - r)} ${n(c.y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z`;

/**
 * Ring-gear tooth phase (rotor frame) that makes the teeth mesh. The fixed gear has a tooth at
 * world angle 0. Rolling keeps the arc from the contact point to the nearest tooth the same on
 * both pitch circles, so at φ = 0 (contact at world angle π, a fixed-gear tooth there since 24
 * is even) put a ring gap, i.e. a ring tooth half a pitch away.
 */
export const RING_PHASE = Math.PI + Math.PI / RING_TEETH;

interface Layout {
  housingWall: string;
  housingIn: string;
  exhaustDuct: string;
  exhaustFlow: string;
  exhaustHead: string;
  exhaustLabel: Pt;
  intakePort: string;
  intakeFlow: string;
  intakeHead: string;
  intakeLabel: Pt;
  plugs: { which: "leading" | "trailing"; body: string; tip: Pt; dir: Pt }[];
  fixedGear: string;
  rotorBody: string;
  ring: string;
  sideSeals: string;
  cornerSeals: string;
  apexSeals: string;
  chartCurve: string;
}

const CHART = { x0: 426, x1: 590, y0: 226, y1: 322 };
const DIAL = { shaft: { x: 460, y: 104 }, rotor: { x: 552, y: 104 }, r: 34 };

/** A small arrowhead at the end of a two-point path. */
function head(from: Pt, to: Pt, size = 9): string {
  const a = Math.atan2(to.y - from.y, to.x - from.x), l = size, w = size * 0.6;
  const b = { x: to.x - l * Math.cos(a), y: to.y - l * Math.sin(a) };
  return pathOf([to, { x: b.x - w * Math.sin(a), y: b.y + w * Math.cos(a) }, { x: b.x + w * Math.sin(a), y: b.y - w * Math.cos(a) }]);
}

let layoutCache: Layout | undefined;
function layout(): Layout {
  if (layoutCache) return layoutCache;
  const N = 720, inner: Pt[] = [], outer: Pt[] = [];
  for (let i = 0; i < N; i++) {
    const th = (TAU * i) / N;
    inner.push(v(housingPoint(th)));
    outer.push(v(offsetHousing(th, WALL)));
  }
  // Exhaust: a slot through the wall at the port's θ range, flaring a little on the way out.
  const [ea, eb] = exhaustPortTheta(), width = (((eb - ea) % TAU) + TAU) % TAU, mid = ea + width / 2;
  const nm = housingNormal(mid), mouth: Pt[] = [];
  for (let i = 0; i <= 8; i++) mouth.push(housingPoint(ea + width * (i / 8)));
  const out = (p: Pt, extra: number): Pt => ({ x: p.x + nm.x * (WALL + 20) + extra * -nm.y, y: p.y + nm.y * (WALL + 20) + extra * nm.x });
  const duct = [...mouth, out(mouth[8], -3), out(mouth[0], 3)].map(v);
  const mouthMid = housingPoint(mid);
  const exA = v({ x: mouthMid.x + nm.x * 4, y: mouthMid.y + nm.y * 4 }), exB = v({ x: mouthMid.x + nm.x * (WALL + 30), y: mouthMid.y + nm.y * (WALL + 30) });
  // Intake: the side port, and an arrow from outside the housing to it.
  const port = intakePort(), pc = centroid(port);
  const pa = Math.atan2(pc.y, pc.x), far = { x: (R + E + WALL + 24) * Math.cos(pa), y: (R + E + WALL + 24) * Math.sin(pa) };
  const inA = v(far), inB = v({ x: pc.x * 1.02, y: pc.y * 1.02 });
  const plugs = (["trailing", "leading"] as const).map((which) => {
    const th = plugTheta(which), p = housingPoint(th), nn = housingNormal(th);
    const along = (d: number, w: number): Pt => ({ x: p.x + nn.x * d - nn.y * w, y: p.y + nn.y * d + nn.x * w });
    // Threaded shell through the wall, the hex, then the insulator and terminal.
    const body = pathOf(
      [along(0, -3), along(WALL, -3), along(WALL, -5.5), along(WALL + 6, -5.5), along(WALL + 6, -3.5), along(WALL + 19, -2.5), along(WALL + 19, 2.5), along(WALL + 6, 3.5), along(WALL + 6, 5.5), along(WALL, 5.5), along(WALL, 3), along(0, 3)].map(v),
    );
    return { which, body, tip: v(p), dir: nn };
  });
  const ring =
    pathOf(Array.from({ length: 96 }, (_, i) => sc({ x: (RING_PITCH + 6) * Math.cos((TAU * i) / 96), y: (RING_PITCH + 6) * Math.sin((TAU * i) / 96) }))) +
    pathOf(gearPath(RING_TEETH, RING_PITCH, true, RING_PHASE).map(sc));
  const fixedGear = pathOf(gearPath(FIXED_TEETH, FIXED_PITCH, false).map(v));
  const sideSeals = [0, 1, 2]
    .map((k) => {
      const pts: Pt[] = [];
      for (let i = 6; i <= 54; i++) {
        const psi = (TAU / 3) * (k + i / 60), r = flankRadius(psi) - 12;
        pts.push(sc({ x: r * Math.cos(psi), y: r * Math.sin(psi) }));
      }
      return pathOf(pts, false);
    })
    .join("");
  const corner = (k: number) => sc({ x: (R - 13) * Math.cos((TAU * k) / 3), y: (R - 13) * Math.sin((TAU * k) / 3) });
  const cornerSeals = [0, 1, 2].map((k) => circlePath(corner(k), S * 2.6)).join("");
  const apexSeals = [0, 1, 2]
    .map((k) => {
      const a = (TAU * k) / 3, c = Math.cos(a), s = Math.sin(a), w = SEAL_W / 2;
      const q = (r: number, t: number) => sc({ x: r * c - t * s, y: r * s + t * c });
      return pathOf([q(R - SEAL_DEPTH, -w), q(R - 0.2, -w), q(R - 0.2, w), q(R - SEAL_DEPTH, w)]);
    })
    .join("");
  // Chart: volume of face A through its cycle.
  const c = cycle(), pts: Pt[] = [];
  for (let d = 0; d <= 1080; d += 6) {
    const a = chamberArea(c.tdcOverlap + d * DEG, 0);
    pts.push({ x: CHART.x0 + ((CHART.x1 - CHART.x0) * d) / 1080, y: CHART.y1 - ((CHART.y1 - CHART.y0) * a) / (c.vMax * 1.04) });
  }
  layoutCache = {
    housingWall: pathOf(outer) + pathOf(inner),
    housingIn: pathOf(inner),
    exhaustDuct: pathOf(duct),
    exhaustFlow: pathOf([exA, exB], false),
    exhaustHead: head(exA, { x: exB.x + (exB.x - exA.x) * 0.25, y: exB.y + (exB.y - exA.y) * 0.25 }, 11),
    exhaustLabel: { x: exB.x + 14, y: exB.y + 30 },
    intakePort: pathOf(port.map(v)),
    intakeFlow: pathOf([inA, inB], false),
    intakeHead: head(inA, inB, 11),
    intakeLabel: { x: inA.x - 4, y: inA.y + 30 },
    plugs,
    fixedGear,
    rotorBody: pathOf(rotorOutline({ recess: true }).map(sc)),
    ring,
    sideSeals,
    cornerSeals,
    apexSeals,
    chartCurve: pathOf(pts, false),
  };
  return layoutCache;
}

export const STROKE_LABEL: Record<Stroke, string> = { intake: "Intake", compression: "Compression", power: "Power", exhaust: "Exhaust" };
export const FACE_NAMES = ["A", "B", "C"];

/** What a screen reader hears when face A starts a stroke. */
export const STROKE_SAYS: Record<Stroke, string> = {
  intake: "Face A: intake. The space between face A and the housing grows and draws in air and fuel through the intake port.",
  compression: "Face A: compression. The space shrinks and squeezes the mixture towards the spark plugs.",
  power: "Face A: power. The spark plugs have fired. The burning gas pushes on face A and turns the shaft.",
  exhaust: "Face A: exhaust. The space shrinks again and pushes the burnt gas out through the exhaust port.",
};

/** The text readout: shaft and rotor angles since face A's cycle began, and face A's stroke. */
export function readout(phi: number): string {
  const d = cycleDeg(phi, 0);
  return `Shaft ${Math.floor(d)}° · Rotor ${Math.floor(d / 3)}° · Face A: ${STROKE_LABEL[strokeOf(phi, 0).stroke].toLowerCase()}`;
}
const LABEL_FONT = 21;

export interface FrameOpts {
  labels?: boolean;
  /** Show a single-cylinder four-stroke piston engine instead of the dials and the chart. */
  compare?: boolean;
}
export type Attrs = Record<string, string>;
/** Everything that changes from frame to frame, keyed by the element's data-k. */
export type Frame = Record<string, { a?: Attrs; t?: string }>;

/** How far p is inside a polygon (negative: outside), in the polygon's units. */
function inside(poly: Pt[], p: Pt): number {
  let inPoly = false, d = Infinity;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if (a.y > p.y !== b.y > p.y && p.x < ((b.x - a.x) * (p.y - a.y)) / (b.y - a.y) + a.x) inPoly = !inPoly;
    const ex = b.x - a.x, ey = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / (ex * ex + ey * ey || 1)));
    d = Math.min(d, Math.hypot(a.x + t * ex - p.x, a.y + t * ey - p.y));
  }
  return inPoly ? d : -d;
}

/**
 * Where chamber k's stroke name fits best at φ: halfway across the chamber, turned along it
 * (never upside down), at full size or, for a long word in a tight spot, a little smaller.
 * `fit` is how far the word's box stays inside the chamber, in px (below 0 it would stick out).
 */
function labelSpot(phi: number, k: number, word: string, view: Pt[]): { p: Pt; angle: number; fit: number; size: number } {
  const c = rotorCentre(phi);
  // Across the chamber at fraction fr of the face: from the flank out to the housing.
  const across = (fr: number) => {
    const psi = (TAU / 3) * (k + fr), q = flankRadius(psi) - recessDepth(psi), fl = toWorld({ x: q * Math.cos(psi), y: q * Math.sin(psi) }, phi);
    const a = Math.atan2(fl.y - c.y, fl.x - c.x), dist = rayTo(housingPts, a, c);
    return v({ x: (fl.x + c.x + dist * Math.cos(a)) / 2, y: (fl.y + c.y + dist * Math.sin(a)) / 2 });
  };
  let best = { fit: -Infinity, p: { x: 0, y: 0 }, angle: 0, size: LABEL_FONT };
  for (const size of [LABEL_FONT, LABEL_FONT - 3]) {
    const w = word.length * size * 0.6 + 4, h = size * 0.8;
    for (const fr of [0.4, 0.47, 0.54, 0.61]) {
      const p = across(fr), d = 0.08, a0 = across(fr - d), a1 = across(fr + d);
      let angle = Math.atan2(a1.y - a0.y, a1.x - a0.x);
      if (angle > Math.PI / 2) angle -= Math.PI;
      if (angle < -Math.PI / 2) angle += Math.PI;
      const ux = Math.cos(angle), uy = Math.sin(angle);
      // The word's box: corners and edge midpoints.
      let fit = Infinity;
      for (const [sx, sy] of [[-1, -1], [0, -1], [1, -1], [1, 1], [0, 1], [-1, 1]]) {
        const x = (sx * w) / 2, y = (sy * h) / 2;
        fit = Math.min(fit, inside(view, { x: p.x + x * ux - y * uy, y: p.y + x * uy + y * ux }));
      }
      // Prefer the full size: the smaller one only wins if it fits and the full one doesn't.
      const score = size === LABEL_FONT ? fit : Math.min(fit, 0.5);
      if (score > best.fit) best = { fit: score, p, angle: angle / DEG, size };
    }
    if (best.fit >= 1) break;
  }
  return best;
}

/** The frame at shaft angle φ (radians). */
export function frame(phi: number, { labels = true, compare = false }: FrameOpts = {}): Frame {
  const f: Frame = {}, c = rotorCentre(phi), cv = v(c), rot = rotorAngle(phi) / DEG;
  f.rotor = { a: { transform: `translate(${f1(cv.x)} ${f1(cv.y)}) rotate(${f1(rot)})` } };
  f.ecc = { a: { transform: `rotate(${f1(phi / DEG)} ${CX} ${CY})` } };
  const spark = sparkAt(phi);
  for (let k = 0; k < 3; k++) {
    const full = chamberPolygon(phi, k, { recess: true }), g = gasOf(phi, k), s = strokeOf(phi, k);
    const view = full.filter((_, i) => i % 2 === 0 || i === full.length - 1).map(v), d = pathOf(view);
    f[`ch${k}`] = { a: { d, class: `chamber ${g.gas}` } };
    f[`burn${k}`] = { a: { d, "fill-opacity": f1(g.gas === "burn" ? g.burn : 0) } };
    const fp = v(toWorld({ x: 56 * Math.cos((TAU / 3) * (k + 0.5)), y: 56 * Math.sin((TAU / 3) * (k + 0.5)) }, phi));
    f[`face${k}`] = { a: { x: f1(fp.x), y: f1(fp.y + 7) } };
    const word = STROKE_LABEL[s.stroke], spot = labelSpot(phi, k, word, view);
    const op = labels ? Math.max(0, Math.min(1, (spot.fit + 1) / 4)) : 0;
    // Baseline a little below the centre line, in the turned frame.
    const r = spot.angle * DEG, bx = spot.p.x - Math.sin(r) * spot.size * 0.36, by = spot.p.y + Math.cos(r) * spot.size * 0.36;
    f[`lab${k}`] = { a: { x: f1(bx), y: f1(by), "font-size": String(spot.size), transform: `rotate(${f1(spot.angle)} ${f1(bx)} ${f1(by)})`, opacity: f1(op) }, t: word };
  }
  f.sparkL = { a: { opacity: f1(spark.leading), transform: sparkTransform("leading", spark.leading) } };
  f.sparkT = { a: { opacity: f1(spark.trailing), transform: sparkTransform("trailing", spark.trailing) } };
  const flow = f1((-phi / DEG) * 0.6);
  // A peripheral exhaust port is open to whichever chamber is passing it: exhaust always flows.
  f.exFlow = { a: { "stroke-dashoffset": flow } };
  const inn = intakeOpen(phi);
  f.inPort = { a: { class: `port${inn.chamber !== null ? " open" : ""}` } };
  f.inFlow = { a: { opacity: inn.chamber !== null ? "1" : "0.3", "stroke-dashoffset": flow } };
  f.inHead = { a: { opacity: inn.chamber !== null ? "1" : "0.3" } };
  // Dials and chart, counted from the start of face A's cycle.
  const shaftDeg = cycleDeg(phi, 0), rotorDeg = shaftDeg / 3;
  f.dialShaft = { a: { transform: `rotate(${f1(phi / DEG)} ${DIAL.shaft.x} ${DIAL.shaft.y})` } };
  f.dialRotor = { a: { transform: `translate(${DIAL.rotor.x} ${DIAL.rotor.y}) rotate(${f1(rot)})` } };
  f.valShaft = { t: `${Math.floor(shaftDeg)}°` };
  f.valRotor = { t: `${Math.floor(rotorDeg)}°` };
  const x = CHART.x0 + ((CHART.x1 - CHART.x0) * shaftDeg) / 1080;
  const y = CHART.y1 - ((CHART.y1 - CHART.y0) * chamberArea(phi, 0)) / (cycle().vMax * 1.04);
  f.cursor = { a: { x1: f1(x), x2: f1(x) } };
  f.cursorDot = { a: { cx: f1(x), cy: f1(y), class: `dot ${gasOf(phi, 0).gas}` } };
  f.labels = { a: { opacity: labels ? "1" : "0" } };
  f.panel = { a: { display: compare ? "none" : "inline" } };
  f.piston = { a: { display: compare ? "inline" : "none" } };
  Object.assign(f, pistonFrame(shaftDeg));
  return f;
}

/* ------------------------------------------------------------------ comparison: a piston engine */

/**
 * A single-cylinder four-stroke piston engine, drawn schematically (not to the rotary's scale),
 * whose crankshaft turns with the rotary's eccentric shaft. Its cycle takes two turns (720°),
 * 180° per stroke, so it fires once every two turns where one rotor fires once every turn.
 */
export const PISTON = { x: 503, crankY: 292, crank: 28, rod: 98, bore: 72, deck: 146, skirt: 34 };
/** Piston engine stroke at crank angle `deg` (0 = top dead centre at the start of intake). */
export function pistonStroke(deg: number): StrokeState {
  const d = ((deg % 720) + 720) % 720, i = Math.floor(d / 180);
  return { stroke: STROKES[i], progress: (d - 180 * i) / 180, deg: d };
}
/** Height of the piston pin (viewBox y) at crank angle `deg`. Clockwise, like the rotary's shaft. */
export function pistonPinY(deg: number): number {
  const a = deg * DEG, { crankY, crank, rod } = PISTON;
  return crankY - crank * Math.cos(a) - Math.sqrt(rod * rod - (crank * Math.sin(a)) ** 2);
}
/** Valve lift (0–1): intake open through the intake stroke, exhaust through the exhaust stroke. */
const lift = (s: StrokeState, which: Stroke) => (s.stroke === which ? Math.sin(Math.PI * s.progress) : 0);

function pistonFrame(deg: number): Frame {
  const P = PISTON, s = pistonStroke(deg), pin = pistonPinY(deg), top = pin - P.skirt / 2 + 4, a = deg * DEG;
  const crankPin = { x: P.x + P.crank * Math.sin(a), y: P.crankY - P.crank * Math.cos(a) };
  const fire = 360 + SPARK.leading, since = s.deg - fire;
  const gas: Gas = s.stroke === "intake" ? "intake" : s.stroke === "exhaust" ? "exhaust" : s.stroke === "power" || since >= 0 ? "burn" : "compress";
  const burn = gas !== "burn" ? 0 : s.stroke === "power" ? 1 - 0.7 * s.progress : 1;
  const d = `M${P.x - P.bore / 2} ${P.deck}H${P.x + P.bore / 2}V${f1(top)}H${P.x - P.bore / 2}Z`;
  return {
    pChamber: { a: { d, class: `chamber ${gas}` } },
    pBurn: { a: { d, "fill-opacity": f1(burn) } },
    pPiston: { a: { transform: `translate(0 ${f1(pin)})` } },
    pRod: { a: { x1: f1(crankPin.x), y1: f1(crankPin.y), x2: String(P.x), y2: f1(pin) } },
    pCrank: { a: { transform: `rotate(${f1(deg)} ${P.x} ${P.crankY})` } },
    pIn: { a: { transform: `translate(0 ${f1(9 * lift(s, "intake"))})` } },
    pEx: { a: { transform: `translate(0 ${f1(9 * lift(s, "exhaust"))})` } },
    pSpark: { a: { opacity: f1(since >= 0 && since < SPARK_SHOW ? 1 - since / SPARK_SHOW : 0) } },
    pStroke: { t: STROKE_LABEL[s.stroke] },
  };
}

function pistonMarkup(f: Frame): string {
  const P = PISTON, L = P.x - P.bore / 2, Rt = P.x + P.bore / 2, o: string[] = [];
  o.push(`<text class="txt" font-size="20" text-anchor="middle" x="${P.x}" y="44">Piston engine</text>`);
  // Cylinder walls and head, with the two ports.
  o.push(`<path class="housing" d="M${L - 10} ${P.deck - 30}H${Rt + 10}V${P.crankY - 30}H${Rt}V${P.deck}H${L}V${P.crankY - 30}H${L - 10}Z"/>`);
  o.push(`<path class="duct" d="M${P.x - 24} ${P.deck}L${P.x - 32} ${P.deck - 22}L${L - 22} ${P.deck - 22}V${P.deck - 34}L${P.x - 26} ${P.deck - 34}L${P.x - 8} ${P.deck}Z"/>`);
  o.push(`<path class="duct" d="M${P.x + 24} ${P.deck}L${P.x + 32} ${P.deck - 22}L${Rt + 22} ${P.deck - 22}V${P.deck - 34}L${P.x + 26} ${P.deck - 34}L${P.x + 8} ${P.deck}Z"/>`);
  o.push(dyn(f, "pChamber", "path", {}));
  o.push(dyn(f, "pBurn", "path", { class: "flame" }));
  // Valves: a head on a stem, pushed down into the cylinder to open.
  const valve = (x: number) => `M${x - 10} ${P.deck - 1}H${x + 10}L${x + 2} ${P.deck - 6}V${P.deck - 46}H${x - 2}V${P.deck - 6}Z`;
  o.push(dyn(f, "pIn", "path", { class: "plug", d: valve(P.x - 16) }));
  o.push(dyn(f, "pEx", "path", { class: "plug", d: valve(P.x + 16) }));
  o.push(`<path class="plug" d="M${P.x - 3} ${P.deck - 2}V${P.deck - 40}H${P.x + 3}V${P.deck - 2}Z"/>`);
  o.push(dyn(f, "pSpark", "path", { class: "spark", d: star(10, 4), transform: `translate(${P.x} ${P.deck + 3})` }));
  // Crank, rod, piston.
  o.push(`<circle class="dial" cx="${P.x}" cy="${P.crankY}" r="${P.crank + 12}"/>`);
  o.push(dyn(f, "pRod", "line", { class: "rod" }));
  o.push(`<g data-k="pCrank"${attrs(f.pCrank.a)}><line class="throw" x1="${P.x}" y1="${P.crankY}" x2="${P.x}" y2="${P.crankY - P.crank}"/><circle class="pin" cx="${P.x}" cy="${P.crankY - P.crank}" r="4.5"/><circle class="pin" cx="${P.x}" cy="${P.crankY}" r="5"/></g>`);
  o.push(`<g data-k="pPiston"${attrs(f.pPiston.a)}><rect class="rotor" x="${L + 2}" y="${-P.skirt / 2 + 4}" width="${P.bore - 4}" height="${P.skirt}" rx="2"/><circle class="pin" cx="${P.x}" cy="0" r="4"/></g>`);
  o.push(dyn(f, "pStroke", "text", { class: "txt", "font-size": "21", "text-anchor": "middle", x: String(P.x), y: String(P.crankY + P.crank + 50) }));
  return o.join("\n");
}

function sparkTransform(which: "leading" | "trailing", s: number) {
  const p = layout().plugs.find((q) => q.which === which)!, k = 0.6 + 0.6 * s;
  // Just inside the chamber, under the plug.
  const x = p.tip.x - p.dir.x * S * 4, y = p.tip.y - p.dir.y * S * 4;
  return `translate(${f1(x)} ${f1(y)}) scale(${f1(k)})`;
}

const star = (r1: number, r2: number, pts = 8) =>
  pathOf(Array.from({ length: pts * 2 }, (_, i) => ({ x: (i % 2 ? r2 : r1) * Math.cos((Math.PI * i) / pts), y: (i % 2 ? r2 : r1) * Math.sin((Math.PI * i) / pts) })));

/** Class → style, with {token} for colours. The component maps tokens to var(--ix-…), the preview to light-mode hex. */
const RULES: [string, string][] = [
  [".housing", "fill: {metal-2}; stroke: {line}; stroke-width: 1.5"],
  [".side", "fill: {metal}"],
  [".chamber.intake, .dot.intake", "fill: {intake}"],
  [".chamber.compress, .dot.compress", "fill: {compress}"],
  [".chamber.burn, .chamber.exhaust, .dot.exhaust", "fill: {exhaust}"],
  [".dot.burn", "fill: {burn}"],
  [".flame", "fill: {burn}"],
  [".rotor", "fill: {metal}; stroke: {line}; stroke-width: 1.5"],
  [".ring", "fill: {metal-2}; stroke: {line}; stroke-width: 0.8; fill-rule: evenodd"],
  [".fixed", "fill: {metal-3}; stroke: {line}; stroke-width: 0.8"],
  [".seal", "fill: none; stroke: {metal-3}; stroke-width: 1.4"],
  [".apex", "fill: {line}"],
  [".ecc", "fill: {energy}; fill-opacity: 0.35; stroke: {energy}; stroke-width: 2.5"],
  [".throw", "stroke: {energy}; stroke-width: 4; stroke-linecap: round"],
  [".rod", "stroke: {metal-3}; stroke-width: 7; stroke-linecap: round"],
  [".pin", "fill: {energy}"],
  [".plug", "fill: {metal}; stroke: {line}; stroke-width: 1.2"],
  [".spark", "fill: {compress}; stroke: {highlight}; stroke-width: 1.5"],
  [".duct", "fill: {exhaust}; stroke: {line}; stroke-width: 1.2"],
  [".port", "fill: {line}; fill-opacity: 0; stroke: {line}; stroke-width: 1.4; stroke-dasharray: 5 3"],
  [".port.open", "fill-opacity: 0.3"],
  [".port-edge", "fill: none; stroke: {line}; stroke-width: 1.4; stroke-dasharray: 5 3; opacity: 0.55"],
  [".flow", "fill: none; stroke-width: 5; stroke-dasharray: 8 6"],
  [".flow.in", "stroke: {intake}"],
  [".flow.out", "stroke: {line}; stroke-width: 3; opacity: 0.55"],
  [".head.in", "fill: {intake}"],
  [".head.out", "fill: {exhaust}; stroke: {line}; stroke-width: 1"],
  [".txt", "fill: {text}; font-family: {font}; font-weight: 600"],
  [".txt.face", "font-weight: 700"],
  [".txt.stroke", "font-weight: 700; paint-order: stroke; stroke: {bg}; stroke-width: 4; stroke-opacity: 0.7; stroke-linejoin: round"],
  [".dial", "fill: {bg}; stroke: {line}; stroke-width: 1.5"],
  [".tick", "stroke: {metal-3}; stroke-width: 1.5"],
  [".zero", "fill: {line}"],
  [".mini", "fill: {metal}; stroke: {line}; stroke-width: 1.2"],
  [".mark", "fill: {highlight}"],
  [".band", "fill-opacity: 0.3"],
  [".band.intake", "fill: {intake}"],
  [".band.compress", "fill: {compress}"],
  [".band.burn", "fill: {burn}"],
  [".band.exhaust", "fill: {exhaust}"],
  [".curve", "fill: none; stroke: {line}; stroke-width: 2"],
  [".axis", "stroke: {line}; stroke-width: 1.2; fill: none"],
  [".cursor", "stroke: {highlight}; stroke-width: 2"],
  [".dot", "stroke: {line}; stroke-width: 1.5"],
];

export const LIGHT: Record<string, string> = {
  line: "#1b1b1b", metal: "#c9c4b8", "metal-2": "#a39d90", "metal-3": "#6f6a60", bg: "#ece6d6", intake: "#3b82c4",
  compress: "#e0a800", burn: "#e8590c", exhaust: "#8a8580", energy: "#2b8a3e", highlight: "#d9480f", text: "#1b1b1b",
  font: "DejaVu Sans, Arial, sans-serif",
};

/** CSS for the scene, every rule under `scope`. `token` turns a colour name into a CSS value. */
export function css(scope: string, token: (name: string) => string): string {
  return RULES.map(([sel, body]) => `${sel.split(",").map((s) => `${scope} ${s.trim()}`).join(", ")} { ${body.replace(/\{([\w-]+)\}/g, (_, t) => token(t))} }`).join("\n");
}

const attrs = (a: Attrs = {}) => Object.entries(a).map(([k, val]) => ` ${k}="${val}"`).join("");
/** An element that changes per frame: its first attributes come from the frame itself. */
const dyn = (f: Frame, key: string, tag: string, fixed: Attrs, body = "") => {
  const fr = f[key] ?? {};
  return `<${tag} data-k="${key}"${attrs({ ...fixed, ...fr.a })}>${fr.t ?? body}</${tag}>`;
};

/**
 * The SVG's contents at shaft angle φ. The component renders this once and then updates the
 * data-k elements from frame(); previewSvg() wraps it in a document.
 */
export function svgMarkup(phi: number, opts: FrameOpts = {}): string {
  const L = layout(), f = frame(phi, opts), o: string[] = [];
  o.push(`<path class="housing" fill-rule="evenodd" d="${L.housingWall}"/>`);
  o.push(`<path class="side" d="${L.housingIn}"/>`);
  for (let k = 0; k < 3; k++) {
    o.push(dyn(f, `ch${k}`, "path", {}));
    o.push(dyn(f, `burn${k}`, "path", { class: "flame" }));
  }
  // The intake port is in the side housing: seen through the chamber when the rotor uncovers it.
  o.push(dyn(f, "inPort", "path", { d: L.intakePort }));
  o.push(`<g data-k="rotor"${attrs(f.rotor.a)}>`);
  o.push(`<path class="rotor" d="${L.rotorBody}"/>`);
  o.push(`<path class="ring" d="${L.ring}"/>`);
  o.push(`<path class="seal" d="${L.sideSeals}"/><path class="seal" d="${L.cornerSeals}"/><path class="apex" d="${L.apexSeals}"/>`);
  o.push(`</g>`);
  o.push(`<path class="fixed" d="${L.fixedGear}"/>`);
  // Eccentric shaft: the lobe that carries the rotor orbits with the shaft.
  const lobe = v({ x: E, y: 0 });
  o.push(`<g data-k="ecc"${attrs(f.ecc.a)}><circle class="ecc" cx="${f1(lobe.x)}" cy="${f1(lobe.y)}" r="${f1(S * 21)}"/><line class="throw" x1="${CX}" y1="${CY}" x2="${f1(lobe.x)}" y2="${f1(lobe.y)}"/><circle class="pin" cx="${f1(lobe.x)}" cy="${f1(lobe.y)}" r="4.5"/><circle class="pin" cx="${CX}" cy="${CY}" r="6"/></g>`);
  o.push(`<path class="port-edge" d="${L.intakePort}"/>`);
  // Exhaust duct, flows.
  o.push(`<path class="duct" d="${L.exhaustDuct}"/>`);
  o.push(dyn(f, "exFlow", "path", { class: "flow out", d: L.exhaustFlow }));
  o.push(`<path class="head out" d="${L.exhaustHead}"/>`);
  o.push(dyn(f, "inFlow", "path", { class: "flow in", d: L.intakeFlow }));
  o.push(dyn(f, "inHead", "path", { class: "head in", d: L.intakeHead }));
  // Spark plugs and sparks.
  for (const p of L.plugs) o.push(`<path class="plug" d="${p.body}"/>`);
  o.push(dyn(f, "sparkL", "path", { class: "spark", d: star(12, 4.5) }));
  o.push(dyn(f, "sparkT", "path", { class: "spark", d: star(12, 4.5) }));
  // Face letters, stroke names, part labels.
  for (let k = 0; k < 3; k++) o.push(dyn(f, `face${k}`, "text", { class: "txt face", "font-size": "20", "text-anchor": "middle" }, FACE_NAMES[k]));
  for (let k = 0; k < 3; k++) o.push(dyn(f, `lab${k}`, "text", { class: "txt stroke", "font-size": String(LABEL_FONT), "text-anchor": "middle" }));
  const tl = L.plugs.find((p) => p.which === "trailing")!, ld = L.plugs.find((p) => p.which === "leading")!;
  o.push(`<g data-k="labels"${attrs(f.labels.a)}>`);
  o.push(`<text class="txt" font-size="20" text-anchor="end" x="${f1(tl.tip.x - 14)}" y="${f1(tl.tip.y - 30)}">Trailing</text>`);
  o.push(`<text class="txt" font-size="20" text-anchor="start" x="${f1(ld.tip.x + 14)}" y="${f1(ld.tip.y - 30)}">Leading</text>`);
  o.push(`<text class="txt" font-size="21" text-anchor="middle" x="${f1(L.intakeLabel.x)}" y="${f1(L.intakeLabel.y)}">Intake</text>`);
  o.push(`<text class="txt" font-size="21" text-anchor="middle" x="${f1(L.exhaustLabel.x)}" y="${f1(L.exhaustLabel.y)}">Exhaust</text>`);
  o.push(`</g>`);
  o.push(`<g data-k="panel"${attrs(f.panel.a)}>`);
  // Dials: the shaft turns three times for each turn of the rotor.
  const ds = DIAL.shaft, dr = DIAL.rotor, r = DIAL.r, c0 = cycle().tdcOverlap;
  const ticks = (c: Pt) => Array.from({ length: 12 }, (_, i) => { const a = (TAU * i) / 12; return `M${f1(c.x + (r - 6) * Math.cos(a))} ${f1(c.y + (r - 6) * Math.sin(a))}L${f1(c.x + r * Math.cos(a))} ${f1(c.y + r * Math.sin(a))}`; }).join("");
  // Zero marks: where the pointers stand when face A's cycle starts.
  const zero = (c: Pt, a: number) => head({ x: c.x + (r + 12) * Math.cos(a), y: c.y + (r + 12) * Math.sin(a) }, { x: c.x + (r + 1) * Math.cos(a), y: c.y + (r + 1) * Math.sin(a) }, 9);
  o.push(`<text class="txt" font-size="20" text-anchor="middle" x="${ds.x}" y="${ds.y - r - 12}">Shaft</text>`);
  o.push(`<text class="txt" font-size="20" text-anchor="middle" x="${dr.x}" y="${dr.y - r - 12}">Rotor</text>`);
  o.push(`<circle class="dial" cx="${ds.x}" cy="${ds.y}" r="${r}"/><path class="tick" d="${ticks(ds)}"/><path class="zero" d="${zero(ds, c0)}"/>`);
  o.push(`<circle class="dial" cx="${dr.x}" cy="${dr.y}" r="${r}"/><path class="tick" d="${ticks(dr)}"/><path class="zero" d="${zero(dr, c0 / 3 + TAU / 6)}"/>`);
  o.push(`<g data-k="dialShaft"${attrs(f.dialShaft.a)}><line class="throw" x1="${ds.x}" y1="${ds.y}" x2="${ds.x + r - 9}" y2="${ds.y}"/><circle class="pin" cx="${ds.x + r - 9}" cy="${ds.y}" r="4.5"/><circle class="pin" cx="${ds.x}" cy="${ds.y}" r="4"/></g>`);
  const mini = (q: Pt) => ({ x: (q.x * (r - 7)) / R, y: (q.y * (r - 7)) / R });
  const markA = mini({ x: 62 * Math.cos(TAU / 6), y: 62 * Math.sin(TAU / 6) });
  o.push(`<g data-k="dialRotor"${attrs(f.dialRotor.a)}><path class="mini" d="${pathOf(rotorOutline().filter((_, i) => i % 3 === 0).map(mini))}"/><circle class="mark" cx="${f1(markA.x)}" cy="${f1(markA.y)}" r="4.5"/></g>`);
  o.push(dyn(f, "valShaft", "text", { class: "txt", "font-size": "22", "text-anchor": "middle", x: String(ds.x), y: String(ds.y + r + 30) }));
  o.push(dyn(f, "valRotor", "text", { class: "txt", "font-size": "22", "text-anchor": "middle", x: String(dr.x), y: String(dr.y + r + 30) }));
  // Chart: face A's volume through its four strokes, over three shaft turns.
  const st = strokeStarts(), gasCls = ["intake", "compress", "burn", "exhaust"], X = (d: number) => CHART.x0 + ((CHART.x1 - CHART.x0) * d) / 1080;
  o.push(`<text class="txt" font-size="20" x="${CHART.x0 - 8}" y="${CHART.y0 - 14}">Face A volume</text>`);
  for (let i = 0; i < 4; i++) o.push(`<rect class="band ${gasCls[i]}" x="${f1(X(st[i]))}" y="${CHART.y0}" width="${f1(X(i < 3 ? st[i + 1] : 1080) - X(st[i]))}" height="${CHART.y1 - CHART.y0}"/>`);
  o.push(`<path class="curve" d="${L.chartCurve}"/><path class="axis" d="M${CHART.x0} ${CHART.y1}H${CHART.x1}M${CHART.x0} ${CHART.y0}V${CHART.y1}"/>`);
  for (let i = 0; i <= 3; i++) o.push(`<path class="axis" d="M${f1(X(i * 360))} ${CHART.y1}v6"/><text class="txt" font-size="20" text-anchor="middle" x="${f1(X(i * 360))}" y="${CHART.y1 + 27}">${i}</text>`);
  o.push(`<text class="txt" font-size="20" text-anchor="middle" x="${(CHART.x0 + CHART.x1) / 2}" y="${CHART.y1 + 53}">shaft turns</text>`);
  o.push(dyn(f, "cursor", "line", { class: "cursor", y1: String(CHART.y0), y2: String(CHART.y1) }));
  o.push(dyn(f, "cursorDot", "circle", { r: "6" }));
  o.push(`</g>`);
  o.push(`<g data-k="piston"${attrs(f.piston.a)}>${pistonMarkup(f)}</g>`);
  return o.join("\n");
}

/**
 * A whole SVG document at time t (seconds) for PNG previews, coloured with the light theme
 * (or another palette of the same tokens, e.g. the dark one from global.css).
 */
export function previewSvg(t: number, opts: FrameOpts & { width?: number; palette?: Record<string, string> } = {}): string {
  const w = opts.width ?? 1200, h = (w * VIEW.h) / VIEW.w, pal = { ...LIGHT, ...opts.palette };
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${VIEW.w} ${VIEW.h}"><style>${css(".rx", (t) => pal[t] ?? t)}</style><rect width="${VIEW.w}" height="${VIEW.h}" fill="${pal.bg}"/><g class="rx">${svgMarkup(shaftAt(t), opts)}</g></svg>`;
}
