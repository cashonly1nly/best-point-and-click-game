// Boot and the one loop: input is read every frame, the world advances in
// fixed 1/60 s steps, the renderer paints the attic and the HUD reports the
// words. The game moves between three screens: title, play and win.
//
// ?seed=N fixes the dust and the stars. ?shot=arrival|cat|chest|lit (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { STEP, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createRandom } from './random.js';
import {
  EVENT_DENIED,
  EVENT_POUR,
  EVENT_PURR,
  EVENT_UNLOCK,
  EVENT_WIN,
  createWorld,
} from './world.js';
import {
  ACTION_CONFIRM,
  ACTION_MUTE,
  ACTION_RESTART,
  ACTION_TAB_NEXT,
  ACTION_TAB_PREV,
  createInput,
} from './input.js';
import { createAudio } from './audio.js';
import { createHud } from './hud.js';
import { createRenderer, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall is dropped. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const hud = createHud(document, world);
const audio = createAudio();
const input = createInput(canvas, world, (spot, point) => {
  hud.showTooltip(spot, point, canvas);
});

function resize() {
  // One fixed buffer, 1280 by 720, whatever the window: the room is always
  // drawn whole, and CSS stretches it to the window. The input maps pointer
  // positions back through the same box, so clicks always land where drawn.
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
}
window.addEventListener('resize', resize);
resize();

function announce(message) {
  document.getElementById('status').textContent = message;
}

function handleEvents(events) {
  if (events & EVENT_PURR) audio.purr();
  if (events & EVENT_UNLOCK) audio.unlockSound();
  if (events & EVENT_POUR) audio.pour();
  if (events & EVENT_DENIED) audio.denied();
  if (events & EVENT_WIN) {
    audio.winChime();
    announce('The light is lit. Emberwick is safe tonight.');
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  const state = world.state;
  // Let the room settle for a breath, so dust and fire are mid-flicker.
  for (let i = 0; i < 90; i += 1) state.time += STEP;
  hud.update(state);
  let painted = 0;
  function paint() {
    renderer.draw(state, scene.screen);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let screen = SCREEN_TITLE;
  let queuedActions = 0;
  let accumulator = 0;
  let lastFrame = performance.now();

  function startGame() {
    world.start();
    screen = SCREEN_PLAY;
    accumulator = 0;
    lastFrame = performance.now();
    audio.unlock();
    announce('Playing. Light the attic lantern before night falls.');
  }

  function handleActions() {
    const actions = input.takeActions();
    queuedActions |= actions;
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_RESTART && screen !== SCREEN_TITLE) {
      world.reset();
      startGame();
      return;
    }
    if (actions & ACTION_CONFIRM && screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (actions & ACTION_CONFIRM && screen === SCREEN_WIN) {
      world.reset();
      startGame();
      return;
    }
    if (screen === SCREEN_PLAY) {
      if (actions & ACTION_TAB_NEXT) world.cycleFocus(1);
      if (actions & ACTION_TAB_PREV) world.cycleFocus(-1);
      if (actions & ACTION_CONFIRM) {
        const events = world.activateFocused();
        handleEvents(events);
      }
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - lastFrame) / 1000, MAX_FRAME);
    lastFrame = now;
    handleActions();
    const state = world.state;
    if (screen === SCREEN_TITLE) {
      // The room breathes behind the title card.
      state.time += STEP;
    } else if (screen === SCREEN_PLAY || screen === SCREEN_WIN) {
      while (accumulator >= STEP) {
        const events = world.step(STEP);
        handleEvents(events);
        accumulator -= STEP;
      }
      if (state.screen === SCREEN_WIN) screen = SCREEN_WIN;
    } else {
      accumulator = 0;
    }
    hud.update(state);
    renderer.draw(state, screen);
  }

  canvas.addEventListener('click', () => {
    if (screen === SCREEN_TITLE) startGame();
  });

  // Leaving the tab keeps the attic as it was; nothing here runs on a timer
  // the player must race.
  announce('The Lantern Keeper\u2019s Attic. Press Space or click to open the door.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
