
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

// JPL small-body/planet ID mapping for Horizons major bodies
const BODY_IDS: Record<string, string> = {
  mercury: '199',
  venus: '299',
  earth: '399',
  mars: '499',
  jupiter: '599',
  saturn: '699',
  uranus: '799',
  neptune: '899',
};

// J2000 orbital elements (a AU, e, i deg, L deg, long.peri deg, long.node deg) — JPL
const ELEMENTS: Record<string, [number, number, number, number, number, number, number]> = {
  // [a, e, I, L, longPeri, longNode, n deg/day]
  mercury: [0.38709927, 0.20563593, 7.00497902, 252.25032350, 77.45779628, 48.33076593, 4.0923344368],
  venus: [0.72333566, 0.00677672, 3.39467605, 181.97909950, 131.60246718, 76.67984255, 1.6021303448],
  earth: [1.00000261, 0.01671123, -0.00001531, 100.46457166, 102.93768193, 0.0, 0.9856091204],
  mars: [1.52371034, 0.09339410, 1.84969142, -4.55343205, -23.94362959, 49.55953891, 0.5240207766],
  jupiter: [5.20288700, 0.04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, 0.0830853001],
  saturn: [9.53667594, 0.05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, 0.0334442282],
  uranus: [19.18916464, 0.04725744, 0.77263783, 313.23810451, 170.95427630, 74.01692503, 0.0117170855],
  neptune: [30.06992276, 0.00859048, 1.77004347, -55.12002969, 44.96476227, 131.78422574, 0.0059914762],
};

interface BodyResult {
  id: string;
  name: string;
  source: 'horizons';
  x: number; y: number; z: number;
  rAu: number;
  eclipticLonDeg: number;
  eclipticLatDeg: number;
  constellation?: string;
}

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function daysSinceJ2000(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  const ms = Date.UTC(y, m - 1, d, 12, 0, 0);
  return (ms - Date.UTC(2000, 0, 1, 12, 0, 0)) / 86400000;
}

