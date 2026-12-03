/**
 * Scene for <JumpStart />: the order to connect and remove jumper cables.
 *
 * Two batteries side by side, the good car's on the left and the dead car's on the right, and
 * the dead car's engine with a bare metal bolt to use as the ground point. The reader steps
 * through: get ready, the four connections, start the cars, the four removals.
 *
 * The order is the one in Toyota's and Honda's owner's manuals and AAA's advice (and in
 * Wikipedia's "Jump start (vehicle)", which cites the Bosch Automotive Handbook):
 *   1. red clamp on the dead battery's +
 *   2. other red clamp on the good battery's +
 *   3. black clamp on the good battery's −
 *   4. last black clamp on bare metal on the dead car's engine, away from its battery,
 * and the cables come off in exactly the reverse order (Toyota, AAA). The fourth connection
 * completes the circuit, so that's where a spark can jump; it's made away from the battery
 * because a battery can give off hydrogen, which explodes. Starting at the dead battery means
 * the good battery is never connected while a loose red clamp could touch metal.
 *
 * Pure functions of time, no DOM: runs in node for tests and for previewSvg().
 * Coordinates are SVG user units in a 600 × 400 viewBox, y down.
 */
import { clamp, easeInOut, lerp, n, type Pt } from "./svg.ts";

export type { Pt };

export const W = 600;
export const H = 400;

/* ------------------------------------------------------------------ layout */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
export type Car = "good" | "dead";

/** Each car's engine bay, drawn as an outline open at the bottom, where the cables lie on the ground. */
export const BAYS: Record<Car, Box> = {
  good: { x: 8, y: 6, w: 284, h: 296 },
  dead: { x: 308, y: 6, w: 284, h: 296 },
};
export const BATTERIES: Record<Car, Box> = {
  good: { x: 70, y: 160, w: 180, h: 120 },
  dead: { x: 330, y: 160, w: 180, h: 120 },
};
/** The dead car's engine block, above and to the right of its battery. */
export const ENGINE: Box = { x: 430, y: 26, w: 150, h: 86 };
/** Height of the battery lid, which carries the vent caps. */
const LID = 16;
/** Terminal posts stand on the lid; a clamp bites the top of the post. */
const POST = { w: 28, h: 16 };
const POST_TOP = BATTERIES.good.y - POST.h;

export type PointId = "good+" | "good-" | "dead+" | "dead-" | "ground";
/** Where a clamp can go: the four battery terminals, and the bare metal bolt on the dead car's engine. */
export const POINTS: Record<PointId, Pt> = {
  "good-": { x: 100, y: POST_TOP },
  "good+": { x: 220, y: POST_TOP },
  "dead+": { x: 360, y: POST_TOP },
  "dead-": { x: 480, y: POST_TOP },
  ground: { x: 546, y: 66 },
};
/** Vent caps on each battery's lid: where hydrogen gas can come out. */
export const VENTS: Record<Car, Pt[]> = {
  good: [130, 160, 190].map((x) => ({ x, y: BATTERIES.good.y + LID / 2 })),
  dead: [390, 420, 450].map((x) => ({ x, y: BATTERIES.dead.y + LID / 2 })),
};

export const CLAMP_R = 16;

/* ------------------------------------------------------------------ cables and clamps */

export type Cable = "red" | "black";
export type ClampId = "red-dead" | "red-good" | "black-good" | "black-ground";
export interface Clamp {
  id: ClampId;
  cable: Cable;
  /** Where this clamp goes. */
  to: PointId;
  /** Where it lies, on the ground between the cars, before it's connected and after it's removed. */
  parked: Pt;
  /** Waypoints that shape its way between parked and connected, so it's carried around things
   * rather than across them. */
  via: Pt[];
}
export const CLAMPS: Record<ClampId, Clamp> = {
  "red-dead": { id: "red-dead", cable: "red", to: "dead+", parked: { x: 355, y: 314 }, via: [{ x: 300, y: 225 }] },
  "red-good": { id: "red-good", cable: "red", to: "good+", parked: { x: 245, y: 314 }, via: [{ x: 290, y: 225 }] },
  "black-good": { id: "black-good", cable: "black", to: "good-", parked: { x: 165, y: 336 }, via: [{ x: 40, y: 300 }, { x: 30, y: 170 }] },
  // The long way round: up the far side of the good battery, over the top, down onto the bolt.
  "black-ground": {
    id: "black-ground",
    cable: "black",
    to: "ground",
    parked: { x: 60, y: 336 },
    via: [{ x: 18, y: 250 }, { x: 18, y: 110 }, { x: 60, y: 36 }, { x: 300, y: 22 }],
  },
};
/** The two ends of each cable. */
export const CABLE_ENDS: Record<Cable, [ClampId, ClampId]> = {
  red: ["red-good", "red-dead"],
  black: ["black-good", "black-ground"],
};

