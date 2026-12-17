import { Link } from 'react-router-dom';
import { Telescope, Info } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-cyan-glow/10 bg-navy-900/60 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid gap-8 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="w-8 h-8 rounded-lg bg-gradient-to-br from-cosmic-500 to-cyan-dim flex items-center justify-center">
              <Telescope className="w-4 h-4 text-white" />
            </span>
            <span className="font-display font-extrabold tracking-widest text-white text-sm">MY COSMIC WORLD</span>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed">
            An interactive journey through the Solar System and deep sky — real data, real orbits, real wonder.
          </p>
        </div>
        <div>
          <h3 className="eyebrow mb-3">Explore</h3>
          <ul className="space-y-2 text-sm text-slate-400">
            <li><Link className="hover:text-cyan-glow transition-colors" to="/solar-system">3D Solar System</Link></li>
            <li><Link className="hover:text-cyan-glow transition-colors" to="/explorer">Date-wise Explorer</Link></li>
            <li><Link className="hover:text-cyan-glow transition-colors" to="/categories/planets">Planets</Link></li>
            <li><Link className="hover:text-cyan-glow transition-colors" to="/categories/deepsky">Deep Sky</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="eyebrow mb-3 flex items-center gap-2"><Info className="w-3.5 h-3.5" /> Data Sources</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Planetary data: NASA Planetary Fact Sheets. Live positions: NASA/JPL Horizons system via a serverless
            function. 3D distances and sizes are visually scaled for clarity and are labeled as such.
          </p>
        </div>
      </div>
      <div className="border-t border-white/5 py-4 text-center text-xs text-slate-500">
        Built for explorers of every age. Data never fabricated — sourced from NASA/JPL.
      </div>
    </footer>
  );
}
