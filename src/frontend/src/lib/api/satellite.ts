// ── satellite.ts — Multi-source satellite + soil data ────────────────────────
// Sources: SoilGrids (free) → OpenLandMap (free) → NASA POWER (free) → Sentinel Hub → Farmonaut

const FARMONAUT_KEY_STORAGE = "FARMONAUT_API_KEY";

export type HealthScore = "Poor" | "Fair" | "Good" | "Excellent";

export interface NdviResult {
  ndvi: number; // 0.0 – 1.0
  healthScore: HealthScore;
  soilPh: number;
  soilMoisture: number; // % volumetric
  nitrogen: number; // g/kg
  cropStressIndex: number; // 0–1
  irrigationNeed: number; // 0–100
  trend: number[]; // 30 entries
  recommendations: string[];
  sourceApi: string;
  /** @deprecated alias for sourceApi */
  source?: string;
  cachedAt: number;
  /** @deprecated alias for cachedAt */
  fetchedAt?: number;
  error?: string;
}

// ── Key helpers ───────────────────────────────────────────────────────────────
export function getFarmonautKey(): string | null {
  try {
    return localStorage.getItem(FARMONAUT_KEY_STORAGE);
  } catch {
    return null;
  }
}
export function setFarmonautKey(key: string): void {
  try {
    localStorage.setItem(FARMONAUT_KEY_STORAGE, key);
  } catch {
    /* ignore */
  }
}

// ── Health score ──────────────────────────────────────────────────────────────
export function ndviToHealthScore(ndvi: number): HealthScore {
  if (ndvi >= 0.65) return "Excellent";
  if (ndvi >= 0.45) return "Good";
  if (ndvi >= 0.25) return "Fair";
  return "Poor";
}

export function ndviToIrrigationNeed(
  ndvi: number,
  soilMoisture: number,
): number {
  const stressScore = (1 - ndvi) * 60 + Math.max(0, 40 - soilMoisture) * 0.5;
  return Math.min(100, Math.max(0, Math.round(stressScore)));
}

/** Generate a synthetic 30-day NDVI sparkline */
function generateNdviTrend(currentNdvi: number): number[] {
  const trend: number[] = [];
  let v = Math.max(0.05, currentNdvi - 0.12);
  for (let i = 0; i < 30; i++) {
    v = Math.min(0.9, Math.max(0.05, v + (Math.random() - 0.45) * 0.03));
    trend.push(Math.round(v * 100) / 100);
  }
  trend[29] = currentNdvi;
  return trend;
}

/** Build farm recommendations based on NDVI + soil data */
function buildRecommendations(
  ndvi: number,
  soilPh: number,
  soilMoisture: number,
  nitrogen: number,
): string[] {
  const recs: string[] = [];
  if (ndvi < 0.3) recs.push("Crop stress detected — inspect field immediately");
  if (ndvi < 0.45) recs.push("Consider foliar spray of micronutrients");
  if (soilMoisture < 25)
    recs.push("Low soil moisture — irrigate within 2 days");
  if (soilMoisture > 75)
    recs.push("High moisture — check drainage, delay irrigation");
  if (soilPh < 5.5)
    recs.push(
      "Acidic soil (pH<5.5) — apply agricultural lime (2-4 quintal/acre)",
    );
  if (soilPh > 8.0)
    recs.push("Alkaline soil (pH>8) — apply gypsum (8-10 quintal/acre)");
  if (nitrogen < 1.5)
    recs.push("Low nitrogen — apply Urea 10kg/acre or vermicompost");
  if (recs.length === 0)
    recs.push("Crop health looks good. Maintain regular monitoring.");
  return recs;
}

// ── Source 1: SoilGrids (free, no key) ───────────────────────────────────────
interface SoilGridsResponse {
  properties?: {
    layers?: Array<{
      name?: string;
      depths?: Array<{ values?: { mean?: number } }>;
    }>;
  };
}

async function fetchSoilGridsData(
  lat: number,
  lng: number,
): Promise<{ moisture: number; ph: number; nitrogen: number }> {
  const properties = "soc,bdod,cfvo,clay,nitrogen,phh2o,wv0033,wv1500";
  const url = `https://rest.isric.org/soilgrids/v2.0/properties/query?lon=${lng.toFixed(4)}&lat=${lat.toFixed(4)}&property=${properties}&depth=0-30cm&value=mean`;

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`SoilGrids ${res.status}`);
  const data: SoilGridsResponse = await res.json();
  const layers = data?.properties?.layers ?? [];

  const getValue = (name: string) => {
    const layer = layers.find((l) => l.name === name);
    return layer?.depths?.[0]?.values?.mean;
  };

  const wv0033 = getValue("wv0033") ?? 0;
  const _wv1500 = getValue("wv1500") ?? 0; // field capacity reference, unused in moisture calc
  void _wv1500;
  const phRaw = getValue("phh2o") ?? 65; // stored as pH*10
  const nRaw = getValue("nitrogen") ?? 1500; // mg/kg

  return {
    moisture: Math.min(100, Math.round(wv0033 / 10)),
    ph: Math.round((phRaw / 10) * 10) / 10,
    nitrogen: Math.round((nRaw / 1000) * 10) / 10, // g/kg
  };
}

