/**
 * NHTSA public APIs (US DOT, public domain, no key required):
 *   vPIC VIN decoding     https://vpic.nhtsa.dot.gov/api/
 *   Recalls & complaints  https://api.nhtsa.gov/
 */

const TIMEOUT_MS = 20_000;

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "cardata-mcp-server" },
      signal: AbortSignal.any([signal, AbortSignal.timeout(TIMEOUT_MS)]),
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "TimeoutError") {
      throw new Error("NHTSA did not respond within 20 seconds. Try again in a minute.");
    }
    throw new Error(`Could not reach NHTSA: ${(error as Error).message}`);
  }
  if (res.status === 429) throw new Error("NHTSA rate limit reached. Wait a minute before trying again.");
  if (!res.ok) throw new Error(`NHTSA returned HTTP ${res.status}. The service may be down; try again later.`);
  return (await res.json()) as T;
}

export interface DecodedVin {
  vin: string;
  year?: number;
  make?: string;
  model?: string;
  trim?: string;
  series?: string;
  body?: string;
  engine?: { displacement_l?: number; cylinders?: number; model?: string; fuel?: string; turbo?: boolean };
  transmission?: string;
  drive?: string;
  plant?: string;
  vehicle_type?: string;
  decoder_note?: string;
}

const VIN_RE = /^[A-HJ-NPR-Z0-9]{17}$/;

export function normalizeVin(vin: string): string {
  const v = vin.trim().toUpperCase();
  if (!VIN_RE.test(v)) {
    throw new Error("A VIN is exactly 17 letters and digits and never contains I, O or Q. Check the VIN and try again.");
  }
  return v;
}

export async function decodeVin(vinInput: string, signal: AbortSignal): Promise<DecodedVin> {
  const vin = normalizeVin(vinInput);
  const json = await getJson<{ Results: Record<string, string>[] }>(
    `https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${vin}?format=json`,
    signal,
  );
  const r = json.Results?.[0] ?? {};
  const s = (k: string) => (r[k] && r[k].trim() ? r[k].trim() : undefined);
  const n = (k: string) => (s(k) ? Number(s(k)) : undefined);
  if (!s("Make")) {
    throw new Error(`NHTSA could not decode VIN ${vin}: ${s("ErrorText") ?? "no match"}. Check for typos.`);
  }
  return {
    vin,
    year: n("ModelYear"),
    make: s("Make"),
    model: s("Model"),
    trim: s("Trim"),
    series: s("Series"),
    body: s("BodyClass"),
    engine: {
      displacement_l: n("DisplacementL") !== undefined ? Math.round(n("DisplacementL")! * 10) / 10 : undefined,
      cylinders: n("EngineCylinders"),
      model: s("EngineModel"),
      fuel: s("FuelTypePrimary"),
      turbo: s("Turbo") ? s("Turbo") === "Yes" : undefined,
    },
    transmission: [s("TransmissionSpeeds") && `${s("TransmissionSpeeds")}-speed`, s("TransmissionStyle")].filter(Boolean).join(" ") || undefined,
    drive: s("DriveType"),
    plant: [s("PlantCity"), s("PlantState"), s("PlantCountry")].filter(Boolean).join(", ") || undefined,
    vehicle_type: s("VehicleType"),
    decoder_note: s("ErrorCode") && s("ErrorCode") !== "0" ? s("ErrorText") : undefined,
  };
}

export interface Recall {
  campaign: string;
  date?: string;
  component?: string;
  summary?: string;
  consequence?: string;
  remedy?: string;
  park_it?: boolean;
  park_outside?: boolean;
}

export async function getRecalls(make: string, model: string, year: number, signal: AbortSignal): Promise<Recall[]> {
  const q = new URLSearchParams({ make, model, modelYear: String(year) });
  const json = await getJson<{ results?: Record<string, unknown>[] }>(`https://api.nhtsa.gov/recalls/recallsByVehicle?${q}`, signal);
  return (json.results ?? []).map((r) => ({
    campaign: String(r.NHTSACampaignNumber ?? ""),
    date: r.ReportReceivedDate as string | undefined,
    component: r.Component as string | undefined,
    summary: r.Summary as string | undefined,
    consequence: r.Consequence as string | undefined,
    remedy: r.Remedy as string | undefined,
    park_it: r.parkIt as boolean | undefined,
    park_outside: r.parkOutSide as boolean | undefined,
  }));
}

export interface ComplaintSummary {
  total: number;
  by_component: { component: string; count: number }[];
  recent: { date?: string; components?: string; summary?: string; crash?: boolean; fire?: boolean; mileage?: number }[];
}

export async function getComplaints(
  make: string,
  model: string,
  year: number,
  opts: { component?: string; recent: number },
  signal: AbortSignal,
): Promise<ComplaintSummary> {
  const q = new URLSearchParams({ make, model, modelYear: String(year) });
  const json = await getJson<{ results?: Record<string, unknown>[] }>(`https://api.nhtsa.gov/complaints/complaintsByVehicle?${q}`, signal);
  let list = json.results ?? [];
  const counts = new Map<string, number>();
  for (const c of list) {
    for (const comp of String(c.components ?? "UNKNOWN").split(",").map((s) => s.trim()).filter(Boolean)) {
      counts.set(comp, (counts.get(comp) ?? 0) + 1);
    }
  }
  if (opts.component) {
    const needle = opts.component.toLowerCase();
    list = list.filter((c) => String(c.components ?? "").toLowerCase().includes(needle));
  }
  const parseDate = (d: unknown) => {
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(d ?? ""));
    return m ? Date.parse(`${m[3]}-${m[1]}-${m[2]}`) : 0;
  };
  const recent = [...list]
    .sort((a, b) => parseDate(b.dateComplaintFiled) - parseDate(a.dateComplaintFiled))
    .slice(0, opts.recent)
    .map((c) => ({
      date: c.dateComplaintFiled as string | undefined,
      components: c.components as string | undefined,
      summary: c.summary as string | undefined,
      crash: c.crash as boolean | undefined,
      fire: c.fire as boolean | undefined,
    }));
  return {
    total: json.results?.length ?? 0,
    by_component: [...counts].sort((a, b) => b[1] - a[1]).map(([component, count]) => ({ component, count })),
    recent,
  };
}
