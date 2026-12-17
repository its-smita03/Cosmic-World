import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Telescope } from 'lucide-react';

const links = [
  { to: '/', label: 'Home' },
  { to: '/solar-system', label: 'Solar System' },
  { to: '/explorer', label: 'Date Explorer' },
  { to: '/categories/planets', label: 'Planets' },
  { to: '/categories/moons', label: 'Moons' },
  { to: '/categories/stars', label: 'Stars' },
  { to: '/categories/blackholes', label: 'Black Holes' },
  { to: '/categories/nebulae', label: 'Nebulae' },
  { to: '/categories/galaxies', label: 'Galaxies' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 border-b border-cyan-glow/10 bg-navy-950/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group" onClick={() => setOpen(false)}>
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-cosmic-500 to-cyan-dim flex items-center justify-center shadow-glow group-hover:scale-105 transition-transform">
              <Telescope className="w-5 h-5 text-white" />
            </span>
            <span className="font-display font-extrabold tracking-widest text-white text-sm sm:text-base">
              MY <span className="text-cyan-glow">COSMIC</span> WORLD
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-xs font-display font-semibold tracking-wider uppercase transition-colors ${
                    isActive ? 'text-cyan-glow bg-cyan-glow/10' : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          <button
            className="lg:hidden p-2 rounded-lg text-slate-200 hover:bg-white/10"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="lg:hidden border-t border-cyan-glow/10 bg-navy-900/95 backdrop-blur-xl px-4 py-3">
          <div className="grid grid-cols-2 gap-1">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-3 rounded-lg text-sm font-display font-semibold tracking-wider uppercase text-center ${
                    isActive ? 'text-cyan-glow bg-cyan-glow/10' : 'text-slate-300 hover:bg-white/5'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
