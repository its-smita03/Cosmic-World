// Heliocentric positions from J2000 orbital elements (JPL approximate-elements method).
// Accuracy is a fraction of a degree for the inner planets over +/- a few centuries.
// Values are TRUE orbital elements from the NASA/JPL fact sheets; only scene scaling happens elsewhere.

import type { Planet } from '@/data/planets';

const DEG = Math.PI / 180;
const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);

export function daysSinceJ2000(date: Date): number {
  return (date.getTime() - J2000_MS) / 86400000;
}

export function solveKepler(M: number, e: number): number {
  let E = M;
  for (let i = 0; i < 10; i++) {
    E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
  }
  return E;
}

export interface Heliocentric {
  /** Ecliptic heliocentric coordinates in AU (x toward vernal equinox, z north) */
  x: number;
  y: number;
  z: number;
  /** Distance from Sun in AU */
  rAu: number;
  /** Ecliptic longitude in degrees (0-360) */
  eclipticLonDeg: number;
  /** Ecliptic latitude in degrees */
  eclipticLatDeg: number;
}

export function heliocentricPosition(planet: Planet, days: number): Heliocentric {
  const o = planet.orbit;
  const n = 360 / planet.yearLengthDays; // mean motion deg/day (sidereal year)
  const L = ((o.meanLongitudeAtJ2000Deg + n * days) % 360 + 360) % 360;
  const wBar = o.longitudeOfPerihelionDeg;
  const M = (((L - wBar) % 360) + 360) % 360;
  const E = solveKepler(M * DEG, o.eccentricity);
  const a = o.semiMajorAxisAu;
  const xv = a * (Math.cos(E) - o.eccentricity);
  const yv = a * Math.sqrt(1 - o.eccentricity * o.eccentricity) * Math.sin(E);
  const v = Math.atan2(yv, xv);
  const r = Math.sqrt(xv * xv + yv * yv);
  const N = o.longitudeOfAscendingNodeDeg * DEG;
  const i = o.inclinationDeg * DEG;
  const w = (wBar - o.longitudeOfAscendingNodeDeg) * DEG;
  const u = v + w;
  const xh = r * (Math.cos(N) * Math.cos(u) - Math.sin(N) * Math.sin(u) * Math.cos(i));
  const yh = r * (Math.sin(N) * Math.cos(u) + Math.cos(N) * Math.sin(u) * Math.cos(i));
  const zh = r * Math.sin(u) * Math.sin(i);
  return {
    x: xh,
    y: yh,
    z: zh,
    rAu: r,
    eclipticLonDeg: (((Math.atan2(yh, xh) / DEG) % 360) + 360) % 360,
    eclipticLatDeg: (Math.asin(zh / r) / DEG),
  };
}

export function distanceBetween(p1: Heliocentric, p2: Heliocentric): number {
  const dx = p1.x - p2.x, dy = p1.y - p2.y, dz = p1.z - p2.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

export function formatDistanceAu(au: number): string {
  return au < 0.01 ? au.toExponential(2) : au.toFixed(3);
}

export const zodiacSigns = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];

export function zodiacOf(lonDeg: number): string {
  return zodiacSigns[Math.floor((((lonDeg % 360) + 360) % 360) / 30)];
}
