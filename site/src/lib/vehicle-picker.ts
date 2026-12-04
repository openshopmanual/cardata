/**
 * The Year → Make → Model picker, on the home page and in a procedure's "Your vehicle" panel.
 * Browser-only. Rows come from pickerRows() in data.ts: inlined on the home page, fetched from
 * picker.json elsewhere.
 */
import type { MyVehicle } from "./my-vehicle";

/** [make, model, generation name, first year, last year, page id, has a manual (1/0)] */
export type PickerRow = [make: string, model: string, gen: string, from: number, to: number, page: string, manual: 0 | 1];

export interface PickerElements {
  year: HTMLSelectElement;
  make: HTMLSelectElement;
  model: HTMLSelectElement;
  go: HTMLButtonElement;
}

export interface Picker {
  /** The chosen row and year, once a model is picked. */
  selected(): { row: PickerRow; year?: number } | undefined;
  /** The choice as a MyVehicle. */
  vehicle(): MyVehicle | undefined;
}

export function mountPicker(
  els: PickerElements,
  rows: PickerRow[],
  opts: { goLabel?: (row: PickerRow) => string; initial?: MyVehicle | null } = {},
): Picker {
  const { year: y, make: m, model: md, go } = els;
  const reset = (sel: HTMLSelectElement, placeholder: string) => {
    sel.replaceChildren(new Option(placeholder, ""));
    sel.disabled = true;
  };
  const inYear = () => rows.filter((v) => !y.value || (+y.value >= v[3] && +y.value <= v[4]));
  // Option values index into rows: two entries can share a page (a vehicle sold under two names).
  const rowOf = (value: string) => (value === "" ? undefined : rows[+value]);
  const update = () => {
    const v = rowOf(md.value);
    go.disabled = !v;
    if (v && opts.goLabel) go.textContent = opts.goLabel(v);
  };
  const fillMakes = () => {
    reset(m, "Select make");
    for (const make of [...new Set(inYear().map((v) => v[0]))].sort((a, b) => a.localeCompare(b))) m.add(new Option(make, make));
    m.disabled = m.options.length === 1;
    reset(md, "Select model");
    update();
  };
  const fillModels = () => {
    reset(md, "Select model");
    const list = inYear()
      .filter((v) => v[0] === m.value)
      .sort((a, b) => a[1].localeCompare(b[1]) || a[3] - b[3]);
    // Manuals first; the rest open a page with recalls and the general procedures.
    const groups = [["Manuals", list.filter((v) => v[6])], ["No manual yet", list.filter((v) => !v[6])]] as const;
    for (const [label, group] of groups) {
      if (!group.length) continue;
      const parent = groups.every(([, l]) => l.length) ? md.appendChild(Object.assign(document.createElement("optgroup"), { label })) : md;
      for (const v of group) parent.append(new Option(`${v[1]} — ${v[2]}`, String(rows.indexOf(v))));
    }
    md.disabled = !list.length;
    if (list.length === 1) md.value = String(rows.indexOf(list[0]));
    update();
  };
  y.addEventListener("change", fillMakes);
  m.addEventListener("change", fillModels);
  md.addEventListener("change", update);

  // Start from the remembered vehicle, if it's in the list.
  const start = opts.initial;
  if (start) {
    const row = rows.find((r) => r[5] === start.id && r[0] === start.make && r[1] === start.model) ?? rows.find((r) => r[5] === start.id);
    if (row) {
      const yr = start.year ?? row[4];
      if ([...y.options].some((o) => o.value === String(yr))) y.value = String(yr);
      fillMakes();
      m.value = row[0];
      fillModels();
      md.value = String(rows.indexOf(row));
      update();
    }
  }

  const selected = () => {
    const row = rowOf(md.value);
    return row ? { row, year: y.value ? +y.value : undefined } : undefined;
  };
  return {
    selected,
    vehicle() {
      const s = selected();
      return s && { id: s.row[5], make: s.row[0], model: s.row[1], generation: s.row[2], year: s.year };
    },
  };
}
