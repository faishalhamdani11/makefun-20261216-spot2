// Grand Bazaar Atlas — the atlas of twelve markets.
// Each scene is a market on the world tour: its own sky, landmark, goods,
// crowd outfits and weather. Every scene hides exactly 8 differences of
// 6 kinds (missing, colour, moved, added, number, size): 12 x 8 = 96.

export const DIFFERENCE_KINDS = ['missing', 'colour', 'moved', 'added', 'number', 'size'];

// Scene-local picture coordinates: every picture is 612 x 328.
export const PICTURE_W = 612;
export const PICTURE_H = 328;

// The eight hunt targets that exist in every market painting. The painter
// draws each target normally on the left picture and changed on the right
// picture when the scene's difference list names it. Positions are where
// the target is painted, so clicks and markers land on the real element.
export const HUNT_TARGETS = [
  { id: 'catOnCrates',    x: 88,  y: 252, r: 30, label: 'the cat on the crates' },
  { id: 'awningStripe',   x: 306, y: 128, r: 34, label: 'the middle awning' },
  { id: 'barrelByStall',  x: 512, y: 262, r: 30, label: 'the barrel by the stall' },
  { id: 'roofBird',       x: 452, y: 62,  r: 28, label: 'the bird on the roof' },
  { id: 'priceSign',      x: 168, y: 168, r: 32, label: 'the price sign' },
  { id: 'pottedPlant',    x: 556, y: 286, r: 30, label: 'the potted plant' },
  { id: 'lanternString',  x: 189, y: 72,  r: 30, label: 'the hanging lantern' },
  { id: 'shopperHat',     x: 386, y: 196, r: 30, label: "the shopper's hat" },
];

// How each target changes when it is one of the scene's differences.
// Rotating the kind per scene means the same market furniture hides a
// different kind of change on every stop of the tour.
const TARGET_CHANGES = {
  catOnCrates:   ['missing', 'colour', 'moved', 'size'],
  awningStripe:  ['colour', 'missing', 'colour', 'size'],
  barrelByStall: ['moved', 'missing', 'colour', 'added'],
  roofBird:      ['added', 'missing', 'colour', 'moved'],
  priceSign:     ['number', 'colour', 'number', 'missing'],
  pottedPlant:   ['size', 'missing', 'colour', 'added'],
  lanternString: ['colour', 'missing', 'added', 'size'],
  shopperHat:    ['colour', 'missing', 'size', 'moved'],
};

export function differencesForScene(sceneIndex) {
  return HUNT_TARGETS.map((target, i) => {
    const options = TARGET_CHANGES[target.id];
    const kind = options[(sceneIndex + i) % options.length];
    return { ...target, kind, found: false };
  });
}

