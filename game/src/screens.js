// screens.js — screen transitions: title, help, reward, end screens.
// The battle itself lives in state.js; this file only moves the
// player between the framed moments around it.

import { createRun } from './state.js';

export function startDuel(state) {
  if (state.screen !== 'title') return state;
  state.screen = 'battle';
  state.log = 'Your move. Click a card to play it, then END TURN.';
  return state;
}

export function openHelp(state) {
  if (state.screen === 'help') return closeHelp(state);
  state.helpReturn = state.screen;
  state.screen = 'help';
  return state;
}

export function closeHelp(state) {
  state.screen = state.helpReturn || 'title';
  return state;
}

export function restartRun(state, nextSeed) {
  const fresh = createRun(nextSeed);
  fresh.muted = state.muted;
  fresh.screen = 'battle';
  fresh.log = 'A new run. Your move — click a card to play it.';
  return fresh;
}

export function isOverlayScreen(state) {
  return state.screen !== 'battle';
}
