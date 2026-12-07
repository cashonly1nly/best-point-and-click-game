// The painted attic: one canvas, no images. The room is drawn back to
// front \u2014 dusk through the window, then walls, fireplace, desk and chest,
// then Marlow, then Milo \u2014 with the hotspots glowing where a click lands.
import { FLOOR_Y, HOTSPOTS, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The dusk sky, the sea and the lighthouse seen through the arched window. */
function drawWindow(ctx, state, t) {
  const wx = 480;
  const wy = 56;
  const ww = 320;
  const wh = 330;
  // Sky.
  const sky = ctx.createLinearGradient(0, wy, 0, wy + wh);
  sky.addColorStop(0, '#2c2a55');
  sky.addColorStop(0.55, '#7a4a6e');
  sky.addColorStop(1, '#e08a4e');
  ctx.fillStyle = sky;
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.lineTo(wx, wy + 60);
  ctx.quadraticCurveTo(wx + ww / 2, wy - 44, wx + ww, wy + 60);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.closePath();
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Stars, one per seeded point, twinkling on their own phase.
  for (const star of state.stars) {
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 + star.phase));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Low moon.
  ctx.fillStyle = '#f7ecd0';
  ctx.beginPath();
  ctx.arc(742, 128, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8d5a8';
  ctx.beginPath();
  ctx.arc(734, 122, 6, 0, Math.PI * 2);
  ctx.arc(750, 138, 4, 0, Math.PI * 2);
  ctx.fill();
  // Sea.
  const sea = ctx.createLinearGradient(0, 250, 0, wy + wh);
  sea.addColorStop(0, '#4a5a7d');
  sea.addColorStop(1, '#232c4a');
  ctx.fillStyle = sea;
  ctx.fillRect(wx, 250, ww, wy + wh - 250);
  // Moon road on the water.
  ctx.fillStyle = 'rgba(247, 236, 208, 0.28)';
  for (let i = 0; i < 5; i += 1) {
    const y = 258 + i * 20;
    ctx.fillRect(712 - i * 6, y, 60 + i * 12, 4);
  }
  // The lighthouse on its rock, and the beam that answers when lit.
  ctx.fillStyle = '#1d2138';
  ctx.beginPath();
  ctx.moveTo(560, 386);
  ctx.lineTo(600, 300);
  ctx.lineTo(640, 300);
  ctx.lineTo(680, 386);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(592, 246, 56, 56);
  ctx.fillStyle = '#8c2f2f';
  ctx.fillRect(592, 246, 56, 12);
  ctx.fillRect(592, 274, 56, 12);
  ctx.fillStyle = '#2c2a55';
  ctx.fillRect(586, 232, 68, 16);
  if (state.lanternLit) {
    const sweep = Math.sin(t * 0.7) * 0.5;
    ctx.save();
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(620, 240);
    ctx.lineTo(480, 190 + sweep * 60);
    ctx.lineTo(480, 260 + sweep * 60);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(620, 240);
    ctx.lineTo(800, 210 - sweep * 60);
    ctx.lineTo(800, 280 - sweep * 60);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff3c0';
    ctx.beginPath();
    ctx.arc(620, 240, 10 + Math.sin(t * 3) * 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#5a5340';
    ctx.beginPath();
    ctx.arc(620, 240, 7, 0, Math.PI * 2);
    ctx.fill();
  }
  // Window panes and frame.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + 180);
  ctx.lineTo(wx + ww, wy + 180);
  ctx.stroke();
  ctx.restore();
  // Arched frame.
  ctx.strokeStyle = '#5d3f27';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.lineTo(wx, wy + 60);
  ctx.quadraticCurveTo(wx + ww / 2, wy - 44, wx + ww, wy + 60);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.stroke();
  ctx.fillStyle = '#5d3f27';
  ctx.fillRect(wx - 8, wy + wh - 6, ww + 16, 14);
}

/** Plank walls, roof beams and the floorboards Milo walks on. */
function drawRoom(ctx, state, t) {
  // Wall.
  const wall = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
  wall.addColorStop(0, '#6b4a33');
  wall.addColorStop(1, '#54382a');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW_WIDTH, FLOOR_Y);
  // Plank seams.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.lineWidth = 2;
  for (let y = 48; y < FLOOR_Y; y += 56) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }
  // Roof beams.
  ctx.fillStyle = '#3d2718';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(150, 0);
  ctx.lineTo(0, 120);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(VIEW_WIDTH, 0);
  ctx.lineTo(VIEW_WIDTH - 150, 0);
  ctx.lineTo(VIEW_WIDTH, 120);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(0, 0, VIEW_WIDTH, 10);
  // Floor.
  const floor = ctx.createLinearGradient(0, FLOOR_Y, 0, VIEW_HEIGHT);
  floor.addColorStop(0, '#7a5236');
  floor.addColorStop(1, '#5a3a26');
  ctx.fillStyle = floor;
  ctx.fillRect(0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let x = 30; x < VIEW_WIDTH; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, FLOOR_Y);
    ctx.lineTo(x - 24, VIEW_HEIGHT);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, FLOOR_Y);
  ctx.lineTo(VIEW_WIDTH, FLOOR_Y);
  ctx.stroke();
  // The rug Milo crosses: a faded red weave with a gold border.
  ctx.fillStyle = '#8c2f2f';
  roundRect(ctx, 470, 530, 340, 76, 10);
  ctx.fill();
  ctx.strokeStyle = '#d9a441';
  ctx.lineWidth = 4;
  roundRect(ctx, 482, 540, 316, 56, 8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(217, 164, 65, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(640, 540);
  ctx.lineTo(640, 596);
  ctx.moveTo(482, 568);
  ctx.lineTo(798, 568);
  ctx.stroke();
  // Dust motes drifting in the window light.
  for (const mote of state.dust) {
    const y = mote.y + Math.sin(t * 0.4 + mote.phase) * 8;
    ctx.globalAlpha = 0.25 + 0.2 * Math.sin(t + mote.phase);
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.arc(mote.x, y, mote.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** The fireplace, its fire, and Marlow asleep on her cushion before it. */
function drawFireplace(ctx, state, t) {
  // Stone surround.
  ctx.fillStyle = '#7d7468';
  ctx.fillRect(28, 200, 220, 300);
  ctx.fillStyle = '#5d554b';
  ctx.fillRect(20, 186, 236, 22);
  // Firebox.
  ctx.fillStyle = '#241a12';
  roundRect(ctx, 62, 290, 152, 180, 8);
  ctx.fill();
  // Fire: three tongues that flicker on their own rhythm.
  const flames = [
    { x: 138, h: 74 + Math.sin(t * 5) * 8, w: 34, color: '#e88030' },
    { x: 118, h: 52 + Math.sin(t * 6 + 1) * 6, w: 24, color: '#f2a541' },
    { x: 160, h: 58 + Math.sin(t * 4 + 2) * 6, w: 24, color: '#f2c14e' },
  ];
  for (const flame of flames) {
    ctx.fillStyle = flame.color;
    ctx.beginPath();
    ctx.moveTo(flame.x - flame.w / 2, 462);
    ctx.quadraticCurveTo(flame.x - flame.w, 462 - flame.h * 0.6, flame.x, 462 - flame.h);
    ctx.quadraticCurveTo(flame.x + flame.w, 462 - flame.h * 0.6, flame.x + flame.w / 2, 462);
    ctx.closePath();
    ctx.fill();
  }
  // Logs.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(92, 450, 92, 12);
  ctx.fillRect(100, 438, 76, 12);
  // Warm glow spilling onto the floor.
  const glow = ctx.createRadialGradient(138, 430, 10, 138, 430, 260);
  glow.addColorStop(0, 'rgba(242, 164, 65, 0.28)');
  glow.addColorStop(1, 'rgba(242, 164, 65, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 260, 420, 300);
  // Mantel: a tiny ship in a bottle and a clock.
  ctx.fillStyle = '#3d5a7d';
  ctx.fillRect(52, 156, 70, 30);
  ctx.fillStyle = '#e8ddc0';
  ctx.beginPath();
  ctx.arc(104, 171, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(196, 171, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2c2a55';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(196, 171);
  ctx.lineTo(196, 162);
  ctx.moveTo(196, 171);
  ctx.lineTo(203, 174);
  ctx.stroke();
}

/** Marlow, curled on her cushion \u2014 or sitting up, fed and listening. */
function drawCat(ctx, state, t) {
  const cx = 204;
  const cy = 500;
  // Cushion.
  ctx.fillStyle = state.fedCat ? '#7d5a8c' : '#8c5a7d';
  ellipse(ctx, cx, cy + 18, 104, 26);
  ctx.fillStyle = '#6b4266';
  ellipse(ctx, cx, cy + 22, 88, 18);
  // The key, warm and gleaming under the cushion's edge, until it is taken.
  if (state.fedCat && !state.hasKey) {
    ctx.fillStyle = '#d9a441';
    ctx.save();
    ctx.translate(cx + 66, cy + 8);
    ctx.rotate(0.5);
    ctx.fillRect(-14, -4, 28, 8);
    ctx.beginPath();
    ctx.arc(16, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body: a curled grey tabby.
  ctx.fillStyle = '#8a8f96';
  if (state.fedCat) {
    // Sitting up, tail curled round her paws, eyes open.
    ellipse(ctx, cx - 10, cy - 6, 52, 40);
    ellipse(ctx, cx - 30, cy - 42, 26, 30);
    ctx.fillStyle = '#7a7f86';
    ctx.beginPath();
    ctx.moveTo(cx - 48, cy - 66);
    ctx.lineTo(cx - 40, cy - 84);
    ctx.lineTo(cx - 28, cy - 68);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 18, cy - 68);
    ctx.lineTo(cx - 10, cy - 86);
    ctx.lineTo(cx - 2, cy - 66);
    ctx.closePath();
    ctx.fill();
    // Tail, flicking slowly now she is awake.
    const wag = Math.sin(t * 2.2) * 10;
    ctx.strokeStyle = '#8a8f96';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 34, cy + 8);
    ctx.quadraticCurveTo(cx + 78, cy + 14, cx + 72 + wag, cy - 18);
    ctx.stroke();
    // Open green eyes.
    ctx.fillStyle = '#3f7d4a';
    ctx.beginPath();
    ctx.arc(cx - 38, cy - 44, 4, 0, Math.PI * 2);
    ctx.arc(cx - 20, cy - 44, 4, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Asleep in a loaf, tail wrapped round, one ear twitching.
    ellipse(ctx, cx - 8, cy - 2, 62, 34);
    ellipse(ctx, cx - 52, cy - 18, 24, 24);
    const twitch = Math.sin(t * 0.9) > 0.92 ? -4 : 0;
    ctx.fillStyle = '#7a7f86';
    ctx.beginPath();
    ctx.moveTo(cx - 68, cy - 36 + twitch);
    ctx.lineTo(cx - 60, cy - 56 + twitch);
    ctx.lineTo(cx - 46, cy - 38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a8f96';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + 44, cy + 10);
    ctx.quadraticCurveTo(cx + 76, cy + 16, cx + 70, cy - 6);
    ctx.stroke();
    // Closed eyes: two soft curves.
    ctx.strokeStyle = '#4a4a52';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - 58, cy - 20, 5, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
  // Tabby stripes.
  ctx.strokeStyle = 'rgba(60, 60, 70, 0.55)';
  ctx.lineWidth = 3;
  for (const offset of [-24, -10, 4]) {
    ctx.beginPath();
    ctx.moveTo(cx + offset, cy - 30);
    ctx.lineTo(cx + offset + 8, cy - 8);
    ctx.stroke();
  }
}

/** The sea-chest: locked and banded, or open with its oil can gone. */
function drawChest(ctx, state) {
  const x = 336;
  const y = 460;
  const w = 248;
  const h = 130;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ellipse(ctx, x + w / 2, y + h + 6, w / 2 + 8, 12);
  // Body.
  ctx.fillStyle = '#6b4423';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.fillStyle = '#7d5230';
  ctx.fillRect(x, y, w, 26);
  // Planks and bands.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (const bx of [x + 62, x + 124, x + 186]) {
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.lineTo(bx, y + h);
    ctx.stroke();
  }
  ctx.fillStyle = '#3a3a42';
  ctx.fillRect(x + 40, y - 2, 14, h + 4);
  ctx.fillRect(x + w - 54, y - 2, 14, h + 4);
  if (state.chestOpen) {
    // Lid open on its hinge, standing behind the chest against the wall.
    ctx.fillStyle = '#5d3a1e';
    ctx.save();
    ctx.translate(x + 6, y + 4);
    ctx.rotate(-0.10);
    ctx.fillRect(0, -100, w - 12, 100);
    ctx.restore();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + 2);
    ctx.lineTo(x + w - 8, y + 2);
    ctx.stroke();
    ctx.fillStyle = '#e8ddc0';
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 24);
    ctx.lineTo(x + 90, y + 10);
    ctx.lineTo(x + 150, y + 24);
    ctx.lineTo(x + 110, y + 34);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a3a42';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 26, 10, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Lid shut, brass lock catching the firelight.
    ctx.fillStyle = '#54382a';
    roundRect(ctx, x - 6, y - 34, w + 12, 44, 12);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    roundRect(ctx, x + w / 2 - 16, y - 8, 32, 26, 6);
    ctx.fill();
    ctx.fillStyle = '#2c2a55';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 2, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w / 2 - 2, y + 2, 4, 10);
  }
}

/** The desk, its books, and the brass lantern that is the whole job. */
function drawDesk(ctx, state, t) {
  const x = 920;
  const y = 420;
  // Desk.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(x, y, 280, 18);
  ctx.fillRect(x + 14, y + 18, 16, 150);
  ctx.fillRect(x + 250, y + 18, 16, 150);
  ctx.fillStyle = '#5d3f27';
  ctx.fillRect(x, y, 280, 8);
  // A stack of books.
  ctx.fillStyle = '#7d2f2f';
  ctx.fillRect(x + 16, y - 26, 90, 26);
  ctx.fillStyle = '#2f4a7d';
  ctx.fillRect(x + 22, y - 48, 78, 22);
  ctx.fillStyle = '#3f6b4a';
  ctx.fillRect(x + 28, y - 66, 66, 18);
  ctx.fillStyle = '#e8ddc0';
  ctx.fillRect(x + 16, y - 26, 6, 26);
  // An inkwell and quill.
  ctx.fillStyle = '#1d2138';
  ctx.beginPath();
  ctx.arc(x + 150, y - 8, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#e8ddc0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 150, y - 12);
  ctx.quadraticCurveTo(x + 170, y - 44, x + 196, y - 52);
  ctx.stroke();
  // The brass lantern.
  const lx = 1052;
  const ly = y - 96;
  if (state.lanternLit) {
    const glow = ctx.createRadialGradient(lx, ly + 20, 8, lx, ly + 20, 190);
    glow.addColorStop(0, 'rgba(255, 214, 120, 0.55)');
    glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 200, ly - 160, 400, 380);
  }
  ctx.fillStyle = '#8c6a2f';
  ctx.fillRect(lx - 26, ly + 52, 52, 10);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.moveTo(lx - 22, ly + 52);
  ctx.lineTo(lx - 18, ly - 6);
  ctx.lineTo(lx + 18, ly - 6);
  ctx.lineTo(lx + 22, ly + 52);
  ctx.closePath();
  ctx.fill();
  // Glass: dark until lit, then warm gold.
  ctx.fillStyle = state.lanternLit ? '#ffe9a8' : '#2c2a3a';
  ctx.beginPath();
  ctx.moveTo(lx - 14, ly + 46);
  ctx.lineTo(lx - 11, ly - 2);
  ctx.lineTo(lx + 11, ly - 2);
  ctx.lineTo(lx + 14, ly + 46);
  ctx.closePath();
  ctx.fill();
  if (state.lanternLit) {
    ctx.fillStyle = '#fff6d8';
    ellipse(ctx, lx, ly + 22, 7, 14 + Math.sin(t * 6) * 2);
  }
  ctx.fillStyle = '#8c6a2f';
  ctx.beginPath();
  ctx.moveTo(lx - 18, ly - 6);
  ctx.lineTo(lx + 18, ly - 6);
  ctx.lineTo(lx + 12, ly - 22);
  ctx.lineTo(lx - 12, ly - 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8c6a2f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(lx, ly - 26, 10, Math.PI, 0);
  ctx.stroke();
}

/** Milo: a small keeper in a teal cloak and a wide-brimmed hat, walking. */
function drawMilo(ctx, state, t) {
  const milo = state.milo;
  const x = milo.x;
  const bob = milo.walking ? Math.abs(Math.sin(milo.bob)) * 5 : Math.sin(t * 1.6) * 1.5;
  const feetY = FLOOR_Y + 96;
  const y = feetY - bob;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ellipse(ctx, x, feetY + 4, 34, 8);
  const dir = milo.facing;
  // Cloak.
  ctx.fillStyle = '#2f6b6b';
  ctx.beginPath();
  ctx.moveTo(x - 22, y - 6);
  ctx.quadraticCurveTo(x - 26, y - 78, x - 10, y - 84);
  ctx.lineTo(x + 10, y - 84);
  ctx.quadraticCurveTo(x + 26, y - 78, x + 22, y - 6);
  ctx.closePath();
  ctx.fill();
  // Cloak hem and belt.
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(x - 22, y - 12, 44, 5);
  ctx.fillRect(x - 12, y - 52, 24, 6);
  // Legs, stepping when he walks.
  const step = milo.walking ? Math.sin(milo.bob) * 10 : 0;
  ctx.fillStyle = '#2c2a3a';
  ctx.fillRect(x - 12 + step, y - 10, 9, 12);
  ctx.fillRect(x + 3 - step, y - 10, 9, 12);
  // Head and hat.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(x, y - 96, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2f28';
  ctx.beginPath();
  ctx.arc(x, y - 98, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2f4a3a';
  ctx.beginPath();
  ctx.ellipse(x, y - 106, 24, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 11, y - 124, 22, 20);
  // A small lantern on his belt, unlit until the job is done.
  ctx.fillStyle = state.lanternLit ? '#ffe9a8' : '#8c6a2f';
  ctx.fillRect(x + 14 * dir, y - 46, 10, 14);
  // Eyes, looking where he walks.
  ctx.fillStyle = '#1d2138';
  ctx.beginPath();
  ctx.arc(x + 4 * dir, y - 98, 2, 0, Math.PI * 2);
  ctx.fill();
}

/** The gold shimmer that says "this answers a click". */
function drawHotspotGlow(ctx, state, t) {
  const activeId = state.hoverId ?? state.focusId;
  for (const spot of HOTSPOTS) {
    const active = spot.id === activeId;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);
    ctx.save();
    if (active) {
      ctx.strokeStyle = `rgba(255, 214, 120, ${0.65 + 0.35 * pulse})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -t * 24;
      roundRect(ctx, spot.rect.x - 6, spot.rect.y - 6, spot.rect.w + 12, spot.rect.h + 12, 16);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255, 214, 120, 0.10)';
      roundRect(ctx, spot.rect.x - 6, spot.rect.y - 6, spot.rect.w + 12, spot.rect.h + 12, 16);
      ctx.fill();
    } else {
      ctx.strokeStyle = `rgba(255, 214, 120, ${0.10 + 0.10 * pulse})`;
      ctx.lineWidth = 2;
      roundRect(ctx, spot.rect.x, spot.rect.y, spot.rect.w, spot.rect.h, 14);
      ctx.stroke();
    }
    // A drifting sparkle above each hotspot, so the eye finds it.
    const sx = spot.rect.x + spot.rect.w / 2 + Math.sin(t * 1.3 + spot.rect.x) * 6;
    const sy = spot.rect.y - 12 + Math.cos(t * 1.7 + spot.rect.y) * 4;
    ctx.fillStyle = `rgba(255, 233, 168, ${0.55 + 0.45 * Math.sin(t * 3 + spot.rect.x)})`;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 7);
    ctx.lineTo(sx + 2, sy - 2);
    ctx.lineTo(sx + 7, sy);
    ctx.lineTo(sx + 2, sy + 2);
    ctx.lineTo(sx, sy + 7);
    ctx.lineTo(sx - 2, sy + 2);
    ctx.lineTo(sx - 7, sy);
    ctx.lineTo(sx - 2, sy - 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

/** The title card over the dimmed room. */
function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(20, 16, 32, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('The Lantern Keeper\u2019s Attic', VIEW_WIDTH / 2, 250);
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillStyle = '#e8ddc0';
  ctx.fillText('A point-and-click tale of one lamp, one cat, and the coming night.', VIEW_WIDTH / 2, 300);
  const blink = 0.55 + 0.45 * Math.sin(t * 2.2);
  ctx.globalAlpha = blink;
  ctx.font = '22px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Click anywhere, or press Space, to open the attic door', VIEW_WIDTH / 2, 380);
  ctx.globalAlpha = 1;
  ctx.font = '18px Georgia, serif';
  ctx.fillStyle = '#c9bfa5';
  ctx.fillText('Mouse to walk and use \u00b7 Tab to look around \u00b7 1 and 2 to choose a pocket \u00b7 R to start again', VIEW_WIDTH / 2, 430);
  ctx.textAlign = 'left';
}

/** The ending card: the lamp is lit and the lighthouse answers. */
function drawWin(ctx, t) {
  ctx.fillStyle = 'rgba(20, 16, 32, 0.35)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const glow = ctx.createRadialGradient(640, 300, 10, 640, 300, 420);
  glow.addColorStop(0, 'rgba(255, 214, 120, 0.30)');
  glow.addColorStop(1, 'rgba(255, 214, 120, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('The Light Is Lit', VIEW_WIDTH / 2, 250);
  ctx.font = 'italic 24px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Across the water, the lighthouse answers \u2014 Emberwick is safe tonight.', VIEW_WIDTH / 2, 300);
  const blink = 0.55 + 0.45 * Math.sin(t * 2.2);
  ctx.globalAlpha = blink;
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Press R to keep the attic another night', VIEW_WIDTH / 2, 356);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/** Paint the whole room for one frame. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  function draw(state, screen) {
    const t = state.time;
    ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    drawRoom(ctx, state, t);
    drawWindow(ctx, state, t);
    drawFireplace(ctx, state, t);
    drawCat(ctx, state, t);
    drawChest(ctx, state);
    drawDesk(ctx, state, t);
    drawMilo(ctx, state, t);
    if (screen === SCREEN_PLAY) drawHotspotGlow(ctx, state, t);
    if (screen === SCREEN_TITLE) drawTitle(ctx, t);
    if (screen === SCREEN_WIN) drawWin(ctx, t);
  }
  return { draw };
}
