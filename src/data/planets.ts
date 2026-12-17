// All physical & orbital data from NASA Planetary Fact Sheets
// https://nssdc.gsfc.nasa.gov/planetary/factsheet/
// "Never fabricate": true values are used for info panels.
// 3D scene values (size, orbit distance, period) are VISUAL SCALES, clearly labeled.

export interface Moon {
  name: string;
  diameterKm: number;
  orbitalPeriodDays: number;
  note: string;
}

export interface Planet {
  id: string;
  name: string;
  type: string;
  color: string;
  emissive?: string;
  // True values (NASA fact sheets)
  diameterKm: number;
  massEarth: number; // relative to Earth (Sun = 333,000)
  gravityMs2: number;
  dayLengthHours: number;
  yearLengthDays: number;
  distanceFromSunMillionKm: number; // semi-major axis
  distanceFromSunAu: number;
  meanTempC: number;
  moonCount: number;
  atmosphere: string;
  discovery: string;
  // Orbital elements (J2000, for Horizons-style positioning / ellipse drawing)
  orbit: {
    semiMajorAxisAu: number;
    eccentricity: number;
    inclinationDeg: number;
    longitudeOfAscendingNodeDeg: number;
    longitudeOfPerihelionDeg: number;
    meanLongitudeAtJ2000Deg: number;
  };
  // Visual scale for 3D scene (clearly labeled "not to true scale")
  visual: {
    radius: number; // scene units
    orbitRadius: number; // scene units
    orbitPeriodDays: number; // used with speed control
    rotationPeriodHours: number; // sign = retrograde
    tiltDeg: number;
  };
  hasRings: boolean;
  ringInner?: number;
  ringOuter?: number;
  facts: string[];
  moons?: Moon[];
}

