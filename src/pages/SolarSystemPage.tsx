import { useEffect, useRef, useState, useCallback } from 'react';
import { SolarSystem, type CameraMode } from '@/three/SolarSystem';
import { planets, sun } from '@/data/planets';
import { Play, Pause, Plus, Minus, RotateCcw, Compass, Sun, Info, Rocket, ArrowLeft, User, Orbit as OrbitIcon } from 'lucide-react';

export default function SolarSystemPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const systemRef = useRef<SolarSystem | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [traveling, setTraveling] = useState(false);
  const [mode, setMode] = useState<CameraMode>('orbit');
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState(2);
  const [autoRotate, setAutoRotate] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;
    const system = new SolarSystem(containerRef.current, planets, {
      onPlanetClick: (id) => setSelected(id),
    });
    system.setOnArrival(() => setTraveling(false));
    systemRef.current = system;
    return () => {
      system.dispose();
      systemRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (systemRef.current) systemRef.current.paused = paused;
  }, [paused]);
  useEffect(() => {
    if (systemRef.current) systemRef.current.speed = speed;
  }, [speed]);
  useEffect(() => {
    if (systemRef.current) systemRef.current.autoRotate = autoRotate;
  }, [autoRotate]);
  useEffect(() => {
    if (systemRef.current) systemRef.current.focusOn(selected);
  }, [selected]);

  const zoom = useCallback((f: number) => systemRef.current?.zoomBy(f), []);
  const reset = useCallback(() => {
    setTraveling(true);
    systemRef.current?.resetView();
    setSelected(null);
    setMode('orbit');
  }, []);
  const travel = useCallback((id: string) => {
    setTraveling(true);
    setSelected(id);
    setMode('orbit');
    systemRef.current?.travelTo(id);
  }, []);
  const switchMode = useCallback((m: CameraMode) => {
    setMode(m);
    systemRef.current?.setMode(m);
  }, []);

  // Mobile joystick / movement pad — read via refs inside the joystick component
  const joyRef = useRef<HTMLDivElement>(null);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0, active: false });
  const moveHold = useRef<Record<string, boolean>>({});

  useEffect(() => {
    const apply = () => {
      const s = systemRef.current;
      if (!s) return;
      const j = joyKnob.active ? joyKnob : { x: 0, y: 0 };
      const zFwd = moveHold.current['f'] ? 1 : moveHold.current['b'] ? -1 : 0;
      const xStr = moveHold.current['r'] ? 1 : moveHold.current['l'] ? -1 : 0;
      const vert = moveHold.current['u'] ? 1 : moveHold.current['d'] ? -1 : 0;
      s.setFlyInput(j.x + xStr, -j.y + zFwd);
      s.setFlyVertical(vert);
    };
    apply();
  }, [joyKnob]);

  const onJoyPointer = useCallback((e: React.PointerEvent) => {
    const el = joyRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = (e.clientX - cx) / (rect.width / 2);
    let dy = (e.clientY - cy) / (rect.height / 2);
    const len = Math.hypot(dx, dy);
    if (len > 1) { dx /= len; dy /= len; }
    setJoyKnob({ x: dx, y: dy, active: true });
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
  }, []);
  const onJoyEnd = useCallback(() => setJoyKnob({ x: 0, y: 0, active: false }), []);

  const selectedPlanet = planets.find((p) => p.id === selected);
  const isSun = selected === 'sun';
  const railBodies = [
    { id: 'sun', name: 'Sun', color: '#ff9d1c' },
    ...planets.map((p) => ({ id: p.id, name: p.name, color: p.color })),
  ];

  return (
    <div className="relative w-full h-[calc(100vh-0px)] min-h-[600px] overflow-hidden bg-navy-950">
      <div ref={containerRef} className="absolute inset-0" />

      {/* Scale notice */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 px-4 py-2 rounded-full bg-navy-900/70 border border-gold-400/30 backdrop-blur-md text-gold-300 text-xs font-display tracking-wider">
        <Info className="w-3.5 h-3.5 shrink-0" />
        Visually scaled sizes & distances — not to true scale
      </div>

      {/* Planet quick-select rail */}
      <div className="absolute left-3 top-24 bottom-40 z-10 hidden md:flex flex-col gap-1.5 overflow-y-auto no-scrollbar pr-0.5">
        {railBodies.map((b) => (
          <button
            key={b.id}
            onClick={() => travel(b.id)}
            title={`Travel to ${b.name}`}
            className={`group flex items-center gap-2 pl-1.5 pr-2.5 py-1.5 rounded-full border backdrop-blur-md transition-all ${
              selected === b.id
                ? 'bg-cyan-glow/15 border-cyan-glow/60'
                : 'bg-navy-900/60 border-white/10 hover:border-cyan-glow/40'
            }`}
          >
            <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ background: b.color, boxShadow: `0 0 8px ${b.color}` }} />
            <span className={`text-xs font-display tracking-wider transition-all ${selected === b.id ? 'text-cyan-glow w-auto' : 'text-slate-300 w-0 group-hover:w-auto group-hover:text-white overflow-hidden whitespace-nowrap'}`}>
              {b.name}
            </span>
          </button>
        ))}
      </div>

      {/* Mobile planet selector */}
      <div className="md:hidden absolute top-20 inset-x-0 z-10 px-3">
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          {railBodies.map((b) => (
            <button onClick={() => travel(b.id)} className={`shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-full border backdrop-blur-md text-xs font-display tracking-wider ${
                selected === b.id ? 'bg-cyan-glow/15 border-cyan-glow/60 text-cyan-glow' : 'bg-navy-900/60 border-white/10 text-slate-300'
              }`}
            >
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: b.color }} />
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* Travel overlay */}
      {traveling && (
        <div className="absolute inset-0 z-30 pointer-events-none flex items-center justify-center">
          <div className="px-6 py-3 rounded-full bg-navy-900/80 border border-cyan-glow/30 backdrop-blur-md font-display text-sm tracking-widest uppercase text-cyan-glow animate-pulse-soft">
            {selected ? `Travelling to ${selected === 'sun' ? 'the Sun' : selected}…` : 'Returning to space…'}
          </div>
        </div>
      )}

      {/* Camera mode + reset (desktop right rail) */}
      <div className="absolute right-3 top-20 z-10 hidden md:flex flex-col gap-1.5">
        <button
          onClick={() => switchMode('orbit')}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl border backdrop-blur-md text-xs font-display tracking-wider transition-all ${
            mode === 'orbit' ? 'bg-cyan-glow/15 border-cyan-glow/60 text-cyan-glow' : 'bg-navy-900/60 border-white/10 text-slate-300 hover:border-cyan-glow/40'
          }`}
          title="Planet Orbit mode — drag rotates 360°, right-drag pans"
        >
          <OrbitIcon className="w-4 h-4" /> Orbit
        </button>
        <button
          onClick={() => switchMode('firstperson')}
          className={`flex items-center gap-2 px-3 py-2 rounded-xl border backdrop-blur-md text-xs font-display tracking-wider transition-all ${
            mode === 'firstperson' ? 'bg-gold-400/15 border-gold-400/60 text-gold-300' : 'bg-navy-900/60 border-white/10 text-slate-300 hover:border-gold-400/40'
          }`}
          title="Free Explore mode — full 360° flight in all directions"
        >
          <User className="w-4 h-4" /> Explore
        </button>
        <button
          onClick={reset}
          className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-navy-900/60 backdrop-blur-md text-xs font-display tracking-wider text-slate-300 hover:border-cyan-glow/40"
          title="Reset camera"
        >
          <RotateCcw className="w-4 h-4" /> Reset
        </button>
      </div>

      {/* First-person controls hint */}
      {mode === 'firstperson' && (
        <div className="absolute top-36 right-3 z-10 px-3 py-2 rounded-xl bg-navy-900/70 border border-gold-400/30 backdrop-blur-md text-[11px] leading-relaxed text-slate-300 hidden md:block">
          <p className="font-display text-gold-300 tracking-wider mb-1">Free Explore</p>
          W/S fwd · A/D strafe · Q/E up-down<br />
          Arrows look · Right-drag pan · Scroll speed
        </div>
      )}

      {/* Mobile joystick + movement pad (Fly mode) */}
      {mode === 'firstperson' && (
        <div className="md:hidden absolute bottom-24 inset-x-0 z-20 px-4 flex justify-between items-end pointer-events-none">
          <div
            ref={joyRef}
            onPointerDown={onJoyPointer}
            onPointerMove={(e) => joyKnob.active && onJoyPointer(e)}
            onPointerUp={onJoyEnd}
            onPointerCancel={onJoyEnd}
            className="pointer-events-auto relative w-28 h-28 rounded-full bg-navy-900/70 border border-cyan-glow/30 backdrop-blur-md touch-none"
          >
            <div
              className="absolute w-11 h-11 rounded-full bg-cyan-glow/70 border border-cyan-glow shadow-glow"
              style={{
                left: `calc(50% + ${joyKnob.x * 30}px - 22px)`,
                top: `calc(50% + ${joyKnob.y * 30}px - 22px)`,
                transition: joyKnob.active ? 'none' : 'all 0.2s',
              }}
            />
            <span className="absolute -top-6 inset-x-0 text-center text-[9px] font-display tracking-widest uppercase text-cyan-soft">Move</span>
          </div>
          <div className="pointer-events-auto grid grid-cols-3 gap-1 touch-none">
            {([
              ['', 'u', 'ChevronUp', 'Up'],
              ['l', '', 'ChevronLeft', ''],
              ['', 'f', 'ChevronsUp', 'Fwd'],
            ] as const).slice(0, 0)}
            <button className="h-10 rounded-lg bg-navy-900/80 border border-white/10 text-slate-300 active:bg-cyan-glow/20"
              onPointerDown={() => (moveHold.current['u'] = true)}
              onPointerUp={() => (moveHold.current['u'] = false)}
              onPointerLeave={() => (moveHold.current['u'] = false)}>↑</button>
            <button className="h-10 rounded-lg bg-navy-900/80 border border-white/10 text-slate-300 active:bg-cyan-glow/20"
              onPointerDown={() => (moveHold.current['d'] = true)}
              onPointerUp={() => (moveHold.current['d'] = false)}
              onPointerLeave={() => (moveHold.current['d'] = false)}>↓</button>
            <button className="h-10 rounded-lg bg-navy-900/80 border border-white/10 text-slate-300 active:bg-cyan-glow/20"
              onPointerDown={() => (moveHold.current['f'] = true)}
              onPointerUp={() => (moveHold.current['f'] = false)}
              onPointerLeave={() => (moveHold.current['f'] = false)}>Fwd</button>
            <button className="h-10 rounded-lg bg-navy-900/80 border border-white/10 text-slate-300 active:bg-cyan-glow/20"
              onPointerDown={() => (moveHold.current['b'] = true)}
              onPointerUp={() => (moveHold.current['b'] = false)}
              onPointerLeave={() => (moveHold.current['b'] = false)}>Back</button>
            <button className="h-10 rounded-lg bg-navy-900/80 border border-white/10 text-slate-300 active:bg-cyan-glow/20"
              onPointerDown={() => (moveHold.current['l'] = true)}
              onPointerUp={() => (moveHold.current['l'] = false)}
              onPointerLeave={() => (moveHold.current['l'] = false)}>←</button>
            <button className="h-10 rounded-lg bg-navy-900/80 border border-white/10 text-slate-300 active:bg-cyan-glow/20"
              onPointerDown={() => (moveHold.current['r'] = true)}
              onPointerUp={() => (moveHold.current['r'] = false)}
              onPointerLeave={() => (moveHold.current['r'] = false)}>→</button>
          </div>
        </div>
      )}

      {/* Back to overview button */}
      {selected && (
        <button
          onClick={reset}
          className="absolute top-20 left-3 z-20 flex items-center gap-2 px-3.5 py-2 rounded-xl font-display text-xs tracking-wider uppercase bg-navy-900/80 border border-gold-400/40 text-gold-300 hover:bg-navy-800 hover:border-gold-300 transition-all backdrop-blur-md"
          title="Return to space view"
        >
          <ArrowLeft className="w-4 h-4" /> Space View
        </button>
      )}

      {/* Control bar */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 w-[calc(100%-1.5rem)] max-w-2xl">
        <div className="glass-panel px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2 justify-center">
          <button
            onClick={() => setPaused((v) => !v)}
            className="btn-cosmic !px-3.5 !py-2"
            title={paused ? 'Play animation' : 'Pause animation'}
          >
            {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            <span className="hidden sm:inline">{paused ? 'Play' : 'Pause'}</span>
          </button>

          <div className="flex items-center gap-2 min-w-[170px] flex-1 sm:flex-none">
            <span className="text-xs font-display tracking-wider text-slate-400 uppercase whitespace-nowrap hidden sm:inline">Speed</span>
            <input
              type="range"
              min={0.1}
              max={30}
              step={0.1}
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full sm:w-32"
            />
            <span className="text-xs text-cyan-glow font-display tabular-nums w-12">{speed.toFixed(1)}d/s</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button onClick={() => zoom(0.8)} className="btn-ghost !px-2.5 !py-2" title="Zoom in"><Plus className="w-4 h-4" /></button>
            <button onClick={() => zoom(1.25)} className="btn-ghost !px-2.5 !py-2" title="Zoom out"><Minus className="w-4 h-4" /></button>
            <button
              onClick={() => setAutoRotate((v) => !v)}
              className={`btn-ghost !px-2.5 !py-2 ${autoRotate ? '!border-cyan-glow/60 !text-cyan-glow' : ''}`}
              title="Toggle camera rotation"
            >
              <Compass className={`w-4 h-4 ${autoRotate ? 'animate-spin-slow' : ''}`} />
            </button>
            <button onClick={reset} className="btn-ghost !px-2.5 !py-2" title="Reset view"><RotateCcw className="w-4 h-4" /></button>
          </div>
        </div>
      </div>

      {/* Info panel */}
      {selected && (
        <aside className="absolute top-32 md:top-20 right-3 bottom-28 z-20 w-[min(24rem,calc(100%-1.5rem))] glass-panel overflow-y-auto">
          <div className="p-5">
            <div className="flex items-start justify-between gap-2 mb-3">
              <div>
                <p className="eyebrow mb-1">{isSun ? 'Star · G2V' : selectedPlanet?.type}</p>
                <h2 className="font-display text-2xl font-bold tracking-wider text-white">{isSun ? sun.name : selectedPlanet?.name}</h2>
              </div>
              <button
                onClick={reset}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
                aria-label="Back to Solar System overview"
                title="Back to Solar System overview"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            </div>
            <button onClick={() => travel(selected)} className="btn-gold w-full mb-4 !py-2.5">
              <Rocket className="w-4 h-4" /> Travel to {isSun ? 'the Sun' : selectedPlanet?.name}
            </button>
            {isSun ? <SunBody /> : selectedPlanet ? <PlanetBody id={selectedPlanet.id} /> : null}
          </div>
        </aside>
      )}

      {/* Hint */}
      {!selected && (
        <div className="absolute bottom-24 right-4 z-10 hidden sm:flex items-center gap-2 text-xs text-slate-400 font-display tracking-wider bg-navy-900/50 border border-white/10 rounded-full px-3 py-1.5 backdrop-blur-md">
          <Sun className="w-3.5 h-3.5 text-gold-400" /> Drag to look · Scroll to zoom · Click a planet to travel
        </div>
      )}
    </div>
  );
}

function SunBody() {
  return (
    <div>
      <p className="eyebrow mb-1">Star · G2V</p>
      <h2 className="section-title !text-2xl mb-4">{sun.name}</h2>
      <div className="grid grid-cols-2 gap-3 mb-4">
        <Stat label="Diameter" value={`${sun.diameterKm.toLocaleString()} km`} />
        <Stat label="Mass" value={`${sun.massEarth.toLocaleString()} × Earth`} />
        <Stat label="Surface temp" value={`${sun.surfaceTempC.toLocaleString()} °C`} />
        <Stat label="Core temp" value={`${(sun.coreTempC / 1e6).toFixed(0)} million °C`} />
        <Stat label="Age" value={`${sun.ageBillionYears} billion yrs`} />
      </div>
      <p className="text-sm text-slate-300 leading-relaxed mb-3">{sun.composition}</p>
      <ul className="space-y-2">
        {sun.facts.map((f) => (
          <li key={f} className="text-sm text-slate-300 flex gap-2 leading-relaxed">
            <span className="text-gold-400 mt-0.5 shrink-0">✦</span>{f}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PlanetBody({ id }: { id: string }) {
  const p = planets.find((x) => x.id === id)!;
  return (
    <div>
      <p className="eyebrow mb-1">{p.type}</p>
      <h2 className="section-title !text-2xl mb-1">{p.name}</h2>
      <p className="text-xs text-slate-500 mb-4">{p.discovery}</p>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Stat label="Diameter" value={`${p.diameterKm.toLocaleString()} km`} />
        <Stat label="Mass" value={`${p.massEarth < 0.1 ? p.massEarth.toFixed(3) : p.massEarth.toLocaleString()} × Earth`} />
        <Stat label="Gravity" value={`${p.gravityMs2} m/s²`} />
        <Stat label="Day length" value={`${Math.abs(p.dayLengthHours).toLocaleString()} h${p.dayLengthHours < 0 ? ' (retro)' : ''}`} />
        <Stat label="Year length" value={p.yearLengthDays >= 1000 ? `${(p.yearLengthDays / 365.25).toFixed(1)} Earth yrs` : `${p.yearLengthDays} days`} />
        <Stat label="Distance from Sun" value={`${p.distanceFromSunMillionKm.toLocaleString()} M km`} />
        <Stat label="Mean temp" value={`${p.meanTempC} °C`} />
        <Stat label="Moons" value={`${p.moonCount}`} />
      </div>

      <div className="rounded-xl bg-navy-800/60 border border-white/5 p-3 mb-4">
        <p className="stat-label mb-1">Atmosphere</p>
        <p className="text-sm text-slate-300 leading-relaxed">{p.atmosphere}</p>
      </div>

      <h3 className="eyebrow mb-2 flex items-center gap-2"><Info className="w-3 h-3" /> Highlights</h3>
      <ul className="space-y-2 mb-4">
        {p.facts.map((f) => (
          <li key={f} className="text-sm text-slate-300 flex gap-2 leading-relaxed">
            <span className="text-cyan-glow mt-0.5 shrink-0">✦</span>{f}
          </li>
        ))}
      </ul>

      {p.moons && p.moons.length > 0 && (
        <>
          <h3 className="eyebrow mb-2">Notable moons</h3>
          <div className="space-y-2">
            {p.moons.map((m) => (
              <div key={m.name} className="rounded-xl bg-navy-800/60 border border-white/5 p-3">
                <div className="flex justify-between items-baseline">
                  <p className="font-display text-sm font-semibold text-white">{m.name}</p>
                  <p className="text-xs text-cyan-soft tabular-nums">{m.diameterKm.toLocaleString()} km · {Math.abs(m.orbitalPeriodDays)} d</p>
                </div>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed">{m.note}</p>
              </div>
            ))}
          </div>
        </>
      )}

      <p className="mt-4 text-[11px] text-slate-500 flex items-start gap-1.5">
        <Info className="w-3 h-3 mt-0.5 shrink-0" />
        Figures from NASA Planetary Fact Sheets. 3D view uses scaled visuals.
      </p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-navy-800/60 border border-white/5 px-3 py-2">
      <p className="stat-label">{label}</p>
      <p className="stat-value !text-sm">{value}</p>
    </div>
  );
}
