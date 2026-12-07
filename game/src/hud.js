// The DOM around the canvas: the dialogue bar, the two-pocket inventory
// strip, the objective and the hint line, and the hover name that follows
// the mouse. The game itself is painted; these are the words around it.
import { ITEMS } from './config.js';

/** Tiny inline drawings for each pocket item: no image files. */
const ICONS = {
  fish: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M6 24c8-10 20-10 28 0-8 10-20 10-28 0Z" fill="#c98a4a"/><circle cx="14" cy="22" r="2.4" fill="#1d2138"/><path d="M34 24l10-8v16l-10-8Z" fill="#a86a32"/></svg>',
  flask: '<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="21" y="6" width="6" height="8" fill="#8c6a2f"/><path d="M18 14h12l6 12v14a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4V26l6-12Z" fill="#7d9bb5"/><path d="M16 28h16v12a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V28Z" fill="#4a6a8c"/></svg>',
  key: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="17" cy="24" r="9" fill="none" stroke="#d9a441" stroke-width="5"/><path d="M25 24h17" stroke="#d9a441" stroke-width="5" stroke-linecap="round"/><path d="M36 24v7M42 24v7" stroke="#d9a441" stroke-width="4" stroke-linecap="round"/></svg>',
  oil: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 20h20v18a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V20Z" fill="#8c2f2f"/><path d="M20 20l-6-12h8l4 8" fill="none" stroke="#8c2f2f" stroke-width="4" stroke-linecap="round"/><path d="M18 28h12" stroke="#d9a441" stroke-width="3" stroke-linecap="round"/></svg>',
};

export function createHud(document, world) {
  const dialogueSpeaker = document.getElementById('dialogue-speaker');
  const dialogueText = document.getElementById('dialogue-text');
  const objective = document.getElementById('objective');
  const hint = document.getElementById('hint');
  const status = document.getElementById('status');
  const tooltip = document.getElementById('tooltip');
  const slots = [
    document.getElementById('slot-1'),
    document.getElementById('slot-2'),
  ];

  for (let i = 0; i < slots.length; i += 1) {
    slots[i].addEventListener('click', () => {
      world.selectSlot(i);
    });
  }

  let lastDialogue = '';
  let lastObjective = '';
  let lastHint = '';

  function renderSlots(state) {
    for (let i = 0; i < slots.length; i += 1) {
      const slot = slots[i];
      const itemId = state.inventory[i];
      const item = itemId ? ITEMS[itemId] : null;
      slot.classList.toggle('selected', state.selected === i);
      slot.classList.toggle('empty', !item);
      slot.setAttribute('aria-label', item ? `${item.name} (pocket ${i + 1})` : `Empty pocket ${i + 1}`);
      slot.title = item ? `${item.name} \u2014 ${item.blurb}` : 'An empty pocket.';
      slot.innerHTML = item ? ICONS[itemId] + `<span>${item.name}</span>` : '<span>Empty pocket</span>';
    }
  }

  function objectiveFor(state) {
    if (state.lanternLit) return 'Objective \u2014 the light is lit. Emberwick is safe tonight.';
    if (state.hasOil) return 'Objective \u2014 pour the oil into the brass lantern.';
    if (state.chestOpen) return 'Objective \u2014 carry the oil can to the brass lantern.';
    if (state.hasKey) return 'Objective \u2014 unlock the sea-chest with the brass key.';
    if (state.fedCat) return 'Objective \u2014 take the key and open the sea-chest.';
    return 'Objective \u2014 light the attic lantern before night falls.';
  }

  function update(state) {
    const dialogueLine = `${state.dialogue.speaker}: ${state.dialogue.text}`;
    if (dialogueLine !== lastDialogue) {
      lastDialogue = dialogueLine;
      dialogueSpeaker.textContent = state.dialogue.speaker;
      dialogueText.textContent = state.dialogue.text;
      status.textContent = dialogueLine;
    }
    const objectiveLine = objectiveFor(state);
    if (objectiveLine !== lastObjective) {
      lastObjective = objectiveLine;
      objective.textContent = objectiveLine;
    }
    if (state.hint !== lastHint) {
      lastHint = state.hint;
      hint.textContent = state.hint;
    }
    renderSlots(state);
  }

  /** Show a hotspot's name beside the mouse; hide it over empty floor. */
  function showTooltip(spot, point, canvas) {
    if (!spot) {
      tooltip.classList.add('hidden');
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width / 1280;
    const scaleY = rect.height / 720;
    tooltip.style.left = `${point.x * scaleX + 18}px`;
    tooltip.style.top = `${point.y * scaleY - 12}px`;
    tooltip.textContent = `${spot.verb} \u2014 ${spot.name}`;
    tooltip.classList.remove('hidden');
  }

  return { update, showTooltip };
}