export const planets: Planet[] = [
  {
    id: 'mercury',
    name: 'Mercury',
    type: 'Terrestrial planet',
    color: '#a68d7c',
    diameterKm: 4879,
    massEarth: 0.055,
    gravityMs2: 3.7,
    dayLengthHours: 4222.6, // solar day
    yearLengthDays: 88.0,
    distanceFromSunMillionKm: 57.9,
    distanceFromSunAu: 0.387,
    meanTempC: 167,
    moonCount: 0,
    atmosphere: 'Trace atmosphere: oxygen, sodium, hydrogen, helium, potassium',
    discovery: 'Known since ancient times',
    orbit: { semiMajorAxisAu: 0.387, eccentricity: 0.2056, inclinationDeg: 7.0, longitudeOfAscendingNodeDeg: 48.3, longitudeOfPerihelionDeg: 77.5, meanLongitudeAtJ2000Deg: 252.3 },
    visual: { radius: 0.6, orbitRadius: 10, orbitPeriodDays: 88, rotationPeriodHours: 1407.6, tiltDeg: 0.03 },
    hasRings: false,
    facts: [
      'Smallest planet in the Solar System — only slightly larger than Earth\u2019s Moon.',
      'A year lasts 88 Earth days, but one solar day lasts 176 Earth days.',
      'Temperature swings from -180°C at night to 430°C in daytime.',
      'Despite being closest to the Sun, it is not the hottest planet — Venus is.',
    ],
  },
  {
    id: 'venus',
    name: 'Venus',
    type: 'Terrestrial planet',
    color: '#e8cda0',
    diameterKm: 12104,
    massEarth: 0.815,
    gravityMs2: 8.9,
    dayLengthHours: 2802,
    yearLengthDays: 224.7,
    distanceFromSunMillionKm: 108.2,
    distanceFromSunAu: 0.723,
    meanTempC: 464,
    moonCount: 0,
    atmosphere: 'Dense CO₂ atmosphere with sulfuric acid clouds; 92 bar surface pressure',
    discovery: 'Known since ancient times',
    orbit: { semiMajorAxisAu: 0.723, eccentricity: 0.0068, inclinationDeg: 3.4, longitudeOfAscendingNodeDeg: 76.7, longitudeOfPerihelionDeg: 131.6, meanLongitudeAtJ2000Deg: 181.8 },
    visual: { radius: 0.85, orbitRadius: 13.5, orbitPeriodDays: 224.7, rotationPeriodHours: -5832.5, tiltDeg: 177.4 },
    hasRings: false,
    facts: [
      'Hottest planet in the Solar System at about 464°C — hotter than Mercury.',
      'Rotates backwards (retrograde): the Sun rises in the west and sets in the east.',
      'Its day is longer than its year — 243 Earth days to rotate once.',
      'Surface pressure equals being 900 m deep in Earth\u2019s ocean.',
    ],
  },
  {
    id: 'earth',
    name: 'Earth',
    type: 'Terrestrial planet',
    color: '#2f7fb8',
    diameterKm: 12756,
    massEarth: 1,
    gravityMs2: 9.8,
    dayLengthHours: 24,
    yearLengthDays: 365.25,
    distanceFromSunMillionKm: 149.6,
    distanceFromSunAu: 1,
    meanTempC: 15,
    moonCount: 1,
    atmosphere: 'Nitrogen 78%, oxygen 21%, argon, CO₂ and trace gases',
    discovery: 'Our home world',
    orbit: { semiMajorAxisAu: 1.0, eccentricity: 0.0167, inclinationDeg: 0.0, longitudeOfAscendingNodeDeg: -11.3, longitudeOfPerihelionDeg: 102.9, meanLongitudeAtJ2000Deg: 100.5 },
    visual: { radius: 0.9, orbitRadius: 18, orbitPeriodDays: 365.25, rotationPeriodHours: 23.9, tiltDeg: 23.4 },
    hasRings: false,
    moons: [
      { name: 'The Moon', diameterKm: 3475, orbitalPeriodDays: 27.3, note: 'Tidally locked; stabilizes Earth\u2019s axial tilt and drives ocean tides.' },
    ],
    facts: [
      'The only known world with liquid surface water and confirmed life.',
      'Its magnetic field deflects the solar wind and channels auroras.',
      'Plate tectonics continuously recycles the crust — unique among known planets.',
      'The Moon formed about 4.5 billion years ago, likely from a giant impact.',
    ],
  },
  {
    id: 'mars',
    name: 'Mars',
    type: 'Terrestrial planet',
    color: '#c1552f',
    diameterKm: 6792,
    massEarth: 0.107,
    gravityMs2: 3.7,
    dayLengthHours: 24.7,
    yearLengthDays: 687.0,
    distanceFromSunMillionKm: 228.0,
    distanceFromSunAu: 1.524,
    meanTempC: -65,
    moonCount: 2,
    atmosphere: 'Thin CO₂ atmosphere, about 1% of Earth\u2019s surface pressure',
    discovery: 'Known since ancient times',
    orbit: { semiMajorAxisAu: 1.524, eccentricity: 0.0934, inclinationDeg: 1.9, longitudeOfAscendingNodeDeg: 49.6, longitudeOfPerihelionDeg: 336.1, meanLongitudeAtJ2000Deg: -4.6 },
    visual: { radius: 0.7, orbitRadius: 23.5, orbitPeriodDays: 687, rotationPeriodHours: 24.6, tiltDeg: 25.2 },
    hasRings: false,
    moons: [
      { name: 'Phobos', diameterKm: 22.5, orbitalPeriodDays: 0.32, note: 'Orbits faster than Mars rotates; slowly spiraling inward.' },
      { name: 'Deimos', diameterKm: 12.4, orbitalPeriodDays: 1.26, note: 'Tiny, irregular moon likely a captured asteroid.' },
    ],
    facts: [
      'Home to Olympus Mons, the tallest volcano known — about 21 km high.',
      'Valles Marineris is a canyon system that would span the United States.',
      'Global dust storms can shroud the entire planet for weeks.',
      'Polar caps are made of water ice and frozen CO₂ (dry ice).',
    ],
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    type: 'Gas giant',
    color: '#c8a06a',
    diameterKm: 142984,
    massEarth: 317.8,
    gravityMs2: 24.8,
    dayLengthHours: 9.9,
    yearLengthDays: 4331,
    distanceFromSunMillionKm: 778.5,
    distanceFromSunAu: 5.203,
    meanTempC: -110,
    moonCount: 95,
    atmosphere: 'Hydrogen 90%, helium 10%, with ammonia cloud decks',
    discovery: 'Known since ancient times; moons found by Galileo, 1610',
    orbit: { semiMajorAxisAu: 5.203, eccentricity: 0.0489, inclinationDeg: 1.3, longitudeOfAscendingNodeDeg: 100.5, longitudeOfPerihelionDeg: 14.8, meanLongitudeAtJ2000Deg: 34.4 },
    visual: { radius: 2.7, orbitRadius: 33, orbitPeriodDays: 4331, rotationPeriodHours: 9.9, tiltDeg: 3.1 },
    hasRings: true,
    ringInner: 2.9,
    ringOuter: 3.6,
    moons: [
      { name: 'Io', diameterKm: 3643, orbitalPeriodDays: 1.77, note: 'The most volcanically active body in the Solar System.' },
      { name: 'Europa', diameterKm: 3122, orbitalPeriodDays: 3.55, note: 'Ice shell over a global saltwater ocean — a prime target in the search for life.' },
      { name: 'Ganymede', diameterKm: 5268, orbitalPeriodDays: 7.15, note: 'Largest moon in the Solar System — bigger than Mercury.' },
      { name: 'Callisto', diameterKm: 4821, orbitalPeriodDays: 16.7, note: 'One of the most heavily cratered surfaces known.' },
    ],
    facts: [
      'More massive than all other planets combined — about 318 Earths.',
      'The Great Red Spot is a storm larger than Earth, raging for centuries.',
      'Has the shortest day of any planet: under 10 hours.',
      'Its magnetic field is the strongest of any planet, ~20,000× Earth\u2019s.',
    ],
  },
  {
    id: 'saturn',
    name: 'Saturn',
    type: 'Gas giant',
    color: '#e3c78a',
    diameterKm: 120536,
    massEarth: 95.2,
    gravityMs2: 10.4,
    dayLengthHours: 10.7,
    yearLengthDays: 10747,
    distanceFromSunMillionKm: 1434.0,
    distanceFromSunAu: 9.537,
    meanTempC: -140,
    moonCount: 146,
    atmosphere: 'Hydrogen and helium with ammonia-ice haze layers',
    discovery: 'Known since ancient times; rings seen by Galileo, 1610',
    orbit: { semiMajorAxisAu: 9.537, eccentricity: 0.0565, inclinationDeg: 2.5, longitudeOfAscendingNodeDeg: 113.7, longitudeOfPerihelionDeg: 92.6, meanLongitudeAtJ2000Deg: 49.9 },
    visual: { radius: 2.35, orbitRadius: 43, orbitPeriodDays: 10747, rotationPeriodHours: 10.7, tiltDeg: 26.7 },
    hasRings: true,
    ringInner: 2.3,
    ringOuter: 3.4,
    moons: [
      { name: 'Titan', diameterKm: 5150, orbitalPeriodDays: 15.9, note: 'Thick nitrogen atmosphere and lakes of liquid methane.' },
      { name: 'Enceladus', diameterKm: 504, orbitalPeriodDays: 1.37, note: 'Erupts water plumes from a subsurface ocean at its south pole.' },
      { name: 'Mimas', diameterKm: 396, orbitalPeriodDays: 0.94, note: 'Scarred by the giant Herschel crater, a third of its diameter.' },
      { name: 'Iapetus', diameterKm: 1469, orbitalPeriodDays: 79.3, note: 'One hemisphere is dark, the other bright.' },
    ],
    facts: [
      'Least dense planet — it would float in water (density 0.69 g/cm³).',
      'Its rings are mostly water ice, hundreds of meters thick but 280,000 km wide.',
      'Titan is the only moon with a substantial atmosphere.',
      'A hexagon-shaped jet stream circles its north pole.',
    ],
  },
  {
    id: 'uranus',
    name: 'Uranus',
    type: 'Ice giant',
    color: '#9fd8dc',
    diameterKm: 51118,
    massEarth: 14.5,
    gravityMs2: 8.9,
    dayLengthHours: 17.2,
    yearLengthDays: 30589,
    distanceFromSunMillionKm: 2871.0,
    distanceFromSunAu: 19.191,
    meanTempC: -195,
    moonCount: 28,
    atmosphere: 'Hydrogen, helium and methane — methane gives its cyan color',
    discovery: 'William Herschel, 1781 — first planet found with a telescope',
    orbit: { semiMajorAxisAu: 19.191, eccentricity: 0.0464, inclinationDeg: 0.8, longitudeOfAscendingNodeDeg: 74.0, longitudeOfPerihelionDeg: 170.9, meanLongitudeAtJ2000Deg: 313.2 },
    visual: { radius: 1.5, orbitRadius: 53.5, orbitPeriodDays: 30589, rotationPeriodHours: -17.2, tiltDeg: 97.8 },
    hasRings: true,
    ringInner: 1.7,
    ringOuter: 2.1,
    moons: [
      { name: 'Titania', diameterKm: 1577, orbitalPeriodDays: 8.7, note: 'Largest Uranian moon, with huge fault canyons.' },
      { name: 'Miranda', diameterKm: 472, orbitalPeriodDays: 1.41, note: 'Has a 20 km cliff — Verona Rupes, possibly the tallest known.' },
    ],
    facts: [
      'Rolls around the Sun on its side, tilted 98 degrees.',
      'Coldest atmosphere of any planet, down to about -224°C.',
      'First planet discovered with a telescope (1781).',
      'Each pole gets 42 years of continuous sunlight, then 42 years of night.',
    ],
  },
  {
    id: 'neptune',
    name: 'Neptune',
    type: 'Ice giant',
    color: '#4466d8',
    diameterKm: 49528,
    massEarth: 17.1,
    gravityMs2: 11.2,
    dayLengthHours: 16.1,
    yearLengthDays: 59800,
    distanceFromSunMillionKm: 4495.0,
    distanceFromSunAu: 30.069,
    meanTempC: -200,
    moonCount: 16,
    atmosphere: 'Hydrogen, helium and methane; fast supersonic winds',
    discovery: 'Le Verrier & Galle, 1846 — found by mathematical prediction',
    orbit: { semiMajorAxisAu: 30.069, eccentricity: 0.0095, inclinationDeg: 1.8, longitudeOfAscendingNodeDeg: 131.8, longitudeOfPerihelionDeg: 44.96, meanLongitudeAtJ2000Deg: -55.1 },
    visual: { radius: 1.45, orbitRadius: 63, orbitPeriodDays: 59800, rotationPeriodHours: 16.1, tiltDeg: 28.3 },
    hasRings: true,
    ringInner: 1.8,
    ringOuter: 2.2,
    moons: [
      { name: 'Triton', diameterKm: 2707, orbitalPeriodDays: -5.88, note: 'Orbits backwards — a captured Kuiper Belt object with nitrogen geysers.' },
      { name: 'Nereid', diameterKm: 340, orbitalPeriodDays: 360.1, note: 'One of the most eccentric moon orbits known.' },
    ],
    facts: [
      'Winds reach 2,100 km/h — the fastest in the Solar System.',
      'Discovered in 1846 by math, before anyone observed it directly.',
      'Radiates more than twice the energy it receives from the Sun.',
      'One Neptunian year lasts about 165 Earth years.',
    ],
  },
];

export const sun = {
  name: 'The Sun',
  type: 'G-type main-sequence star (G2V)',
  diameterKm: 1392700,
  massEarth: 333000,
  surfaceTempC: 5505,
  coreTempC: 15000000,
  ageBillionYears: 4.6,
  composition: 'Hydrogen 73%, helium 25%, heavier elements 2%',
  facts: [
    'Contains 99.86% of all mass in the Solar System.',
    'Fuses about 600 million tons of hydrogen every second.',
    'Light takes 8 minutes 20 seconds to reach Earth.',
    'In about 5 billion years it will swell into a red giant.',
  ],
};
