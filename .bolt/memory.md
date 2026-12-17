# Project memory

## Product intent & audience

- "MY COSMIC WORLD": a complete, professional astronomy education/exploration website (Vite + React SPA).
- Audience: general public / space enthusiasts; content must be accessible and mobile-friendly.
- Core features: animated cosmic homepage, interactive 3D solar system, deep-sky category pages (planets, moons, stars, black holes, nebulae, galaxies), and a date-wise planetary position explorer.
- Accuracy is a hard requirement: never fabricate astronomical data; use NASA fact-sheet values and NASA/JPL Horizons for positions; visually scaled 3D sizes/distances must be clearly labeled.

## Brand personality & voice

- Premium, awe-inspiring, scientific tone — evokes wonder while staying factual.
- Educational but not dry; precise data presentation (AU, km, ecliptic coordinates, zodiac constellation).

## Visual design & UX direction

- Theme palette: deep navy blue, midnight blue, cosmic purple, electric cyan, golden orange (dark cosmic aesthetic).
- Typography: Tailwind utility classes only (`font-semibold`, not `font-600` — invalid).
- Layout: full-screen hero with animated starfield/meteors/orbit rings; 3D canvas is the centerpiece of the solar system page with a side rail planet selector and slide-in detail info panel.
- 3D scene: Three.js — Sun + 8 planets, procedural canvas textures (Earth continents/clouds, Jupiter's Great Red Spot, cratered Mercury), Saturn's rings with Cassini division, tilted Uranus, glowing starfield, nebula backdrop, orbit lines, atmospheres/clouds/labels, cinematic planet travel.
- Deep-sky cards use real space photography (Pexels imagery).
- Prominent "visually scaled, not true scale" banner on the 3D page.

## Decisions, constraints & rationale

- Three.js + React hooks + lucide-react icons + Tailwind; `@/` path alias for imports; no extra UI/icon packages (per `.bolt/prompt` global instructions).
- Kepler-based orbital mechanics (JPL approximate-elements algorithm) shared module used by both the 3D scene and date explorer — ensures consistency and offline fallback.
- NASA/JPL Horizons data fetched via a serverless edge function (server-side) with fallback to the local Kepler math; deployed and verified (e.g., Earth 1.016 AU on 1969-07-20). Date explorer range: 1800–2200.
- Planet data from NASA fact sheets: diameter, gravity, temperature, atmosphere, notable moons, highlights. Deep-sky objects limited to well-documented cataloged entries.
- Starfield backdrop component uses a default export; deep-sky pages combined under a single route for stars/black holes/nebulae/galaxies.
- **Full 6-DOF camera navigation implemented (verified via typecheck/build/lint):**
  - Two modes: "Orbit" (orbit any selected planet, unrestricted above/below/front/back angles) and "Free Explore" (true free-flight, unlimited horizontal + vertical look).
  - Controls: left-drag rotate all directions, right-drag pan, wheel zoom/speed, W/S/A/D move, Q/E down/up, arrow keys look; tap without drag still selects planets (no control conflict).
  - Mobile: virtual joystick (horizontal flight) + six-button movement pad shown in Explore mode; Reset Camera button clears pan and returns to overview.
  - Smooth movement with inertia; camera can move around/behind planets.
- Build, typecheck, and lint pass cleanly.

## Open questions & assumptions

- Assumed edge-function serverless environment is available for Horizons proxying (CORS/API-key handling kept server-side; no tokens stored in code/memory).
- Procedural canvas textures were chosen over real texture assets — may want higher-fidelity textures later.
- Pexels image sourcing for category cards is current; image URLs may need periodic refreshing.
- Mobile camera controls not physically tested on touch hardware; pending polish: icon-based movement-pad labels and more robust suppression of page scroll behind the joystick.