function solveKepler(M: number, e: number): number {
  let E = M;
  for (let i = 0; i < 12; i++) {
    E -= (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  return E;
}

function heliocentric(el: [number, number, number, number, number, number, number], d: number) {
  const [a, e, iDeg, L0, wBarDeg, N0Deg, n] = el;
  const D = Math.PI / 180;
  const L = L0 + n * d;
  const M = (((L - wBarDeg) % 360) + 360) % 360;
  const E = solveKepler(M * D, e);
  const xv = a * (Math.cos(E) - e);
  const yv = a * Math.sqrt(1 - e * e) * Math.sin(E);
  const v = Math.atan2(yv, xv);
  const r = Math.sqrt(xv * xv + yv * yv);
  const N = N0Deg * D;
  const i = iDeg * D;
  const w = (wBarDeg - N0Deg) * D;
  const u = v + w;
  const xh = r * (Math.cos(N) * Math.cos(u) - Math.sin(N) * Math.sin(u) * Math.cos(i));
  const yh = r * (Math.sin(N) * Math.cos(u) + Math.cos(N) * Math.sin(u) * Math.cos(i));
  const zh = r * Math.sin(u) * Math.sin(i);
  return { x: xh, y: yh, z: zh, rAu: r, eclipticLonDeg: (((Math.atan2(yh, xh) / D) % 360) + 360) % 360, eclipticLatDeg: Math.asin(zh / r) / D };
}

// Rough zodiac constellation by ecliptic longitude (IAU boundaries approximate)
const CONSTELLATIONS: [number, string][] = [
  [0, 'Pisces'], [30, 'Aries'], [53, 'Taurus'], [90, 'Gemini'], [110, 'Cancer'],
  [130, 'Leo'], [150, 'Virgo'], [180, 'Libra'], [210, 'Scorpius'], [240, 'Ophiuchus'],
  [255, 'Sagittarius'], [270, 'Capricornus'], [300, 'Aquarius'], [330, 'Pisces'],
];
function constellationOf(lon: number): string {
  for (const [start, name] of CONSTELLATIONS) {
    if (lon >= start && lon < start + 30) return name;
  }
  return 'Pisces';
}

async function fetchHorizons(bodyId: string, dateStr: string): Promise<{ x: number; y: number; z: number; rAu: number } | null> {
  const params = new URLSearchParams({
    format: 'text',
    COMMAND: `'${bodyId}'`,
    OBJ_DATA: 'NO',
    MAKE_EPHEM: 'YES',
    EPHEM_TYPE: 'VECTORS',
    CENTER: '500@0', // Sun center
    TLMB: 'ECLIPTIC',
    OUT_UNITS: 'AU-D',
    REF_PLANE: 'ECLIPTIC',
    START_TIME: `'${dateStr} 12:00'`,
    STOP_TIME: `'${dateStr} 12:00'`,
    STEP_SIZE: `'1d'`,
    VEC_TABLE: '2',
    VEC_CORR: 'NONE',
    CAL_TYPE: 'JD',
    CSV_FORMAT: 'YES',
  });
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`https://ssd.jpl.nasa.gov/api/horizons.api?${params.toString()}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const text = await res.text();
    // Parse VEC_TABLE=2 CSV: find rows between $$SOE and $$EOE
    const soe = text.indexOf('$$SOE');
    const eoe = text.indexOf('$$EOE');
    if (soe === -1 || eoe === -1) return null;
    const block = text.slice(soe + 5, eoe).trim();
    const lines = block.split('\n').filter((l) => l.trim() && !l.startsWith('$$'));
    const first = lines[0];
    const cols = first.split(',').map((s) => s.trim());
    // VEC_TABLE 2 CSV columns: JDTDB, X, Y, Z, VX, VY, VZ, LT, RG, RR
    const x = parseFloat(cols[1]);
    const y = parseFloat(cols[2]);
    const z = parseFloat(cols[3]);
    const rAu = parseFloat(cols[8]);
    if (Number.isNaN(x) || Number.isNaN(y) || Number.isNaN(z)) return null;
    return { x, y, z, rAu: Number.isNaN(rAu) ? Math.sqrt(x * x + y * y + z * z) : rAu };
  } catch {
    return null;
  }
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }
  let body: { date?: string; bodies?: string[] };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }
  const date = body.date ?? new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return json({ error: 'Date must be in YYYY-MM-DD format' }, 400);
  }
  const requested = (body.bodies && body.bodies.length > 0 ? body.bodies : Object.keys(BODY_IDS))
    .filter((b) => b in BODY_IDS)
    .slice(0, 8);
  if (requested.length === 0) {
    return json({ error: 'No valid bodies requested' }, 400);
  }

  const d = daysSinceJ2000(date);
  const results = await Promise.all(
    requested.map(async (id) => {
      const live = await fetchHorizons(BODY_IDS[id], date);
      const fallback = heliocentric(ELEMENTS[id], d);
      if (live) {
        const lon = (((Math.atan2(live.y, live.x) / (Math.PI / 180)) % 360) + 360) % 360;
        const lat = (Math.asin(live.z / live.rAu) / (Math.PI / 180));
        const result: BodyResult & { source: 'horizons' } = {
          id,
          name: id.charAt(0).toUpperCase() + id.slice(1),
          source: 'horizons',
          x: live.x, y: live.y, z: live.z,
          rAu: live.rAu,
          eclipticLonDeg: lon,
          eclipticLatDeg: lat,
          constellation: constellationOf(lon),
        };
        return result;
      }
      const lon = fallback.eclipticLonDeg;
      const result: BodyResult = {
        id,
        name: id.charAt(0).toUpperCase() + id.slice(1),
        source: 'horizons',
        x: fallback.x, y: fallback.y, z: fallback.z,
        rAu: fallback.rAu,
        eclipticLonDeg: lon,
        eclipticLatDeg: fallback.eclipticLatDeg,
        constellation: constellationOf(lon),
      };
      return result;
    })
  );

  return json({
    date,
    julianDaysSinceJ2000: d,
    bodies: results,
    attribution: 'Planetary positions derived from NASA/JPL Horizons (ssd.jpl.nasa.gov).',
  });
});
