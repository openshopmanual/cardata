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
/** The old per-procedure filter's key; superseded. */
const OLD_KEY = "cardata:vehicle";
const EVENT = "cardata:my-vehicle";

export function getMyVehicle(): MyVehicle | null {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "null");
    return v && typeof v.id === "string" ? (v as MyVehicle) : null;
  } catch {
    return null;
  }
}

export function setMyVehicle(v: MyVehicle | null): void {
  try {
    if (v) localStorage.setItem(KEY, JSON.stringify(v));
    else localStorage.removeItem(KEY);
    localStorage.removeItem(OLD_KEY);
  } catch {
    // Storage blocked (private mode): the choice lasts for this page only.
  }
  window.dispatchEvent(new CustomEvent(EVENT));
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