/** The order the clamps go on. */
export const CONNECT_ORDER: ClampId[] = ["red-dead", "red-good", "black-good", "black-ground"];
/** The order they come off: exactly the reverse. */
export const REMOVE_ORDER: ClampId[] = [...CONNECT_ORDER].reverse();

/* ------------------------------------------------------------------ steps */

export type StepKind = "ready" | "connect" | "start" | "remove";
export interface Step {
  kind: StepKind;
  /** The clamp that goes on or comes off in this step. */
  clamp?: ClampId;
  title: string;
  text: string;
  /** Seconds, when playing. */
  duration: number;
}

/** Within a connect or remove step: when the clamp starts and stops moving, and when the step has settled. */
export const MOVE = { from: 0.3, to: 1.5 };
export const SETTLED = 2.2;
/** Within the start step: when each car starts, and when the step has settled. */
export const START = { good: 0.5, dead: 4.5, settled: 5.5 };

const CONNECT_TEXT: Record<ClampId, { title: string; text: string }> = {
  "red-dead": {
    title: "Red clamp on the dead battery's +",
    text: "Clamp one red end to the positive (+) terminal of the dead battery. The dead battery comes first: if you started with the good one, the loose red clamp would be live, and touching metal with it could short the good battery.",
  },
  "red-good": {
    title: "Other red clamp on the good battery's +",
    text: "Clamp the other red end to the positive (+) terminal of the good battery. Make sure it grips the terminal and touches nothing else.",
  },
  "black-good": {
    title: "Black clamp on the good battery's −",
    text: "Clamp one black end to the negative (−) terminal of the good battery. Keep the loose black clamp away from the red clamps, and don't let it touch anything yet.",
  },
  "black-ground": {
    title: "Last black clamp on bare metal on the dead car's engine",
    text: "Clamp the last black end to a solid, unpainted metal bolt or bracket on the dead car's engine, away from the battery, not to the dead battery's − terminal. This last connection can make a small spark, and a battery can give off hydrogen gas, which explodes, so the spark has to happen well away from the battery.",
  },
};
const REMOVE_TEXT: Record<ClampId, { title: string; text: string }> = {
  "black-ground": {
    title: "Remove the black clamp from the engine",
    text: "Leave the jumped car running. Take the cables off in exactly the reverse order, starting with the black clamp on the engine.",
  },
  "black-good": {
    title: "Remove the black clamp from the good battery's −",
    text: "Next, the black clamp on the good battery's negative (−) terminal. Keep the black clamps away from the red ones.",
  },
  "red-good": {
    title: "Remove the red clamp from the good battery's +",
    text: "Next, the red clamp on the good battery's positive (+) terminal.",
  },
  "red-dead": {
    title: "Remove the red clamp from the jumped car's +",
    text: "Last, the red clamp on the jumped car's positive (+) terminal. Keep that car running and drive it for at least 20 to 30 minutes to put some charge back in the battery.",
  },
};

