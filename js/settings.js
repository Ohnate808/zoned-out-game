// Zoned Out: every tuning number in one place. Change numbers here, then run: npm run simulate
// Changing TILES or ROADS changes what every seed deals.
const SETTINGS = {
  release: 11, // the version number players see. Goes up with every launch; VERSIONS.md lists them all
  version: 3, // raise this when a rule change means old saved games no longer make sense
  board: 8,
  musicVolume: 0.5, // the background music, from 0 (silent) to 1
  // New games pick a seed from the first row. Each row is [lowest seed, highest seed, empty squares between
  // the river and every wall]. Older seeds keep their old river, so old challenge links still match:
  // to change the margin, add a new row at the top. Seeds in no row are the oldest, and start at a wall.
  SEEDS: [[1000000, 9999999, 1], [100000, 999999, 2]],

  // How many of each tile are in the deck of 40.
  TILES: {
    zones: { home: 13, shop: 7, ind: 6, park: 4 },
    always: ['school', 'library', 'clinic', 'bakery', 'power', 'water', 'sewage', 'chem'],
    sometimes: ['landfill', 'stadium', 'fire', 'retire'], sometimesCount: 2
  },
  // Road shapes: I straight, L corner, T junction, X crossroads, D dead end, O no road.
  // zones must add up to 30 and special to 10.
  ROADS: {
    zones: { I: 8, L: 7, T: 9, X: 3, D: 2, O: 1 },
    special: { I: 3, L: 3, T: 4 }
  },

  // Bad neighbors: [reach in tiles, harm when touching, kind]. Harm is multiplied by farHarm beyond 1 tile.
  NUISANCE: {
    sewage: [3, 34, 'smell'], landfill: [3, 28, 'smell'], chem: [3, 40, 'fumes'],
    power: [1, 22, 'smog'], ind: [1, 14, 'smog'], stadium: [1, 20, 'noise']
  },
  farHarm: 1 / 2,
  parkShield: 1 / 2, // harm is multiplied by this when a park touches the building

  // Good neighbors: mood added to homes within likeReach tiles. Only the first likeMax of each kind count.
  LIKES: { park: 12, school: 8, library: 8, clinic: 6, bakery: 8, fire: 6, shop: 5 },
  likeReach: 2, likeMax: 2,
  moodStart: { home: 58, other: 82 },
  riverBonus: 6, stadiumShopBonus: 10,

  // Points. There is no maximum: every tile earns its own, and they add up.
  // Home: mood x how many of the 6 needs it can drive to x its block bonus.
  // Shop: mood x homes within customerDrive tiles by road. Factory: this many x the size of its group.
  // Everything else with a mood: its mood.
  SCORE: {
    blocks: [[5, 2], [3, 1.5]], // homes touching: [at least this many, multiply by]
    customerDrive: 4, factory: 50
  },
  // The rival also values a happy city with few loose roads, because those pay off later.
  RIVAL: { mood: 10, looseRoad: 5 },

  // Newspaper: a bad pair's story is worth its harm, plus these. The biggest story leads.
  NEWS: { special: 20, touching: 8 }
};
if (typeof module !== 'undefined') module.exports = SETTINGS;
