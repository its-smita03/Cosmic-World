import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Moon, Star, CircleDot, Sparkles, Info } from 'lucide-react';
import Starfield from '@/components/Starfield';
import { planets } from '@/data/planets';
import { deepSkyObjects, type DeepSkyObject } from '@/data/deepSky';

const CATEGORY_META: Record<string, { title: string; blurb: string; icon: React.ReactNode }> = {
  planets: { title: 'Planets', blurb: 'The eight planets of our Solar System, with NASA fact-sheet data.', icon: <CircleDot className="w-4 h-4" /> },
  moons: { title: 'Moons', blurb: 'Notable moons of the Solar System — ocean worlds, volcanoes and giants.', icon: <Moon className="w-4 h-4" /> },
  stars: { title: 'Stars', blurb: 'Famous stars from our cosmic neighborhood to Orion\u2019s shoulder.', icon: <Star className="w-4 h-4" /> },
  blackholes: { title: 'Black Holes', blurb: 'Gravity\u2019s final word — from stellar remnants to supermassive giants.', icon: <CircleDot className="w-4 h-4" /> },
  nebulae: { title: 'Nebulae', blurb: 'Clouds of gas and dust where stars are born and die.', icon: <Sparkles className="w-4 h-4" /> },
  galaxies: { title: 'Galaxies', blurb: 'Island universes beyond the Milky Way.', icon: <Sparkles className="w-4 h-4" /> },
  deepsky: { title: 'Deep Sky', blurb: 'Stars, black holes, nebulae and galaxies beyond the Solar System.', icon: <Sparkles className="w-4 h-4" /> },
};

interface MoonRow { planet: string; planetId: string; name: string; diameterKm: number; orbitalPeriodDays: number; note: string; color: string }

export default function CategoryPage() {
  const { categoryId } = useParams<{ categoryId: string }>();
  const meta = CATEGORY_META[categoryId ?? ''] ?? CATEGORY_META.deepsky;

  return (
    <div className="relative min-h-screen">
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-hero-glow" />
        <Starfield density={130} />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-16">
        <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-display tracking-widest uppercase text-slate-400 hover:text-cyan-glow transition-colors mb-6">
          <ArrowLeft className="w-3.5 h-3.5" /> Home
        </Link>

        <p className="eyebrow mb-2 flex items-center gap-2">{meta.icon} Category</p>
        <h1 className="section-title mb-3">{meta.title}</h1>
        <p className="text-slate-400 max-w-2xl leading-relaxed mb-10">{meta.blurb}</p>

        {(categoryId === 'planets' || !categoryId) && <PlanetGrid />}

        {categoryId === 'moons' && (
          <div className="grid gap-4 md:grid-cols-2">
            {planets.flatMap((p) =>
              (p.moons ?? []).map((m): MoonRow => ({ ...m, planet: p.name, planetId: p.id, color: p.color }))
            ).sort((a, b) => b.diameterKm - a.diameterKm).map((m) => (
              <div key={`${m.planetId}-${m.name}`} className="glass-panel p-5">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="w-3.5 h-3.5 rounded-full" style={{ background: m.color, boxShadow: `0 0 8px ${m.color}` }} />
                    <h3 className="font-display font-bold text-white tracking-wider">{m.name}</h3>
                  </div>
                  <Link to="/solar-system" className="text-[10px] font-display uppercase tracking-widest text-cyan-glow hover:underline">{m.planet} →</Link>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-3">
                  <Cell label="Diameter" value={`${m.diameterKm.toLocaleString()} km`} />
                  <Cell label="Orbital period" value={`${Math.abs(m.orbitalPeriodDays)} days${m.orbitalPeriodDays < 0 ? ' (retrograde)' : ''}`} />
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{m.note}</p>
              </div>
            ))}
          </div>
        )}

        {categoryId !== 'planets' && categoryId !== 'moons' && (
          <div className="grid gap-4 md:grid-cols-2">
            {deepSkyObjects
              .filter((o) => !categoryId || o.category === categoryId || categoryId === 'deepsky')
              .map((o) => <DeepSkyCard key={o.id} o={o} />)}
          </div>
        )}

        <p className="mt-10 text-xs text-slate-500 flex items-start gap-2">
          <Info className="w-3.5 h-3.5 mt-0.5 shrink-0 text-cyan-dim" />
          All distances and figures are published values from NASA and standard astronomical catalogs (Hipparcos,
          Gaia, Messier catalog). Nothing on this page is estimated or invented.
        </p>
      </div>
    </div>
  );
}

function PlanetGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {planets.map((p) => (
        <Link
          key={p.id}
          to="/solar-system"
          className="group glass-panel p-5 hover:border-cyan-glow/50 hover:-translate-y-1 transition-all duration-300"
        >
          <div className="flex items-center gap-4 mb-4">
            <span
              className="w-14 h-14 rounded-full shrink-0 transition-transform duration-500 group-hover:scale-110"
              style={{
                background: `radial-gradient(circle at 32% 30%, ${p.color}ee, ${p.color}77 60%, ${p.color}22)`,
                boxShadow: `0 0 20px ${p.color}55`,
              }}
            />
            <div>
              <h3 className="font-display text-lg font-bold text-white tracking-wider">{p.name}</h3>
              <p className="text-xs text-slate-500">{p.type}</p>
            </div>
            <ChevronRight className="w-4 h-4 ml-auto text-slate-500 group-hover:text-cyan-glow group-hover:translate-x-1 transition-all" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <Cell label="Diameter" value={`${(p.diameterKm / 1000).toFixed(1)}k km`} />
            <Cell label="Year" value={p.yearLengthDays >= 1000 ? `${(p.yearLengthDays / 365.25).toFixed(1)} yr` : `${p.yearLengthDays} d`} />
            <Cell label="Moons" value={`${p.moonCount}`} />
          </div>
        </Link>
      ))}
    </div>
  );
}

function DeepSkyCard({ o }: { o: DeepSkyObject }) {
  return (
    <article className="glass-panel p-5 hover:border-cyan-glow/40 transition-colors" style={{ borderColor: `${o.colorAccent}22` }}>
      <div className="flex items-start justify-between mb-2">
        <div>
          <h3 className="font-display text-lg font-bold text-white tracking-wider">{o.name}</h3>
          <p className="text-xs text-slate-500">{o.catalog} · {o.constellation}</p>
        </div>
        <span className="w-3 h-3 rounded-full mt-1.5 shrink-0" style={{ background: o.colorAccent, boxShadow: `0 0 10px ${o.colorAccent}` }} />
      </div>
      <p className="text-[11px] font-display uppercase tracking-widest mb-3" style={{ color: o.colorAccent }}>{o.type}</p>
      <p className="text-sm text-slate-300 leading-relaxed mb-4">{o.summary}</p>
      <div className="grid grid-cols-2 gap-2 mb-4">
        <Cell label="Distance" value={o.distanceLightYears >= 1e6 ? `${(o.distanceLightYears / 1e6).toFixed(2)}M ly` : o.distanceLightYears.toLocaleString() + ' ly'} />
        <Cell label="Magnitude" value={o.category === 'blackholes' ? '—' : String(o.apparentMagnitude)} />
      </div>
      <p className="text-xs text-slate-400 mb-3">{o.sizeOrMass}</p>
      <details className="group">
        <summary className="cursor-pointer text-xs font-display uppercase tracking-widest text-cyan-glow hover:text-cyan-soft transition-colors">Facts</summary>
        <ul className="mt-2 space-y-1.5">
          {o.facts.map((f) => (
            <li key={f} className="text-sm text-slate-400 flex gap-2 leading-relaxed">
              <span className="mt-0.5 shrink-0" style={{ color: o.colorAccent }}>✦</span>{f}
            </li>
          ))}
        </ul>
      </details>
    </article>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-navy-800/60 border border-white/5 px-2.5 py-1.5">
      <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
      <p className="font-display text-xs font-semibold text-white tabular-nums">{value}</p>
    </div>
  );
}
