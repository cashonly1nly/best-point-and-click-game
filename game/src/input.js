// Mouse and keyboard: clicks walk Milo to a hotspot and use it, hovering
// lights it up and names it, Tab walks the room, 1 and 2 pick a pocket.
import { HOTSPOTS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;
export const ACTION_RESTART = 4;
export const ACTION_TAB_NEXT = 8;
export const ACTION_TAB_PREV = 16;

function hotspotAt(x, y) {
  for (const spot of HOTSPOTS) {
    const r = spot.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return spot;
  }
  return null;
}

export function createInput(canvas, world, onHover) {
  let actions = 0;
  let lastMouse = { x: 0, y: 0 };

  /** Map a pointer event to the room's 1280 by 720 units. */
  function toRoom(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
    };
  }

  function updateHover(point) {
    lastMouse = point;
    const spot = hotspotAt(point.x, point.y);
    const id = spot ? spot.id : null;
    if (world.state.hoverId !== id) {
      world.state.hoverId = id;
      onHover(spot, point);
    }
    canvas.style.cursor = spot ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => {
    updateHover(toRoom(event));
  });

  canvas.addEventListener('click', (event) => {
    if (world.state.screen !== 'play') return;
    const point = toRoom(event);
    const spot = hotspotAt(point.x, point.y);
    if (spot) {
      world.state.focusId = spot.id;
      world.clickHotspot(spot.id);
    } else {
      // Clicking empty floor walks Milo there and puts the pockets away.
      world.clearSelection();
      world.state.focusId = null;
      world.walkTo(point.x, null);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === 'Tab') {
      event.preventDefault();
      actions |= event.shiftKey ? ACTION_TAB_PREV : ACTION_TAB_NEXT;
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      actions |= ACTION_CONFIRM;
    } else if (key === 'm' || key === 'M') {
      actions |= ACTION_MUTE;
    } else if (key === 'r' || key === 'R') {
      actions |= ACTION_RESTART;
    } else if (key === '1' || key === '2') {
      world.selectSlot(Number(key) - 1);
    } else if (key === 'Escape') {
      world.clearSelection();
      world.state.focusId = null;
    }
  });

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  return { takeActions, lastMouse: () => lastMouse };
}