export const STEPS: Step[] = [
  {
    kind: "ready",
    title: "Get ready",
    text: "Both cars switched off, parked close but not touching, parking brakes on. Untangle the cables and keep all four clamps apart. Use Next step to go one step at a time, or Play to run through it all.",
    duration: 3,
  },
  ...CONNECT_ORDER.map((id): Step => ({ kind: "connect", clamp: id, ...CONNECT_TEXT[id], duration: 5 })),
  {
    kind: "start",
    title: "Start the good car, then the dead one",
    text: "Start the good car and let it run for a few minutes. Then start the dead car. If it only clicks or turns over slowly, let the good car run a few minutes more before you try again.",
    duration: 8,
  },
  ...REMOVE_ORDER.map((id): Step => ({ kind: "remove", clamp: id, ...REMOVE_TEXT[id], duration: 5 })),
];

/** Index of the step that starts the cars. */
export const START_STEP = STEPS.findIndex((s) => s.kind === "start");
/** When each step begins, in seconds of animation time. */
export const STEP_STARTS: number[] = STEPS.reduce<number[]>((a, _s, i) => [...a, i ? a[i - 1] + STEPS[i - 1].duration : 0], []);
export const TOTAL = STEP_STARTS[STEPS.length - 1] + STEPS[STEPS.length - 1].duration;

/** The step showing at time t, and how far into it we are (seconds). */
export function stepAt(t: number): { index: number; local: number } {
  const tt = clamp(t, 0, TOTAL);
  let index = 0;
  for (let i = 0; i < STEPS.length; i++) if (STEP_STARTS[i] <= tt) index = i;
  return { index, local: tt - STEP_STARTS[index] };
}

/** The moment step i has settled: its clamp is in place, or both cars are running. Back and Next stop here. */
export function settledTime(i: number): number {
  const s = STEPS[i];
  const local = s.kind === "ready" ? 0 : s.kind === "start" ? START.settled : SETTLED;
  return STEP_STARTS[i] + local;
}

/** What the live region reads out when step i comes up. */
export function announcement(i: number): string {
  const s = STEPS[i];
  return i === 0 ? `${s.title}. ${s.text}` : `Step ${i} of ${STEPS.length - 1}: ${s.title}. ${s.text}`;
}
export const readout = (i: number) => (i === 0 ? "Get ready" : `Step ${i} of ${STEPS.length - 1}`);

/* ------------------------------------------------------------------ the frame at time t */

const moveFraction = (local: number) => easeInOut(clamp((local - MOVE.from) / (MOVE.to - MOVE.from)));

/** How far clamp id is along its way from parked (0) to connected (1) at step index, local time. */
export function clampProgress(id: ClampId, index: number, local: number): number {
  const on = 1 + CONNECT_ORDER.indexOf(id);
  const off = START_STEP + 1 + REMOVE_ORDER.indexOf(id);
  if (index < on || index > off) return 0;
  if (index === on) return moveFraction(local);
  if (index === off) return 1 - moveFraction(local);
  return 1;
}

const quad = (a: Pt, c: Pt, b: Pt, u: number): Pt => ({
  x: (1 - u) ** 2 * a.x + 2 * u * (1 - u) * c.x + u * u * b.x,
  y: (1 - u) ** 2 * a.y + 2 * u * (1 - u) * c.y + u * u * b.y,
});
const cubic = (p: Pt[], u: number): Pt => {
  const v = 1 - u;
  const w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u];
  return { x: w.reduce((s, k, i) => s + k * p[i].x, 0), y: w.reduce((s, k, i) => s + k * p[i].y, 0) };
};

const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
/**
 * A smooth curve from the first point to the last, shaped by the ones between: a chain of
 * quadratic Béziers joined at the midpoints (a quadratic B-spline with clamped ends).
 */
export function along(pts: Pt[], u: number): Pt {
  if (pts.length === 2) return { x: lerp(pts[0].x, pts[1].x, u), y: lerp(pts[0].y, pts[1].y, u) };
  const segs = pts.length - 2, s = clamp(u) * segs, i = Math.min(segs - 1, Math.floor(s));
  const a = i === 0 ? pts[0] : mid(pts[i], pts[i + 1]);
  const b = i === segs - 1 ? pts[pts.length - 1] : mid(pts[i + 1], pts[i + 2]);
  return quad(a, pts[i + 1], b, s - i);
}

