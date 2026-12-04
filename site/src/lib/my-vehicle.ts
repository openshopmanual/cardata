/**
 * The reader's own vehicle, remembered in this browser (localStorage) and nowhere else. It is set
 * from the Year/Make/Model picker, a VIN decode or a vehicle page. Procedure pages then add that
 * vehicle's specs, notes and links to the general steps (ForMyVehicle.astro).
 * Browser-only: import it from <script> tags.
 */
export interface MyVehicle {
  /** Generation page id, e.g. honda/civic/10th-gen. */
  id: string;
  make: string;
  model: string;
  /** Generation name, e.g. "10th generation (FC/FK)". */
  generation: string;
  /** The model year, when the reader gave one. */
  year?: number;
}

const KEY = "cardata:my-vehicle";
/** The old per-procedure filter's key, which held only a vehicle id: see migrateOldVehicle. */
const OLD_KEY = "cardata:vehicle";
const EVENT = "cardata:my-vehicle";

/** The last choice made on this page, for browsers that block storage: it lasts until the page closes. */
let memory: MyVehicle | null = null;

export function getMyVehicle(): MyVehicle | null {
  let raw: string | null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return memory; // storage blocked
  }
  try {
    const v = JSON.parse(raw ?? "null");
    return v && typeof v.id === "string" ? (v as MyVehicle) : null;
  } catch {
    return null; // not ours, or damaged
  }
}

export function setMyVehicle(v: MyVehicle | null): void {
  memory = v;
  try {
    if (v) localStorage.setItem(KEY, JSON.stringify(v));
    else localStorage.removeItem(KEY);
    localStorage.removeItem(OLD_KEY);
  } catch {
    // Storage blocked (some private modes): getMyVehicle falls back to `memory`.
  }
  window.dispatchEvent(new CustomEvent(EVENT));
}

/**
 * Carries over a vehicle chosen in the old per-procedure filter, which kept only its id. Its name
 * comes from the vehicle's JSON (`api` is the api/v1/vehicle/ folder). The old key is dropped once
 * the vehicle is found or known to be gone; after a network error it is tried again next time.
 */
export async function migrateOldVehicle(api: string): Promise<void> {
  let id: string | null;
  try {
    id = localStorage.getItem(OLD_KEY);
    if (!id) return;
    if (localStorage.getItem(KEY)) return void localStorage.removeItem(OLD_KEY);
  } catch {
    return;
  }
  const res = await fetch(`${api}${id}.json`).catch(() => null);
  if (!res || (!res.ok && res.status !== 404)) return;
  if (res.status === 404) return void localStorage.removeItem(OLD_KEY);
  const d = (await res.json().catch(() => null)) as { id: string; make: string; model: string; generation: string } | null;
  if (!d) return;
  if (getMyVehicle()) return void localStorage.removeItem(OLD_KEY); // chosen meanwhile
  setMyVehicle({ id: d.id, make: d.make, model: d.model, generation: d.generation });
}

/** Calls back when the vehicle changes, on this page or in another tab. */
export function onMyVehicleChange(callback: () => void): void {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) callback();
  });
}

/** "2019 Honda Civic", or "Honda Civic" without a year. */
export const shortName = (v: Pick<MyVehicle, "make" | "model" | "year">) => [v.year, v.make, v.model].filter(Boolean).join(" ");
