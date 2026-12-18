// main.js — entry point: owns the live state, renders after every
// action, routes input to the rules, and plays the matching sounds.

import { CARD_BY_ID } from './cards.js';
import { chooseReward, clearFx, createRun, endTurn, playCard } from './state.js';
import { closeHelp, openHelp, restartRun, startDuel } from './screens.js';
import { renderApp } from './render.js';
import { bindInput } from './input.js';
import { seedFromQuery } from './rng.js';
import { FX_LIFETIME_MS } from './animations.js';
import { applyShotSetup, shotNameFromQuery } from './shots.js';
import {
  isMuted, playBlockSound, playCardSound, playClickSound, playDefeatDirge,
  playHealSound, playHitSound, playTurnSound, playVictoryFanfare, setMuted,
} from './audio.js';

const app = document.getElementById('app');
const seedParam = seedFromQuery(window.location.search);
const shot = shotNameFromQuery(window.location.search);
let state = createRun(seedParam !== null ? seedParam : Math.floor(Math.random() * 1e9));
if (shot) applyShotSetup(state, shot);

let fxTimer = null;
let dealTimer = null;
function render() {
  app.innerHTML = renderApp(state);
  if (shot) return; // showcase states keep their combat text frozen
  if (state.justDrew) {
    window.clearTimeout(dealTimer);
    dealTimer = window.setTimeout(() => {
      state.justDrew = false;
      render();
    }, 900);
  }
  if (state.fx.length) {
    window.clearTimeout(fxTimer);
    fxTimer = window.setTimeout(() => {
      clearFx(state);
      state.shake = 0;
      render();
    }, FX_LIFETIME_MS);
  }
}

function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
  app.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

function soundForCard(card) {
  playCardSound(card.suit);
  if (card.dmg >= 10) playHitSound(true);
  else if (card.dmg) playHitSound(false);
  if (card.block) playBlockSound();
  if (card.heal || card.drain) playHealSound();
}

function soundForScreenChange(before) {
  if (state.screen === before) return;
  if (state.screen === 'victory') playVictoryFanfare();
  else if (state.screen === 'defeat') playDefeatDirge();
  else if (state.screen === 'reward') playHealSound();
}

function doPlayCard(index) {
  const card = CARD_BY_ID[state.hand[index]];
  if (!card) return;
  const before = state.screen;
  if (playCard(state, index)) {
    soundForCard(card);
    soundForScreenChange(before);
  } else {
    state.selected = index;
    state.log = `${card.name} costs ${card.cost} Energy — you have ${state.energy}. End the turn or pick another card.`;
    playClickSound();
  }
  render();
}

function doEndTurn() {
  const before = state.screen;
  if (endTurn(state)) {
    playTurnSound();
    soundForScreenChange(before);
  }
  render();
}

function doRestart() {
  const nextSeed = seedParam !== null ? state.seed + 1 : Math.floor(Math.random() * 1e9);
  state = restartRun(state, nextSeed);
  playClickSound();
  render();
}

function onAction(action, index) {
  if (action === 'card') doPlayCard(index);
  else if (action === 'end-turn') doEndTurn();
  else if (action === 'start') { startDuel(state); playClickSound(); render(); }
  else if (action === 'restart') doRestart();
  else if (action === 'help') { openHelp(state); playClickSound(); render(); }
  else if (action === 'close-help') { closeHelp(state); playClickSound(); render(); }
  else if (action === 'mute') {
    state.muted = setMuted(!isMuted());
    render();
  } else if (action === 'reward') {
    if (chooseReward(state, index)) playHealSound();
    render();
  }
}

function onKey(command, index) {
  if (command === 'mute') return onAction('mute', -1);
  if (command === 'help') return onAction(state.screen === 'help' ? 'close-help' : 'help', -1);
  if (state.screen === 'title') {
    if (command === 'confirm' || command === 'end-turn') onAction('start', -1);
    return;
  }
  if (state.screen === 'help') {
    if (command === 'confirm' || command === 'cancel') onAction('close-help', -1);
    return;
  }
  if (state.screen === 'victory' || state.screen === 'defeat') {
    if (command === 'confirm') doRestart();
    return;
  }
  if (state.screen === 'reward') {
    if (command === 'select') onAction('reward', index);
    return;
  }
  // battle
  if (command === 'end-turn') doEndTurn();
  else if (command === 'select') {
    if (index < state.hand.length) {
      state.selected = index;
      playClickSound();
      render();
    }
  } else if (command === 'select-next' || command === 'select-prev') {
    if (!state.hand.length) return;
    const step = command === 'select-next' ? 1 : -1;
    const from = state.selected < 0 ? (step > 0 ? -1 : 0) : state.selected;
    state.selected = (from + step + state.hand.length) % state.hand.length;
    render();
  } else if (command === 'confirm') {
    if (state.selected >= 0) doPlayCard(state.selected);
  } else if (command === 'cancel') {
    state.selected = -1;
    render();
  }
}

bindInput(app, { onAction, onKey });
render();

// Exposed for automated playtests; harmless in normal play.
window.__emberSigils = { getState: () => state };
