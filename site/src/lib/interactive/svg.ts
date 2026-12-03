/** Small helpers for drawing animation frames as SVG. Pure functions: usable in tests and node. */
export type Pt = { x: number; y: number };

/** Round for SVG attributes: shorter markup, and stable snapshots in tests. */
export const n = (v: number) => Math.round(v * 100) / 100;

export const polar = (c: Pt, r: number, angle: number): Pt => ({ x: c.x + r * Math.cos(angle), y: c.y + r * Math.sin(angle) });

export const rotate = (p: Pt, angle: number, o: Pt = { x: 0, y: 0 }): Pt => {
  const c = Math.cos(angle), s = Math.sin(angle);
  return { x: o.x + (p.x - o.x) * c - (p.y - o.y) * s, y: o.y + (p.x - o.x) * s + (p.y - o.y) * c };
};

/** "M x y L x y …", closed with Z unless told otherwise. */
export const pathOf = (pts: Pt[], closed = true) => pts.map((p, i) => `${i ? "L" : "M"}${n(p.x)} ${n(p.y)}`).join("") + (closed ? "Z" : "");

/** Area of a simple polygon (shoelace). Positive when the points run counter-clockwise in math axes. */
export const area = (pts: Pt[]) => pts.reduce((a, p, i) => { const q = pts[(i + 1) % pts.length]; return a + p.x * q.y - q.x * p.y; }, 0) / 2;

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
/** Angle wrapped into [0, 2π). */
export const wrap = (a: number) => ((a % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
