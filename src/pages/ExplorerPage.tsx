import { useCallback, useEffect, useState } from 'react';
import { Calendar, RefreshCw, Satellite, AlertTriangle, Sparkles, ArrowLeftRight } from 'lucide-react';
import { planets } from '@/data/planets';
import Starfield from '@/components/Starfield.tsx';

interface BodyPosition {
  id: string;
  name: string;
  source: string;
  x: number; y: number; z: number;
  rAu: number;
  eclipticLonDeg: number;
  eclipticLatDeg: number;
  constellation?: string;
}

interface ApiResponse {
  date: string;
  julianDaysSinceJ2000: number;
  bodies: BodyPosition[];
  attribution: string;
  error?: string;
}

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;

const PLANET_COLORS: Record<string, string> = Object.fromEntries(planets.map((p) => [p.id, p.color]));

function fmt(n: number, digits = 3): string {
  return n.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

export default function ExplorerPage() {
  const [date, setDate] = useState<string>(() => new Date().toISOString().slice(0, 10));
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPositions = useCallback(async (d: string) => {
    setLoading(true);
    setError(null);
    try {
      const url = SUPABASE_URL
        ? `${SUPABASE_URL}/functions/v1/horizons`
        : '/api/horizons';
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: d }),
      });
      if (!res.ok) throw new Error(`Request failed (${res.status})`);
      const json: ApiResponse = await res.json();
      if (json.error) throw new Error(json.error);
      if (!json.bodies || json.bodies.length === 0) throw new Error('No position data returned');
      setData(json);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to fetch planetary positions');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPositions(date);
  }, [date, fetchPositions]);

  const earth = data?.bodies.find((b) => b.id === 'earth');

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-hero-glow" />
        <Starfield density={120} />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <p className="eyebrow mb-2 flex items-center gap-2"><Satellite className="w-4 h-4" /> Live ephemeris</p>
        <h1 className="section-title mb-3">Date-wise Universe Explorer</h1>
        <p className="text-slate-400 max-w-2xl leading-relaxed mb-8">
          Pick any date and see where the eight planets actually are around the Sun — computed through NASA/JPL
          Horizons. These are <span className="text-cyan-soft">real positions</span>: distance in astronomical
          units (1 AU = 149.6 million km), ecliptic longitude, and the zodiac constellation each planet currently
          appears in from Earth.
        </p>

        {/* Date picker */}
        <div className="glass-panel p-5 mb-8 flex flex-col sm:flex-row gap-4 sm:items-end">
          <div className="flex-1">
            <label htmlFor="explorer-date" className="stat-label block mb-2">Observation date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-glow pointer-events-none" />
              <input
                id="explorer-date"
                type="date"
                value={date}
                min="1800-01-01"
                max="2200-12-31"
                onChange={(e) => e.target.value && setDate(e.target.value)}
                className="w-full bg-navy-800 border border-cyan-glow/20 rounded-xl pl-10 pr-4 py-3 text-white font-display tracking-wider focus:outline-none focus:border-cyan-glow/70 focus:shadow-glow transition-all"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button className="btn-ghost" onClick={() => setDate(new Date().toISOString().slice(0, 10))}>
              Today
            </button>
            <button className="btn-cosmic" onClick={() => fetchPositions(date)} disabled={loading}>
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        {loading && !data && (
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="glass-panel h-40 animate-pulse-soft" />
            ))}
          </div>
        )}

        {error && (
          <div className="glass-panel p-5 border-gold-400/40 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-gold-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-display text-sm text-gold-300 tracking-wider mb-1">Could not load positions</p>
              <p className="text-sm text-slate-400">{error} — please try again or pick another date.</p>
            </div>
          </div>
        )}

        {data && !error && (
          <>
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <span className="text-xs font-display tracking-widest text-cyan-glow uppercase flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Positions for {data.date}
              </span>
              {earth && (
                <span className="text-xs text-slate-400 flex items-center gap-1.5">
                  <ArrowLeftRight className="w-3.5 h-3.5" /> Earth is {fmt(earth.rAu)} AU from the Sun
                </span>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {data.bodies.map((b) => {
                const planetMeta = planets.find((p) => p.id === b.id);
                return (
                  <div key={b.id} className="glass-panel p-5 hover:border-cyan-glow/40 transition-colors">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span
                          className="w-4 h-4 rounded-full"
                          style={{ background: PLANET_COLORS[b.id] ?? '#888', boxShadow: `0 0 10px ${PLANET_COLORS[b.id] ?? '#888'}` }}
                        />
                        <h3 className="font-display font-700 text-white tracking-wider">{b.name}</h3>
                      </div>
                      <span className="text-[10px] font-display tracking-widest uppercase px-2 py-1 rounded-full bg-cyan-glow/10 text-cyan-glow border border-cyan-glow/20">
                        JPL Horizons
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      <Cell label="Dist. from Sun" value={`${fmt(b.rAu)} AU`} />
                      <Cell
                        label="From Earth"
                        value={earth && b.id !== 'earth' ? `${fmt(distEarth(earth, b))} AU` : '—'}
                      />
                      <Cell label="Ecl. longitude" value={`${fmt(b.eclipticLonDeg, 1)}°`} />
                      <Cell label="Ecl. latitude" value={`${fmt(b.eclipticLatDeg, 2)}°`} />
                    </div>

                    <div className="mt-3 flex items-center justify-between rounded-lg bg-navy-800/60 border border-white/5 px-3 py-2">
                      <span className="text-xs text-slate-400">Appears in constellation</span>
                      <span className="font-display text-sm text-gold-300 tracking-wider">{b.constellation ?? '—'}</span>
                    </div>

                    {planetMeta && (
                      <div className="mt-3 h-1.5 rounded-full bg-navy-800 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-700"
                          style={{
                            width: `${Math.min(100, (b.rAu / 31) * 100)}%`,
                            background: `linear-gradient(90deg, #3ee6ff, ${PLANET_COLORS[b.id]})`,
                          }}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <p className="mt-8 text-xs text-slate-500 leading-relaxed flex items-start gap-2">
              <Satellite className="w-3.5 h-3.5 mt-0.5 shrink-0 text-cyan-dim" />
              {data.attribution} Positions are heliocentric ecliptic coordinates in astronomical units, retrieved
              for 12:00 UTC on the selected date.
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function distEarth(earth: BodyPosition, b: BodyPosition): number {
  const dx = earth.x - b.x, dy = earth.y - b.y, dz = earth.z - b.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-navy-800/60 border border-white/5 px-3 py-2">
      <p className="stat-label">{label}</p>
      <p className="font-display text-sm font-semibold text-white tabular-nums">{value}</p>
    </div>
  );
}