export const SCENES = [
  { name: 'Dawn Bazaar', city: 'Marrakech', landmark: 'minaret', goods: 'spices',
    sky: ['#ffd9a0', '#ff9e7a'], sun: '#fff3c4', ground: '#c97b4a', roofs: '#a44a3a',
    walls: ['#f2c894', '#e8a87c', '#f7d9ae', '#df9468'], awnings: ['#c0392b', '#e67e22', '#8e44ad'],
    sign: 'SPICE', price: 7, weather: 'clear', stamp: '#c0392b' },
  { name: 'Harbour Fish Market', city: 'Lisbon', landmark: 'lighthouse', goods: 'fish',
    sky: ['#bfe8ff', '#7ec8e8'], sun: '#ffffff', ground: '#8a9ba8', roofs: '#38618c',
    walls: ['#fdf3d8', '#f9d976', '#a8dadc', '#f4a9a8'], awnings: ['#1d7a8c', '#f2b705', '#d64550'],
    sign: 'FISH', price: 4, weather: 'gulls', stamp: '#1d7a8c' },
  { name: 'Mountain Tea Stalls', city: 'Darjeeling', landmark: 'peaks', goods: 'tea',
    sky: ['#d8f3dc', '#95d5b2'], sun: '#fffbe6', ground: '#7a8b5a', roofs: '#5a4632',
    walls: ['#f1e3c6', '#d9c7a7', '#b7c9a8', '#e8d8b0'], awnings: ['#2d6a4f', '#b5651d', '#40916c'],
    sign: 'TEA', price: 3, weather: 'mist', stamp: '#2d6a4f' },
  { name: 'Desert Caravan Stop', city: 'Timbuktu', landmark: 'dunes', goods: 'cloth',
    sky: ['#ffe8b3', '#ffb35c'], sun: '#fff7d6', ground: '#e0aa6e', roofs: '#9c6644',
    walls: ['#f4e1c1', '#eac9a0', '#f7ead2', '#e3b98a'], awnings: ['#9b2226', '#ee9b00', '#005f73'],
    sign: 'SILK', price: 9, weather: 'clear', stamp: '#9b2226' },
  { name: 'Rainy Neon Alley', city: 'Taipei', landmark: 'tower', goods: 'lanterns',
    sky: ['#3a4a7a', '#6a7ab8'], sun: '#dfe8ff', ground: '#4a5570', roofs: '#2b3350',
    walls: ['#7a86a8', '#5f6f96', '#8a94b8', '#4f5f86'], awnings: ['#ff2e88', '#00c2a8', '#ffb400'],
    sign: 'NOODLE', price: 8, weather: 'rain', stamp: '#ff2e88' },
  { name: 'Snow Fair', city: 'Tallinn', landmark: 'spire', goods: 'toys',
    sky: ['#e8f4ff', '#bcd9f2'], sun: '#ffffff', ground: '#eef6fb', roofs: '#7a4a5a',
    walls: ['#f7e8d0', '#e8c9a8', '#d8e4ee', '#f2d8c8'], awnings: ['#b03060', '#2e6f8e', '#c98a1b'],
    sign: 'TOYS', price: 5, weather: 'snow', stamp: '#2e6f8e' },
  { name: 'Jungle Fruit Market', city: 'Manaus', landmark: 'canopy', goods: 'fruit',
    sky: ['#c8f7c5', '#7ed491'], sun: '#fffacd', ground: '#6a8f4f', roofs: '#4a6741',
    walls: ['#f9e8b8', '#f2c894', '#cfe8a8', '#f7d9ae'], awnings: ['#e63946', '#f4a261', '#2a9d8f'],
    sign: 'MANGO', price: 2, weather: 'leaves', stamp: '#2a9d8f' },
  { name: 'Clocktower Square', city: 'Prague', landmark: 'clocktower', goods: 'bread',
    sky: ['#ffe3c2', '#f7b267'], sun: '#fff3d6', ground: '#a88a6a', roofs: '#8c3b2e',
    walls: ['#f7e3c0', '#eecfa8', '#f2d5b8', '#e8c098'], awnings: ['#7f4f24', '#bc6c25', '#606c38'],
    sign: 'BREAD', price: 6, weather: 'clear', stamp: '#bc6c25' },
  { name: 'Canal Flower Market', city: 'Amsterdam', landmark: 'canal', goods: 'flowers',
    sky: ['#cdeffd', '#8fd0f0'], sun: '#ffffff', ground: '#7a9a7e', roofs: '#5a4632',
    walls: ['#8c5a44', '#a86a4a', '#7a4f3a', '#96604a'], awnings: ['#e75480', '#f2b705', '#7fb069'],
    sign: 'TULIP', price: 4, weather: 'gulls', stamp: '#e75480' },
  { name: 'Lighthouse Dock', city: 'Reykjavik', landmark: 'lighthouse', goods: 'wool',
    sky: ['#d9e8f5', '#a8c4de'], sun: '#fff8e6', ground: '#6a7a8a', roofs: '#3a5a7a',
    walls: ['#f2f2f2', '#d94f4f', '#f7d976', '#7ab8d9'], awnings: ['#d94f4f', '#2e6f8e', '#f2b705'],
    sign: 'WOOL', price: 8, weather: 'snow', stamp: '#3a5a7a' },
  { name: 'Festival Night Market', city: 'Bangkok', landmark: 'pagoda', goods: 'lanterns',
    sky: ['#2b2a5e', '#5e3a8c'], sun: '#f7e8ff', ground: '#4a3a6a', roofs: '#33254d',
    walls: ['#6a5a96', '#7a6aa8', '#5a4a86', '#8a7ab8'], awnings: ['#ff5964', '#ffb400', '#00c2a8'],
    sign: 'SATAY', price: 3, weather: 'fireworks', stamp: '#ffb400' },
  { name: 'Rooftop Spice Market', city: 'Istanbul', landmark: 'domes', goods: 'spices',
    sky: ['#ffd6a5', '#fd9e7a'], sun: '#fff0c9', ground: '#b87a5a', roofs: '#6a7a8c',
    walls: ['#f7e0c0', '#eec9a8', '#f2d8b8', '#e8b898'], awnings: ['#0f7a6d', '#c0392b', '#e8a013'],
    sign: 'SAFFRON', price: 9, weather: 'gulls', stamp: '#0f7a6d' },
];

export const TOTAL_SCENES = SCENES.length;
export const DIFFS_PER_SCENE = HUNT_TARGETS.length;
export const TOTAL_DIFFERENCES = TOTAL_SCENES * DIFFS_PER_SCENE;