/** Where clamp id is when it's a fraction p of the way to its point. */
export const clampPosition = (id: ClampId, p: number): Pt => {
  const c = CLAMPS[id];
  return along([c.parked, ...c.via, POINTS[c.to]], p);
};

/**
 * A cable's curve (cubic Bézier control points) between its two clamps. A connected clamp
 * leaves its terminal upward; a parked one lies on the ground, so its cable leaves it downward;
 * a clamp on its way is carried, so its cable is lifted clear of the batteries.
 */
export function cableCurve(cable: Cable, progress: Record<ClampId, number>): Pt[] {
  const [a, b] = CABLE_ENDS[cable];
  const control = (p: number, at: Pt): Pt => {
    const pickedUp = clamp(p / 0.15), settling = clamp((p - 0.85) / 0.15);
    return { x: at.x, y: lerp(lerp(at.y + 18, Math.max(16, at.y - 80), pickedUp), Math.max(16, at.y - 60), settling) };
  };
  const pa = clampPosition(a, progress[a]), pb = clampPosition(b, progress[b]);
  return [pa, control(progress[a], pa), control(progress[b], pb), pb];
}
const curvePath = (p: Pt[]) => `M${n(p[0].x)} ${n(p[0].y)}C${n(p[1].x)} ${n(p[1].y)} ${n(p[2].x)} ${n(p[2].y)} ${n(p[3].x)} ${n(p[3].y)}`;

/** Little dots of current along the cables. */
export const FLOW_DOTS = 3;
/** Where each clamp's number badge sits once it's connected. */
const BADGE_AT: Record<ClampId, Pt> = {
  "red-dead": { x: 391, y: 114 },
  "red-good": { x: 189, y: 114 },
  "black-good": { x: 69, y: 114 },
  "black-ground": { x: 556, y: 136 },
};

export interface Frame {
  index: number;
  local: number;
  step: Step;
  /** 0 parked … 1 connected, per clamp. */
  progress: Record<ClampId, number>;
  clamps: Record<ClampId, Pt>;
  cables: Record<Cable, string>;
  /** The highlight around the point being worked on: the next connection, or the clamp coming off. */
  ring: { x: number; y: number; r: number; mode: "connect" | "remove" } | null;
  /** All four clamps on: current can flow. */
  circuit: boolean;
  /** The spark where the circuit closes, at the ground point (scale 0 = none). */
  spark: { x: number; y: number; scale: number };
  /** Hydrogen around the dead battery's vents, shown at the last connection (opacity 0 … 1). */
  haze: number;
  /** Mark the dead battery's − terminal as the wrong place for the last clamp. */
  notHere: boolean;
  running: Record<Car, boolean>;
  /** The dead car's engine shakes a little once it runs. */
  shake: number;
  /** Current along the cables: red from the good + to the dead +, black from the ground back to the good −. */
  flow: { x: number; y: number; on: boolean }[];
  badges: { n: number; x: number; y: number; on: boolean }[];
}