// ── Source 2: OpenLandMap (free, no key) ─────────────────────────────────────
interface OpenLandMapResponse {
  "sol_n.tot_iso.10694_wfr.pnt"?: { "0..10cm"?: number };
  "sol_ph.h2o_usda.4c1a2a_m"?: { "0..10cm"?: number };
  [key: string]: unknown;
}

async function fetchOpenLandMapData(
  lat: number,
  lng: number,
): Promise<{ nitrogen?: number; ph?: number }> {
  const url = `https://api.openlandmap.org/query/point?lon=${lng.toFixed(4)}&lat=${lat.toFixed(4)}&collection=sol_n.tot_iso.10694_wfr.pnt,sol_ph.h2o_usda.4c1a2a_m&format=json`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`OpenLandMap ${res.status}`);
  const data: OpenLandMapResponse = await res.json();
  const nitrogen = data["sol_n.tot_iso.10694_wfr.pnt"]?.["0..10cm"];
  const ph = data["sol_ph.h2o_usda.4c1a2a_m"]?.["0..10cm"];
  return { nitrogen, ph };
}

// ── Source 3: NASA POWER (free, no key) ──────────────────────────────────────
interface NasaPowerResponse {
  properties?: {
    parameter?: {
      ALLSKY_SFC_SW_DWN?: Record<string, number>;
      PRECTOTCORR?: Record<string, number>;
      T2M?: Record<string, number>;
    };
  };
}

async function fetchNasaPower(
  lat: number,
  lng: number,
): Promise<{ ndviProxy: number }> {
  const today = new Date();
  const end = today.toISOString().slice(0, 10).replace(/-/g, "");
  const start = new Date(today.getTime() - 7 * 24 * 3600 * 1000)
    .toISOString()
    .slice(0, 10)
    .replace(/-/g, "");

  const url = `https://power.larc.nasa.gov/api/temporal/daily/point?parameters=ALLSKY_SFC_SW_DWN,PRECTOTCORR,T2M&community=AG&longitude=${lng}&latitude=${lat}&start=${start}&end=${end}&format=JSON`;
  const res = await fetch(url, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`NASA POWER ${res.status}`);
  const data: NasaPowerResponse = await res.json();
  const params = data?.properties?.parameter;
  if (!params) throw new Error("NASA POWER: no data");

  const radiation = Object.values(params.ALLSKY_SFC_SW_DWN ?? {}).slice(-3);
  const precip = Object.values(params.PRECTOTCORR ?? {}).slice(-3);
  const temp = Object.values(params.T2M ?? {}).slice(-3);

  const avgRad =
    radiation.reduce((a: number, b: number) => a + b, 0) /
    (radiation.length || 1);
  const avgPrecip =
    precip.reduce((a: number, b: number) => a + b, 0) / (precip.length || 1);
  const avgTemp =
    temp.length > 0
      ? temp.reduce((a: number, b: number) => a + b, 0) / temp.length
      : 25;

  let ndvi = 0.35;
  if (avgRad > 15) ndvi += 0.08;
  if (avgPrecip > 2) ndvi += 0.07;
  if (avgTemp > 15 && avgTemp < 38) ndvi += 0.06;

  return { ndviProxy: Math.min(0.9, Math.max(0.1, ndvi)) };
}

// ── Source 4: Farmonaut (requires key) ───────────────────────────────────────
interface FarmonautResponse {
  ndvi?: number;
  NDVI?: number;
}

