export const WIDTH = 1280;
export const HEIGHT = 720;
export const LIMIT = 75;
export const bounds = { left: 68, top: 183, right: 1212, bottom: 626 };
export const start = { x: 185, y: 485 };
export const farmerStart = { x: 420, y: 480 };
export const gate = { x: 1176, y: 355 };

export const seals = [
  { x: 307, y: 225, name: 'Hearth' },
  { x: 626, y: 562, name: 'Pantry' },
  { x: 1002, y: 255, name: 'Orchard' },
];

export const ovens = [
  { x: 264, y: 313, vent: 363, radius: 69, cycle: 6.1, offset: 0.8 },
  { x: 648, y: 225, vent: 276, radius: 66, cycle: 5.6, offset: 2.3 },
];

export const knives = [
  { x: 512, y: 527, radius: 97, angle: -2.3, cycle: 5.3, offset: 0.4 },
  { x: 842, y: 355, radius: 112, angle: -.85, cycle: 5.8, offset: 2.7 },
];

export const furniture = [
  { x: 214, y: 274, w: 100, h: 46, kind: 'oven' },
  { x: 598, y: 190, w: 100, h: 46, kind: 'oven' },
  { x: 408, y: 331, w: 154, h: 62, kind: 'table' },
  { x: 850, y: 503, w: 140, h: 44, kind: 'hay' },
  { x: 909, y: 231, w: 42, h: 39, kind: 'crate' },
];