export function frame(t: number): Frame {
  const tt = clamp(t, 0, TOTAL);
  const { index, local } = stepAt(tt);
  const step = STEPS[index];
  const progress = Object.fromEntries(CONNECT_ORDER.map((id) => [id, clampProgress(id, index, local)])) as Record<ClampId, number>;
  const clamps = Object.fromEntries(CONNECT_ORDER.map((id) => [id, clampPosition(id, progress[id])])) as Record<ClampId, Pt>;
  const curves = { red: cableCurve("red", progress), black: cableCurve("black", progress) };
  const circuit = CONNECT_ORDER.every((id) => progress[id] >= 1);

  let ring: Frame["ring"] = null;
  if (step.clamp && (step.kind === "connect" || step.kind === "remove")) {
    const p = POINTS[CLAMPS[step.clamp].to];
    const settled = step.kind === "connect" ? progress[step.clamp] >= 1 : progress[step.clamp] <= 0;
    ring = { x: p.x, y: p.y, r: settled ? 24 : 25 + 3 * Math.sin(local * 6), mode: step.kind };
  }

  const lastOn = CONNECT_ORDER[CONNECT_ORDER.length - 1];
  const sparking = step.kind === "connect" && step.clamp === lastOn && progress[lastOn] >= 1;
  const sinceSpark = local - MOVE.to;
  const spark = { ...POINTS.ground, scale: sparking ? (sinceSpark < 0.4 ? 1.3 : 1) : 0 };
  const haze = step.kind === "connect" && step.clamp === lastOn ? clamp(local / 0.6) : 0;

  const running = {
    good: index > START_STEP || (index === START_STEP && local >= START.good),
    dead: index > START_STEP || (index === START_STEP && local >= START.dead),
  };

  const flow: Frame["flow"] = [];
  for (const cable of ["red", "black"] as Cable[]) {
    for (let k = 0; k < FLOW_DOTS; k++) {
      const u = (k / FLOW_DOTS + tt * 0.4) % 1;
      // Red runs from the good + (end a) to the dead + (end b); black from the ground (end b) back to the good − (end a).
      const p = cubic(curves[cable], cable === "red" ? u : 1 - u);
      flow.push({ x: p.x, y: p.y, on: circuit });
    }
  }

  return {
    index,
    local,
    step,
    progress,
    clamps,
    cables: { red: curvePath(curves.red), black: curvePath(curves.black) },
    ring,
    circuit,
    spark,
    haze,
    notHere: step.kind === "connect" && step.clamp === lastOn,
    running,
    shake: running.dead ? 1.2 * Math.sin(tt * 47) : 0,
    flow,
    badges: CONNECT_ORDER.map((id, i) => ({ n: i + 1, ...BADGE_AT[id], on: progress[id] >= 1 })),
  };
}

/* ------------------------------------------------------------------ drawing */

/** An engine bay: an outline open at the bottom. */
const bay = (b: Box, r = 14) =>
  `<path class="bay" d="M${b.x} ${b.y + b.h}V${b.y + r}Q${b.x} ${b.y} ${b.x + r} ${b.y}H${b.x + b.w - r}Q${b.x + b.w} ${b.y} ${b.x + b.w} ${b.y + r}V${b.y + b.h}"/>`;
const rect = (b: Box, cls: string, rx = 0) => `<rect class="${cls}" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${rx}"/>`;
const vis = (on: boolean) => (on ? "visible" : "hidden");
const star = (outer: number, inner: number, points = 8) =>
  Array.from({ length: points * 2 }, (_, i) => {
    const r = i % 2 ? inner : outer, a = (Math.PI * i) / points - Math.PI / 2;
    return `${n(r * Math.cos(a))},${n(r * Math.sin(a))}`;
  }).join(" ");
const hexagon = (c: Pt, r: number) =>
  Array.from({ length: 6 }, (_, i) => `${n(c.x + r * Math.cos((Math.PI * i) / 3))},${n(c.y + r * Math.sin((Math.PI * i) / 3))}`).join(" ");

export const carLabel = (car: Car, running: boolean) => `${car === "good" ? "Good car" : "Dead car"}${running ? ": running" : ""}`;
export const sparkTransform = (s: Frame["spark"]) => `translate(${n(s.x)} ${n(s.y)}) scale(${n(s.scale)})`;
export const clampTransform = (p: Pt) => `translate(${n(p.x)} ${n(p.y)})`;
export const engineTransform = (shake: number) => `translate(${n(shake)} 0)`;

function battery(car: Car): string {
  const b = BATTERIES[car];
  const [left, right] = car === "good" ? (["-", "+"] as const) : (["+", "-"] as const);
  const posts = [left, right].map((sign) => {
    const p = POINTS[`${car}${sign}` as PointId];
    return `<rect class="post" x="${p.x - POST.w / 2}" y="${p.y}" width="${POST.w}" height="${POST.h + 2}" rx="3"/>` +
      `<text class="sign" x="${p.x}" y="${b.y + 66}" text-anchor="middle">${sign === "+" ? "+" : "−"}</text>`;
  });
  const vents = VENTS[car].map((v) => `<circle class="vent" cx="${v.x}" cy="${v.y}" r="5"/>`).join("");
  return `<g class="battery">${rect(b, "case", 8)}${rect({ x: b.x, y: b.y, w: b.w, h: LID }, "lid", 4)}${vents}${posts.join("")}</g>`;
}