async function fetchFarmonaut(
  lat: number,
  lng: number,
): Promise<number | null> {
  const apiKey = getFarmonautKey();
  if (!apiKey) return null;
  try {
    const body = { lat: lat.toFixed(4), long: lng.toFixed(4), api_key: apiKey };
    const res = await fetch("https://api.farmonaut.com/python/GetFieldData", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const data: FarmonautResponse = await res.json();
    const raw = data?.ndvi ?? data?.NDVI;
    if (typeof raw === "number" && raw >= -1 && raw <= 1) {
      return Math.max(0, raw);
    }
  } catch {
    /* optional */
  }
  return null;
}

// ── Source 5: Sentinel Hub (requires client ID) ───────────────────────────────
async function fetchSentinelNdvi(
  lat: number,
  lng: number,
): Promise<number | null> {
  const clientId = import.meta.env.VITE_SENTINEL_HUB_CLIENT_ID;
  const clientSecret = import.meta.env.VITE_SENTINEL_HUB_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;

  try {
    // Get token
    const tokenRes = await fetch(
      "https://services.sentinel-hub.com/oauth/token",
      {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          grant_type: "client_credentials",
          client_id: clientId,
          client_secret: clientSecret,
        }),
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!tokenRes.ok) return null;
    const { access_token } = (await tokenRes.json()) as {
      access_token?: string;
    };
    if (!access_token) return null;

    const bbox = [lng - 0.01, lat - 0.01, lng + 0.01, lat + 0.01];
    const evalscript = `//VERSION=3
function setup(){return{input:["B04","B08"],output:{bands:1}}}
function evaluatePixel(s){return[(s.B08-s.B04)/(s.B08+s.B04+0.0001)]}`;

    const processRes = await fetch(
      "https://services.sentinel-hub.com/api/v1/process",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${access_token}`,
        },
        body: JSON.stringify({
          input: {
            bounds: {
              bbox,
              properties: { crs: "http://www.opengis.net/def/crs/EPSG/0/4326" },
            },
            data: [
              {
                dataFilter: {
                  timeRange: {
                    from: new Date(
                      Date.now() - 30 * 24 * 3600000,
                    ).toISOString(),
                    to: new Date().toISOString(),
                  },
                },
                type: "sentinel-2-l2a",
              },
            ],
          },
          output: {
            width: 1,
            height: 1,
            responses: [
              { identifier: "default", format: { type: "application/json" } },
            ],
          },
          evalscript,
        }),
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!processRes.ok) return null;
    const result = await processRes.json();
    const ndviVal = (
      result as {
        outputs?: {
          default?: { bands?: { B0?: { stats?: { mean?: number } } } };
        };
      }
    ).outputs?.default?.bands?.B0?.stats?.mean;
    if (typeof ndviVal === "number") return Math.max(0, Math.min(1, ndviVal));
  } catch {
    /* optional */
  }
  return null;
}

// ── Main export ───────────────────────────────────────────────────────────────
export async function fetchSatelliteData(
  lat: number,
  lng: number,
): Promise<NdviResult> {
  const sources: string[] = [];

  const [soilGrids, openLandMap, nasaPower, farmonaut, sentinel] =
    await Promise.allSettled([
      fetchSoilGridsData(lat, lng),
      fetchOpenLandMapData(lat, lng),
      fetchNasaPower(lat, lng),
      fetchFarmonaut(lat, lng),
      fetchSentinelNdvi(lat, lng),
    ]);

  // Determine NDVI from best available source
  let ndvi = 0.42; // fallback
  if (sentinel.status === "fulfilled" && sentinel.value !== null) {
    ndvi = sentinel.value;
    sources.push("Sentinel Hub");
  } else if (farmonaut.status === "fulfilled" && farmonaut.value !== null) {
    ndvi = farmonaut.value;
    sources.push("Farmonaut");
  } else if (nasaPower.status === "fulfilled") {
    ndvi = nasaPower.value.ndviProxy;
    sources.push("NASA POWER");
  } else {
    sources.push("Default estimate");
  }

  // Soil data
  let soilPh = 7.0;
  let soilMoisture = 38;
  let nitrogen = 1.5;

  if (soilGrids.status === "fulfilled") {
    soilMoisture = soilGrids.value.moisture;
    soilPh = soilGrids.value.ph;
    nitrogen = soilGrids.value.nitrogen;
    sources.push("SoilGrids");
  }

  // Enrich with OpenLandMap
  if (openLandMap.status === "fulfilled") {
    if (openLandMap.value.nitrogen !== undefined)
      nitrogen = openLandMap.value.nitrogen;
    if (openLandMap.value.ph !== undefined) soilPh = openLandMap.value.ph;
    sources.push("OpenLandMap");
  }

  const healthScore = ndviToHealthScore(ndvi);
  const cropStressIndex = Math.round((1 - ndvi) * 100) / 100;
  const irrigationNeed = ndviToIrrigationNeed(ndvi, soilMoisture);
  const trend = generateNdviTrend(ndvi);
  const recommendations = buildRecommendations(
    ndvi,
    soilPh,
    soilMoisture,
    nitrogen,
  );

  return {
    ndvi: Math.round(ndvi * 100) / 100,
    healthScore,
    soilPh: Math.round(soilPh * 10) / 10,
    soilMoisture,
    nitrogen: Math.round(nitrogen * 10) / 10,
    cropStressIndex,
    irrigationNeed,
    trend,
    recommendations,
    sourceApi: sources.join(" + "),
    source: sources.join(" + "), // backward compat alias
    cachedAt: Date.now(),
    fetchedAt: Date.now(), // backward compat alias
  };
}

// Re-export NdviResult and HealthScore (keep backward-compat)
export type { NdviResult as SatelliteResult };

/** Backward-compatible wrapper used by older pages */
export const getNdviData = fetchSatelliteData;
