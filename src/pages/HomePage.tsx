import { Link } from 'react-router-dom';
import { Orbit, CalendarDays, Sparkles, ChevronRight, Telescope, Rocket, Star } from 'lucide-react';
import Starfield from '@/components/Starfield';
import { planets } from '@/data/planets';
import { deepSkyObjects } from '@/data/deepSky';

const IMAGES = {
  nebula: 'https://images.pexels.com/photos/4233216/pexels-photo-4233216.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  galaxy: 'https://images.pexels.com/photos/40074430/pexels-photo-40074430.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
  earth: 'https://images.pexels.com/photos/30596303/pexels-photo-30596303.png?auto=compress&cs=tinysrgb&h=650&w=940',
  orion: 'https://images.pexels.com/photos/20525375/pexels-photo-20525375.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
};

const categories = [
  { id: 'planets', name: 'Planets', count: planets.length, image: IMAGES.earth, blurb: 'Eight worlds, from scorching Mercury to windswept Neptune.' },
  { id: 'moons', name: 'Moons', count: planets.reduce((a, p) => a + (p.moons?.length ?? 0), 0), image: IMAGES.earth, blurb: 'Icy oceans, volcanic furnaces, and giant cratered companions.' },
  { id: 'stars', name: 'Stars', count: deepSkyObjects.filter((o) => o.category === 'stars').length, image: IMAGES.nebula, blurb: 'From our nearest neighbor to dying supergiants.' },
  { id: 'blackholes', name: 'Black Holes', count: deepSkyObjects.filter((o) => o.category === 'blackholes').length, image: IMAGES.galaxy, blurb: 'Where gravity wins and light itself cannot escape.' },
  { id: 'nebulae', name: 'Nebulae', count: deepSkyObjects.filter((o) => o.category === 'nebulae').length, image: IMAGES.orion, blurb: 'Vast nurseries where new stars are born.' },
  { id: 'galaxies', name: 'Galaxies', count: deepSkyObjects.filter((o) => o.category === 'galaxies').length, image: IMAGES.galaxy, blurb: 'Island universes of billions upon billions of stars.' },
];

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative min-h-[92vh] flex items-center overflow-hidden">
        <div className="absolute inset-0 bg-hero-glow" />
        <Starfield density={220} />

        {/* Animated orbital rings */}
        <div className="absolute right-[-10%] top-1/2 -translate-y-1/2 w-[60vw] h-[60vw] max-w-[720px] max-h-[720px] opacity-60 pointer-events-none hidden md:block">
          <div className="absolute inset-0 rounded-full border border-cyan-glow/10 animate-spin-slow" style={{ animationDuration: '40s' }}>
            <span className="absolute top-0 left-1/2 w-3 h-3 -ml-1.5 -mt-1.5 rounded-full bg-cyan-glow shadow-glow" />
          </div>
          <div className="absolute inset-[12%] rounded-full border border-cosmic-400/15 animate-spin-slow" style={{ animationDuration: '28s', animationDirection: 'reverse' }}>
            <span className="absolute top-0 left-1/2 w-2.5 h-2.5 -ml-1 -mt-1 rounded-full bg-gold-400 shadow-glow-gold" />
          </div>
          <div className="absolute inset-[24%] rounded-full border border-gold-400/10 animate-spin-slow" style={{ animationDuration: '55s' }}>
            <span className="absolute top-0 left-1/2 w-2 h-2 -ml-1 -mt-1 rounded-full bg-nebula-pink" />
          </div>
          <div className="absolute inset-[36%] rounded-full bg-gradient-to-br from-gold-400 via-gold-500 to-cosmic-500 blur-[1px] shadow-glow-gold animate-float-slow" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-24 w-full">
          <p className="eyebrow mb-4 flex items-center gap-2 animate-pulse-soft">
            <Rocket className="w-4 h-4" /> Real data · Real orbits · Real wonder
          </p>
          <h1 className="font-display font-black tracking-wider text-5xl sm:text-6xl lg:text-7xl leading-[1.05] mb-6">
            EXPLORE YOUR
            <br />
            <span className="bg-gradient-to-r from-cyan-glow via-cosmic-300 to-gold-400 bg-clip-text text-transparent">
              COSMIC WORLD
            </span>
          </h1>
          <p className="max-w-xl text-lg text-slate-300 leading-relaxed mb-8">
            Journey through an interactive 3D Solar System, track the planets' real positions for any date with
            NASA/JPL Horizons, and dive into stars, black holes, nebulae and galaxies — all with authentic
            astronomical data.
          </p>
          <div className="flex flex-wrap gap-3 mb-14">
            <Link to="/solar-system" className="btn-cosmic !px-7 !py-3.5 text-sm">
              <Orbit className="w-4 h-4" /> Launch 3D Solar System
            </Link>
            <Link to="/explorer" className="btn-gold !px-7 !py-3.5 text-sm">
              <CalendarDays className="w-4 h-4" /> Date Explorer
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl">
            <HeroStat value="8" label="Planets in 3D" />
            <HeroStat value="365+" label="Dates explorable" icon={<CalendarDays className="w-3.5 h-3.5" />} />
            <HeroStat value="16" label="Deep-sky objects" icon={<Star className="w-3.5 h-3.5" />} />
            <HeroStat value="NASA/JPL" label="Data source" icon={<Telescope className="w-3.5 h-3.5" />} />
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-cyan-glow/60 animate-bounce">
          <ChevronRight className="w-6 h-6 rotate-90" />
        </div>
      </section>

      {/* Planet strip */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="eyebrow mb-2">The neighborhood</p>
            <h2 className="section-title">Eight Worlds, One Star</h2>
          </div>
          <Link to="/solar-system" className="hidden sm:inline-flex btn-ghost text-xs">View in 3D <ChevronRight className="w-4 h-4" /></Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {planets.map((p, i) => (
            <Link
              to="/solar-system"
              key={p.id}
              className="group glass-panel p-4 text-center hover:border-cyan-glow/50 hover:-translate-y-1 transition-all duration-300"
              style={{ animationDelay: `${i * 60}ms` }}
            >
              <span
                className="block w-12 h-12 mx-auto mb-3 rounded-full transition-transform duration-500 group-hover:scale-110"
                style={{
                  background: `radial-gradient(circle at 32% 30%, ${p.color}ee, ${p.color}77 60%, ${p.color}22)`,
                  boxShadow: `0 0 18px ${p.color}55`,
                }}
              />
              <p className="font-display text-sm font-semibold tracking-wider text-white">{p.name}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{p.distanceFromSunAu} AU</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="mb-8">
          <p className="eyebrow mb-2 flex items-center gap-2"><Sparkles className="w-3.5 h-3.5" /> Deep sky catalog</p>
          <h2 className="section-title">Beyond the Planets</h2>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/categories/${c.id}`}
              className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-cyan-glow/50 transition-all duration-300 hover:-translate-y-1 shadow-panel"
            >
              <img src={c.image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/70 to-navy-950/20" />
              <div className="relative p-6 pt-28">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="font-display text-xl font-bold tracking-wider text-white">{c.name}</h3>
                  <span className="text-xs font-display text-cyan-glow bg-cyan-glow/10 border border-cyan-glow/20 rounded-full px-2.5 py-1">{c.count}</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{c.blurb}</p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-display tracking-widest uppercase text-cyan-glow opacity-0 group-hover:opacity-100 transition-opacity">
                  Explore <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Data honesty band */}
      <section className="relative max-w-7xl mx-auto px-4 sm:px-6 pb-24">
        <div className="glass-panel p-8 md:p-10 grid md:grid-cols-3 gap-8">
          <div>
            <p className="eyebrow mb-3">Data integrity</p>
            <h3 className="font-display text-xl text-white font-bold tracking-wider mb-2">Never fabricated</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              Every figure on this site comes from NASA fact sheets or live NASA/JPL Horizons queries. Nothing is
              invented, nothing is approximated silently.
            </p>
          </div>
          <div>
            <p className="eyebrow mb-3">Visual scale</p>
            <h3 className="font-display text-xl text-white font-bold tracking-wider mb-2">Clearly labeled</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              True scale would make planets invisible dots. The 3D scene uses visually scaled sizes and distances,
              and says so right on screen.
            </p>
          </div>
          <div>
            <p className="eyebrow mb-3">Real positions</p>
            <h3 className="font-display text-xl text-white font-bold tracking-wider mb-2">Any date, any era</h3>
            <p className="text-sm text-slate-400 leading-relaxed">
              The Date Explorer computes actual heliocentric positions from NASA/JPL Horizons for any day between
              1800 and 2200.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

function HeroStat({ value, label, icon }: { value: string; label: string; icon?: React.ReactNode }) {
  return (
    <div className="glass-panel px-4 py-3">
      <p className="font-display text-lg font-bold text-cyan-glow tracking-wider flex items-center gap-1.5">
        {icon}{value}
      </p>
      <p className="text-[11px] uppercase tracking-wider text-slate-400 mt-0.5">{label}</p>
    </div>
  );
}