function engine(shake: number): string {
  const e = ENGINE;
  const heads = [0, 1, 2].map((i) => rect({ x: e.x + 12 + i * 44, y: e.y - 12, w: 38, h: 16 }, "engine-head", 4)).join("");
  return `<g class="engine" data-part="engine" transform="${engineTransform(shake)}">${heads}${rect(e, "engine-block", 10)}` +
    `<text class="ix-label engine-label" x="${e.x + 14}" y="${e.y + e.h - 14}">Engine</text>` +
    `<polygon class="bolt" points="${hexagon(POINTS.ground, 11)}"/><circle class="bolt-hole" cx="${POINTS.ground.x}" cy="${POINTS.ground.y}" r="4"/></g>`;
}

/** Every element the component updates each frame, by its data-part. */
export const DATA_PARTS = [
  "label-good",
  "label-dead",
  "engine",
  "haze",
  "not-here",
  "cable-red",
  "cable-black",
  ...Array.from({ length: 2 * FLOW_DOTS }, (_, i) => `flow-${i}`),
  "ring",
  ...CONNECT_ORDER.map((id) => `clamp-${id}`),
  "spark",
  ...CONNECT_ORDER.map((_, i) => `badge-${i + 1}`),
];

/** The inside of the SVG for frame f: every element the component updates carries a data-part. */
export function sceneMarkup(f: Frame): string {
  const d = POINTS["dead-"];
  const parts = [
    bay(BAYS.good),
    bay(BAYS.dead),
    `<text class="ix-label car-label" data-part="label-good" x="${BAYS.good.x + BAYS.good.w / 2}" y="386" text-anchor="middle">${carLabel("good", f.running.good)}</text>`,
    `<text class="ix-label car-label" data-part="label-dead" x="${BAYS.dead.x + BAYS.dead.w / 2}" y="386" text-anchor="middle">${carLabel("dead", f.running.dead)}</text>`,
    engine(f.shake),
    battery("good"),
    battery("dead"),
    `<ellipse class="haze" data-part="haze" cx="420" cy="156" rx="116" ry="40" opacity="${n(f.haze)}"/>`,
    `<g class="not-here" data-part="not-here" visibility="${vis(f.notHere)}"><circle cx="${d.x}" cy="${d.y + 6}" r="20"/><line x1="${d.x - 14}" y1="${d.y + 20}" x2="${d.x + 14}" y2="${d.y - 8}"/></g>`,
    `<path class="cable red" data-part="cable-red" d="${f.cables.red}"/>`,
    `<path class="cable black" data-part="cable-black" d="${f.cables.black}"/>`,
    ...f.flow.map((p, i) => `<circle class="flow" data-part="flow-${i}" cx="${n(p.x)}" cy="${n(p.y)}" r="5" visibility="${vis(p.on)}"/>`),
    `<circle class="ring ${f.ring?.mode ?? ""}" data-part="ring" cx="${n(f.ring?.x ?? 0)}" cy="${n(f.ring?.y ?? 0)}" r="${n(f.ring?.r ?? 24)}" visibility="${vis(!!f.ring)}"/>`,
    ...CONNECT_ORDER.map((id) => {
      const c = CLAMPS[id];
      return `<g class="clamp ${c.cable}" data-part="clamp-${id}" transform="${clampTransform(f.clamps[id])}"><circle r="${CLAMP_R}"/><text y="9" text-anchor="middle">${c.cable === "red" ? "+" : "−"}</text></g>`;
    }),
    `<g class="spark" data-part="spark" transform="${sparkTransform(f.spark)}" visibility="${vis(f.spark.scale > 0)}"><polygon points="${star(22, 8)}"/></g>`,
    ...f.badges.map((b) => `<g class="badge" data-part="badge-${b.n}" transform="translate(${b.x} ${b.y})" visibility="${vis(b.on)}"><circle r="15"/><text y="8" text-anchor="middle">${b.n}</text></g>`),
  ];
  return parts.join("");
}

