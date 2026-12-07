// The attic's fixed numbers: the canvas is one painted room, 1280 by 720,
// and every hotspot, walk target and floor line is measured in those units.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const FLOOR_Y = 500;
export const STEP = 1 / 60;

/** Milo walks at this speed across the floorboards. */
export const WALK_SPEED = 250;

/** How close Milo must be to a hotspot's floor mark before he uses it. */
export const ARRIVE_DISTANCE = 14;

/** The three things in the room that answer a click. */
export const HOTSPOTS = [
  {
    id: 'cat',
    name: 'Marlow the Cat',
    rect: { x: 96, y: 396, w: 216, h: 148 },
    floorX: 268,
    verb: 'Talk',
  },
  {
    id: 'chest',
    name: 'Locked Sea-Chest',
    rect: { x: 336, y: 420, w: 248, h: 172 },
    floorX: 462,
    verb: 'Open',
  },
  {
    id: 'lantern',
    name: 'Brass Lantern',
    rect: { x: 946, y: 250, w: 176, h: 158 },
    floorX: 1012,
    verb: 'Light',
  },
];

/** Everything the inventory strip can hold, in the order it is drawn. */
export const ITEMS = {
  fish: { name: 'Dried Fish', blurb: 'Salty, stiff, and Marlow\u2019s favourite.' },
  flask: { name: 'Empty Oil Flask', blurb: 'Bone dry. It wants filling.' },
  key: { name: 'Brass Key', blurb: 'Warm from the cushion. It fits the sea-chest.' },
  oil: { name: 'Oil Can', blurb: 'Full of lamp oil, wrapped in sailcloth.' },
};

/** The opening line, spoken as the attic door closes behind Milo. */
export const OPENING_LINE = {
  speaker: 'Milo',
  text: 'Night is coming over Emberwick, and the lighthouse lamp is dark. The attic lantern must be lit first \u2014 and it is dry as bone.',
};

/** The line Marlow gives when she has been fed and remembers you. */
export const FED_CAT_LINE = {
  speaker: 'Marlow',
  text: 'Purrr. You found the key, then. The chest, keeper \u2014 the night won\u2019t wait for either of us.',
};
