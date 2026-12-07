// The screenshot scenes behind ?shot=arrival|cat|chest|lit. Each one plays
// the real rules forward from a fresh attic \u2014 feeding Marlow, opening the
// chest, lighting the lamp \u2014 so the frame is what a real game looks
// like, and the same seed always gives the same frame.
import { SCREEN_PLAY, SCREEN_WIN } from './render.js';

/** Walk Milo to a hotspot at once and let the room answer, as a click would. */
function goAndUse(world, hotspotId, itemId) {
  const state = world.state;
  const target = { cat: 268, chest: 462, lantern: 1012 }[hotspotId];
  state.milo.x = target;
  state.milo.targetX = target;
  state.milo.walking = false;
  world.interact(hotspotId, itemId);
}

/** Feed Marlow and take the key, the first half of the puzzle. */
function feedMarlow(world) {
  goAndUse(world, 'cat', 'fish');
}

/** Open the chest and take the oil can, the second half. */
function openChest(world) {
  feedMarlow(world);
  goAndUse(world, 'chest', 'key');
}

/**
 * Set `world` to the named scene (arrival, cat, chest or lit; any other name
 * is arrival) and return the screen to draw over it.
 */
export function stageShot(name, world) {
  world.reset();
  world.start();
  if (name === 'cat') {
    feedMarlow(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'chest') {
    openChest(world);
    return { screen: SCREEN_PLAY };
  }
  if (name === 'lit') {
    openChest(world);
    goAndUse(world, 'lantern', 'oil');
    return { screen: SCREEN_WIN };
  }
  return { screen: SCREEN_PLAY };
}