/**
 * The scene's stylesheet: colours for each class, as CSS. The component passes the --ix-* tokens
 * and scopes the rules to its root; the preview passes their light-mode values.
 */
export function sceneStyle(c: Record<string, string>, { scope = "", font = "sans-serif" } = {}): string {
  const rules: [string, string][] = [
    [".bay", `fill:none;stroke:${c["metal-2"]};stroke-width:2`],
    [".ix-label", `font:600 24px ${font};fill:${c.text}`],
    [".engine-label", "font-size:22px"],
    [".case", `fill:${c["metal-3"]};stroke:${c.line};stroke-width:2`],
    [".lid", `fill:${c["metal-2"]};stroke:${c.line};stroke-width:2`],
    [".vent", `fill:${c["metal-3"]};stroke:${c.line};stroke-width:1.5`],
    [".post", `fill:${c.metal};stroke:${c.line};stroke-width:2`],
    [".sign", `font:700 40px ${font};fill:${c.bg}`],
    [".engine-block,.engine-head", `fill:${c["metal-2"]};stroke:${c.line};stroke-width:2`],
    [".bolt", `fill:${c.metal};stroke:${c.line};stroke-width:2`],
    [".bolt-hole", `fill:${c["metal-3"]}`],
    [".haze", `fill:${c.intake};fill-opacity:.25;stroke:${c.intake};stroke-width:2;stroke-dasharray:6 6`],
    [".not-here", `fill:none;stroke:${c.text};stroke-width:4`],
    [".cable", "fill:none;stroke-width:7;stroke-linecap:round"],
    [".cable.red", `stroke:${c.highlight}`],
    [".cable.black", `stroke:${c.line}`],
    [".flow", `fill:${c.energy};stroke:${c.bg};stroke-width:2`],
    [".ring", `fill:none;stroke:${c.energy};stroke-width:4`],
    [".ring.remove", "stroke-dasharray:7 5"],
    [".clamp circle", `stroke:${c.bg};stroke-width:2.5`],
    [".clamp.red circle", `fill:${c.highlight}`],
    [".clamp.black circle", `fill:${c.line}`],
    [".clamp text", `font:700 28px ${font};fill:${c.bg}`],
    [".spark polygon", `fill:${c.compress};stroke:${c.burn};stroke-width:2.5;stroke-linejoin:round`],
    [".badge circle", `fill:${c.text}`],
    [".badge text", `font:700 22px ${font};fill:${c.bg}`],
  ];
  const scoped = (sel: string) => sel.split(",").map((x) => (scope ? `${scope} ${x}` : x)).join(",");
  return rules.map(([sel, body]) => `${scoped(sel)}{${body}}`).join("\n");
}

/** The same stylesheet in --ix-* tokens, so it follows light and dark mode. */
export const TOKENS: Record<string, string> = Object.fromEntries(
  ["line", "metal", "metal-2", "metal-3", "bg", "intake", "compress", "burn", "exhaust", "energy", "highlight", "text"].map((k) => [k, `var(--ix-${k})`]),
);

/** The --ix-* light-mode values from global.css, for previews rendered outside the browser. */
export const LIGHT: Record<string, string> = {
  line: "#1b1b1b",
  metal: "#c9c4b8",
  "metal-2": "#a39d90",
  "metal-3": "#6f6a60",
  bg: "#ece6d6",
  intake: "#3b82c4",
  compress: "#e0a800",
  burn: "#e8590c",
  exhaust: "#8a8580",
  energy: "#2b8a3e",
  highlight: "#d9480f",
  text: "#1b1b1b",
};

/** A whole SVG document of the scene at time t, with colours inlined: render it with sharp to look at it. */
export function previewSvg(t: number): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W * 2}" height="${H * 2}">` +
    `<style>${sceneStyle(LIGHT)}</style><rect width="${W}" height="${H}" fill="${LIGHT.bg}"/>${sceneMarkup(frame(t))}</svg>`;
}
