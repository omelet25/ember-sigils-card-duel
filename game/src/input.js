// input.js — mouse and keyboard, translated into game actions.
// Clicking a card plays it; number keys select and Enter confirms,
// so the whole game is playable with either hand alone.

export function bindInput(root, handlers) {
  root.addEventListener('click', (event) => {
    const el = event.target.closest('[data-action]');
    if (!el || el.disabled) return;
    const action = el.dataset.action;
    const index = el.dataset.index !== undefined ? Number(el.dataset.index) : -1;
    handlers.onAction(action, index);
  });

  window.addEventListener('keydown', (event) => {
    const key = event.key;
    if (key === ' ' || key === 'Spacebar') {
      event.preventDefault();
      handlers.onKey('end-turn');
    } else if (key === 'Enter') {
      handlers.onKey('confirm');
    } else if (key === 'Escape') {
      handlers.onKey('cancel');
    } else if (key === 'ArrowRight' || key === 'ArrowDown') {
      event.preventDefault();
      handlers.onKey('select-next');
    } else if (key === 'ArrowLeft' || key === 'ArrowUp') {
      event.preventDefault();
      handlers.onKey('select-prev');
    } else if (/^[1-8]$/.test(key)) {
      handlers.onKey('select', Number(key) - 1);
    } else if (key === 'h' || key === 'H' || key === '?') {
      handlers.onKey('help');
    } else if (key === 'm' || key === 'M') {
      handlers.onKey('mute');
    }
  });
}
