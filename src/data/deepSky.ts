// All objects are real, well-documented astronomical objects with published values.
// Distances are from the cited catalog sources (Hipparcos / Gaia / NASA).

export interface DeepSkyObject {
  id: string;
  category: 'stars' | 'blackholes' | 'nebulae' | 'galaxies';
  name: string;
  catalog: string;
  type: string;
  constellation: string;
  distanceLightYears: number;
  apparentMagnitude: number;
  sizeOrMass: string;
  colorAccent: string;
  summary: string;
  facts: string[];
}

export const deepSkyObjects: DeepSkyObject[] = [
  {
    id: 'sirius',
    category: 'stars',
    name: 'Sirius',
    catalog: 'α Canis Majoris',
    type: 'A-type main-sequence + white dwarf binary',
    constellation: 'Canis Major',
    distanceLightYears: 8.6,
    apparentMagnitude: -1.46,
    sizeOrMass: 'Twice the Sun\u2019s mass, ~25× more luminous',
    colorAccent: '#bcd8ff',
    summary:
      'The brightest star in Earth\u2019s night sky, a scorching blue-white star paired with a dim white dwarf companion.',
    facts: [
      'Its brightness comes mostly from closeness — 8.6 light years away.',
      'The white dwarf companion, Sirius B, packs a star\u2019s mass into an Earth-sized ball.',
      'Ancient Egyptians used its dawn rising to predict Nile floods.',
    ],
  },
  {
    id: 'betelgeuse',
    category: 'stars',
    name: 'Betelgeuse',
    catalog: 'α Orionis',
    type: 'Red supergiant',
    constellation: 'Orion',
    distanceLightYears: 548,
    apparentMagnitude: 0.5,
    sizeOrMass: 'If placed at the Sun, its surface would reach past Mars\u2019 orbit',
    colorAccent: '#ff8a5c',
    summary:
      'A colossal, aging red supergiant marking Orion\u2019s shoulder, destined to explode as a supernova.',
    facts: [
      'Roughly 700–1,000 times the Sun\u2019s diameter.',
      'The "Great Dimming" of 2019–2020 was caused by a dust cloud from ejected material.',
      'When it explodes it will be visible in daylight, though not a threat to Earth.',
    ],
  },
  {
    id: 'proxima-centauri',
    category: 'stars',
    name: 'Proxima Centauri',
    catalog: 'α Centauri C',
    type: 'Red dwarf (M5.5Ve)',
    constellation: 'Centaurus',
    distanceLightYears: 4.24,
    apparentMagnitude: 11.13,
    sizeOrMass: 'About an eighth of the Sun\u2019s mass',
    colorAccent: '#ffb37c',
    summary:
      'The nearest star to the Sun, a faint red dwarf hosting at least two confirmed planets.',
    facts: [
      'Too dim for the naked eye despite being the closest star.',
      'Proxima b is an Earth-sized planet in the habitable zone.',
      'Emits violent flares that may strip planetary atmospheres.',
    ],
  },
  {
    id: 'polaris',
    category: 'stars',
    name: 'Polaris',
    catalog: 'α Ursae Minoris',
    type: 'F-type yellow supergiant (Cepheid variable)',
    constellation: 'Ursa Minor',
    distanceLightYears: 433,
    apparentMagnitude: 1.98,
    sizeOrMass: 'About 5.4 solar masses, ~1,200× solar luminosity',
    colorAccent: '#ffe9b8',
    summary:
      'The North Star, nearly aligned with Earth\u2019s rotation axis, making it the anchor of northern navigation.',
    facts: [
      'Its alignment will drift as Earth\u2019s axis precesses over millennia.',
      'A Cepheid variable whose brightness pulses predictably every ~4 days.',
      'Part of a triple star system with two faint companions.',
    ],
  },
  {
    id: 'sagittarius-a',
    category: 'blackholes',
    name: 'Sagittarius A*',
    catalog: 'Sgr A*',
    type: 'Supermassive black hole',
    constellation: 'Sagittarius',
    distanceLightYears: 26700,
    apparentMagnitude: 0,
    sizeOrMass: '~4.3 million solar masses; event horizon ~24 million km across',
    colorAccent: '#c99cff',
    summary:
      'The supermassive black hole at the center of the Milky Way, imaged by the Event Horizon Telescope in 2022.',
    facts: [
      'Stars orbiting it move at thousands of km/s, revealing its mass.',
      'First imaged in May 2022 after years of observation.',
      'Currently unusually quiet compared to similar black holes.',
    ],
  },
  {
    id: 'm87',
    category: 'blackholes',
    name: 'M87*',
    catalog: 'Virgo A',
    type: 'Supermassive black hole',
    constellation: 'Virgo',
    distanceLightYears: 53500000,
    apparentMagnitude: 0,
    sizeOrMass: '~6.5 billion solar masses',
    colorAccent: '#a56cff',
    summary:
      'The first black hole ever photographed (Event Horizon Telescope, 2019), with a jet 5,000 light years long.',
    facts: [
      'Its image showed the glowing accretion ring predicted by relativity.',
      'Launches a relativistic jet visible across the electromagnetic spectrum.',
      'Sits at the heart of one of the most massive galaxies known.',
    ],
  },
  {
    id: 'cygnus-x1',
    category: 'blackholes',
    name: 'Cygnus X-1',
    catalog: 'Cyg X-1',
    type: 'Stellar-mass black hole X-ray binary',
    constellation: 'Cygnus',
    distanceLightYears: 7200,
    apparentMagnitude: 8.8,
    sizeOrMass: '~21 solar masses',
    colorAccent: '#7cc7ff',
    summary:
      'One of the first black holes identified, pulling gas from a blue supergiant companion.',
    facts: [
      'The wager between Hawking and Thorne over its nature was famously settled.',
      'Accretion disk heats to millions of degrees, blazing in X-rays.',
      'Discovered in 1964 during a rocket X-ray survey.',
    ],
  },
  {
    id: 'orion-nebula',
    category: 'nebulae',
    name: 'Orion Nebula',
    catalog: 'M42',
    type: 'H II star-forming region',
    constellation: 'Orion',
    distanceLightYears: 1344,
    apparentMagnitude: 4.0,
    sizeOrMass: '~24 light years across, ~2,000 solar masses',
    colorAccent: '#ff7ab8',
    summary:
      'The closest massive star factory to Earth, visible to the naked eye as the middle "star" of Orion\u2019s sword.',
    facts: [
      'Contains the Trapezium cluster of hot young stars lighting the gas.',
      'Hubble and Webb have revealed hundreds of protoplanetary disks inside.',
      'Spans 24 light years but appears the size of the full Moon.',
    ],
  },
  {
    id: 'eagle-nebula',
    category: 'nebulae',
    name: 'Eagle Nebula',
    catalog: 'M16',
    type: 'Emission nebula with open cluster',
    constellation: 'Serpens',
    distanceLightYears: 5700,
    apparentMagnitude: 6.0,
    sizeOrMass: '~70 × 55 light years',
    colorAccent: '#5cc9a7',
    summary:
      'Home of the "Pillars of Creation" — towers of gas being sculpted and eroded by newborn stars.',
    facts: [
      'The Pillars were made famous by Hubble in 1995 and re-imaged by Webb in 2022.',
      'Young stars inside emit radiation that erodes the pillars.',
      'Several pillars are light years tall.',
    ],
  },
  {
    id: 'crab-nebula',
    category: 'nebulae',
    name: 'Crab Nebula',
    catalog: 'M1',
    type: 'Supernova remnant + pulsar',
    constellation: 'Taurus',
    distanceLightYears: 6500,
    apparentMagnitude: 8.4,
    sizeOrMass: '~11 light years across, expanding at 1,500 km/s',
    colorAccent: '#ffb56b',
    summary:
      'The shredded remains of a star that exploded in 1054 AD, recorded by Chinese astronomers.',
    facts: [
      'At its center spins a pulsar 30 times per second.',
      'The 1054 supernova was visible in daylight for weeks.',
      'Its expanding filaments were first cataloged by Messier in 1758.',
    ],
  },
  {
    id: 'ring-nebula',
    category: 'nebulae',
    name: 'Ring Nebula',
    catalog: 'M57',
    type: 'Planetary nebula',
    constellation: 'Lyra',
    distanceLightYears: 2570,
    apparentMagnitude: 8.8,
    sizeOrMass: '~1 light year across',
    colorAccent: '#7de0e6',
    summary:
      'A dying sun-like star shrugging off its outer layers — a preview of our Sun\u2019s far future.',
    facts: [
      'The central white dwarf remnant is extremely hot (~120,000 K).',
      'The "ring" is a bubble of gas seen nearly end-on.',
      'Will fade and disperse over tens of thousands of years.',
    ],
  },
  {
    id: 'andromeda',
    category: 'galaxies',
    name: 'Andromeda Galaxy',
    catalog: 'M31',
    type: 'Barred spiral galaxy',
    constellation: 'Andromeda',
    distanceLightYears: 2537000,
    apparentMagnitude: 3.44,
    sizeOrMass: '~220,000 light years across, ~1 trillion stars',
    colorAccent: '#c4b5fd',
    summary:
      'The nearest major galaxy to the Milky Way and the most distant object visible to the naked eye.',
    facts: [
      'Colliding with the Milky Way in about 4.5 billion years.',
      'Contains around a trillion stars — roughly double the Milky Way.',
      'Appears six times wider than the full Moon in long-exposure photos.',
    ],
  },
  {
    id: 'whirlpool',
    category: 'galaxies',
    name: 'Whirlpool Galaxy',
    catalog: 'M51',
    type: 'Grand-design spiral galaxy',
    constellation: 'Canes Venatici',
    distanceLightYears: 31000000,
    apparentMagnitude: 8.4,
    sizeOrMass: '~76,000 light years across',
    colorAccent: '#8ec5ff',
    summary:
      'A textbook spiral locked in a gravitational dance with the smaller galaxy NGC 5195.',
    facts: [
      'First galaxy recognized to have spiral structure (Lord Rosse, 1845).',
      'The interaction with its companion fuels intense star formation.',
      'Two supernovae have been observed in it since 2005.',
    ],
  },
  {
    id: 'sombrero',
    category: 'galaxies',
    name: 'Sombrero Galaxy',
    catalog: 'M104',
    type: 'Lenticular galaxy with bright bulge',
    constellation: 'Virgo',
    distanceLightYears: 31100000,
    apparentMagnitude: 8.0,
    sizeOrMass: '~50,000 light years across',
    colorAccent: '#ffd28a',
    summary:
      'A brilliant bulge wrapped in a dramatic dust lane, seen nearly edge-on like a wide-brimmed hat.',
    facts: [
      'Hosts one of the most massive known central black holes (~1 billion solar masses).',
      'Its halo is unusually rich in globular clusters — about 2,000.',
      'Imaged famously by Hubble in 2003.',
    ],
  },
  {
    id: 'large-magellanic-cloud',
    category: 'galaxies',
    name: 'Large Magellanic Cloud',
    catalog: 'LMC',
    type: 'Satellite dwarf irregular galaxy',
    constellation: 'Dorado / Mensa',
    distanceLightYears: 163000,
    apparentMagnitude: 0.9,
    sizeOrMass: '~14,000 light years across, ~30 billion solar masses',
    colorAccent: '#a3d9ff',
    summary:
      'The largest satellite of the Milky Way, visible from the southern hemisphere as a glowing patch.',
    facts: [
      'Hosted SN 1987A, the nearest observed supernova in modern times.',
      'Contains the Tarantula Nebula, the most active starburst region known.',
      'Will merge with the Milky Way in about 2.4 billion years.',
    ],
  },
];
