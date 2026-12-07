// The attic's state and rules: where Milo stands, what he carries, what
// Marlow remembers, and what each hotspot does when Milo reaches it with
// (or without) the thing in his hand. The screen is title, play or win.
import {
  ARRIVE_DISTANCE,
  FLOOR_Y,
  HOTSPOTS,
  ITEMS,
  OPENING_LINE,
  FED_CAT_LINE,
  WALK_SPEED,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_CLICK = 1;
export const EVENT_PURR = 2;
export const EVENT_UNLOCK = 4;
export const EVENT_POUR = 8;
export const EVENT_WIN = 16;
export const EVENT_DENIED = 32;

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

/** A fresh attic: Milo by the door, a fish and an empty flask in his pockets. */
export function createWorld(random) {
  const dust = [];
  for (let i = 0; i < 46; i += 1) {
    dust.push({
      x: 40 + random() * 1200,
      y: 60 + random() * 480,
      r: 0.8 + random() * 1.8,
      speed: 3 + random() * 7,
      phase: random() * Math.PI * 2,
    });
  }
  const stars = [];
  for (let i = 0; i < 40; i += 1) {
    stars.push({
      x: 500 + random() * 300,
      y: 84 + random() * 190,
      r: 0.7 + random() * 1.4,
      phase: random() * Math.PI * 2,
    });
  }

  const state = {
    screen: 'title',
    time: 0,
    milo: { x: 640, targetX: 640, walking: false, facing: 1, bob: 0 },
    // The job Milo is walking to do: { hotspotId, itemId } or null.
    pending: null,
    fedCat: false,
    hasKey: false,
    chestOpen: false,
    hasOil: false,
    lanternLit: false,
    // Two pockets, always two slots: the strip never grows or shrinks.
    inventory: ['fish', 'flask'],
    selected: -1,
    dialogue: { ...OPENING_LINE },
    // The last thing Milo tried that the room refused, for the hint line.
    hint: 'Click something in the room \u2014 or press Tab to look around it.',
    hoverId: null,
    focusId: null,
    dust,
    stars,
  };

  function setDialogue(speaker, text) {
    state.dialogue = { speaker, text };
  }

  function setHint(text) {
    state.hint = text;
  }

  /** Milo walks to `x` and, on arrival, does `job` (or nothing). */
  function walkTo(x, job) {
    state.milo.targetX = x;
    state.milo.walking = true;
    state.pending = job ?? null;
  }

  /** The fish is eaten, the key is found warm under the cushion. */
  function feedCat() {
    state.fedCat = true;
    state.inventory[0] = 'key';
    state.hasKey = true;
    setDialogue(
      'Marlow',
      'Mrrp! \u2026 crunch, crunch. Oh, very well. The key was under my cushion all along \u2014 take it, keeper, and mind the chest.',
    );
    setHint('The Brass Key is in your pocket now. The sea-chest is waiting.');
    return EVENT_PURR;
  }

  /** The chest gives up its oil can; the empty flask is left behind. */
  function openChest() {
    state.chestOpen = true;
    state.inventory[1] = 'oil';
    state.hasOil = true;
    setDialogue(
      'Milo',
      'Inside, wrapped in sailcloth: a full oil can. The lamp will drink tonight after all.',
    );
    setHint('The Oil Can is in your pocket. The brass lantern is on the desk.');
    return EVENT_UNLOCK;
  }

  /** The lantern catches, the lighthouse answers from across the water. */
  function lightLantern() {
    state.lanternLit = true;
    state.inventory[1] = null;
    state.screen = 'win';
    setDialogue(
      'Milo',
      'The light is lit \u2014 and look, the lighthouse answers! Emberwick is safe tonight.',
    );
    setHint('The light is lit. Press R to keep the attic another night.');
    return EVENT_WIN;
  }

  /** What happens when Milo reaches a hotspot, with or without an item. */
  function interact(hotspotId, itemId) {
    const item = itemId ? ITEMS[itemId] : null;
    if (hotspotId === 'cat') {
      if (itemId === 'fish') return feedCat();
      if (state.fedCat) {
        setDialogue('Marlow', FED_CAT_LINE.text);
        setHint('Marlow has told you all she knows. The sea-chest is next.');
        return EVENT_PURR;
      }
      setDialogue(
        'Marlow',
        'Marlow yawns without opening her eyes. \u201cThe oil\u2019s in the chest, love. And the key\u2019s under my cushion. I only move for a fish.\u201d',
      );
      setHint('Marlow wants a fish. You are carrying one \u2014 select it, then click her.');
      return EVENT_CLICK;
    }
    if (hotspotId === 'chest') {
      if (state.chestOpen) {
        setDialogue('Milo', 'The chest stands open, empty but for sailcloth and the smell of the sea.');
        setHint('The chest is open. The lantern is waiting on the desk.');
        return EVENT_CLICK;
      }
      if (itemId === 'key') return openChest();
      setDialogue(
        'Milo',
        'Locked tight, and the lock is older than I am. The key must be somewhere warm \u2014 Marlow\u2019s cushion, perhaps.',
      );
      setHint('The chest needs its key. Ask Marlow \u2014 she knows where it sleeps.');
      return EVENT_DENIED;
    }
    if (hotspotId === 'lantern') {
      if (state.lanternLit) {
        setDialogue('Milo', 'The lantern burns steady and gold. Its light is already on its way to the lighthouse.');
        setHint('The light is lit. Press R to keep the attic another night.');
        return EVENT_CLICK;
      }
      if (itemId === 'oil') return lightLantern();
      if (itemId) {
        setDialogue('Milo', `The ${item.name.toLowerCase()} won\u2019t light a lantern. It needs lamp oil \u2014 and the oil is in the chest.`);
        setHint('The lantern needs lamp oil. The oil is in the locked sea-chest.');
        return EVENT_DENIED;
      }
      setDialogue('Milo', 'The brass lantern is dry as bone. No oil, no light \u2014 and the night is already at the window.');
      setHint('The lantern needs lamp oil. The oil is in the locked sea-chest.');
      return EVENT_DENIED;
    }
    return EVENT_NONE;
  }

  /** Click a hotspot: Milo walks over, then the room answers. */
  function clickHotspot(id) {
    const spot = hotspotById(id);
    if (!spot || state.screen !== 'play') return EVENT_NONE;
    const itemId = state.selected >= 0 ? state.inventory[state.selected] : null;
    state.selected = -1;
    walkTo(spot.floorX, { hotspotId: id, itemId });
    return EVENT_CLICK;
  }

  /** Pick a pocket (or put it back) with the keyboard or a click. */
  function selectSlot(index) {
    if (state.screen !== 'play') return;
    if (index < 0 || index >= state.inventory.length) return;
    if (!state.inventory[index]) return;
    state.selected = state.selected === index ? -1 : index;
  }

  function clearSelection() {
    state.selected = -1;
  }

  /** Tab walks the room's three hotspots in order. */
  function cycleFocus(direction) {
    const order = HOTSPOTS.map((h) => h.id);
    const current = order.indexOf(state.focusId ?? '');
    const next = order[(current + direction + order.length) % order.length];
    state.focusId = next;
    state.hoverId = next;
    const spot = hotspotById(next);
    setHint(`${spot.name} \u2014 press Enter to walk over and ${spot.verb.toLowerCase()} it.`);
  }

  function activateFocused() {
    if (state.focusId) return clickHotspot(state.focusId);
    return EVENT_NONE;
  }

  function start() {
    state.screen = 'play';
    setDialogue(OPENING_LINE.speaker, OPENING_LINE.text);
    setHint('Click something in the room \u2014 or press Tab to look around it.');
  }

  function reset() {
    state.screen = 'title';
    state.time = 0;
    state.milo = { x: 640, targetX: 640, walking: false, facing: 1, bob: 0 };
    state.pending = null;
    state.fedCat = false;
    state.hasKey = false;
    state.chestOpen = false;
    state.hasOil = false;
    state.lanternLit = false;
    state.inventory = ['fish', 'flask'];
    state.selected = -1;
    state.dialogue = { ...OPENING_LINE };
    state.hint = 'Click something in the room \u2014 or press Tab to look around it.';
    state.hoverId = null;
    state.focusId = null;
  }

  /** One fixed step: Milo walks, and on arrival the pending job runs. */
  function step(dt) {
    state.time += dt;
    const milo = state.milo;
    if (!milo.walking) return EVENT_NONE;
    const dx = milo.targetX - milo.x;
    const distance = Math.abs(dx);
    if (distance <= Math.max(ARRIVE_DISTANCE, WALK_SPEED * dt)) {
      milo.x = milo.targetX;
      milo.walking = false;
      milo.bob = 0;
      const job = state.pending;
      state.pending = null;
      if (!job) return EVENT_NONE;
      return interact(job.hotspotId, job.itemId);
    }
    milo.facing = dx > 0 ? 1 : -1;
    milo.x += Math.sign(dx) * WALK_SPEED * dt;
    milo.bob += dt * 11;
    return EVENT_NONE;
  }

  return {
    state,
    step,
    start,
    reset,
    clickHotspot,
    interact,
    walkTo,
    selectSlot,
    clearSelection,
    cycleFocus,
    activateFocused,
  };
}
