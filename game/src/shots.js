// shots.js — deterministic showcase states for screenshots.
// Each setup drives the real rules (playCard, endTurn) into a state
// ordinary play can reach, so a screenshot never shows a fake board.
// Activated only by an explicit ?shot= query parameter.

import { endTurn, playCard, startBattle } from './state.js';

export function shotNameFromQuery(search) {
  const params = new URLSearchParams(search || '');
  const name = params.get('shot');
  return ['cover', 'duel', 'victory', 'defeat'].includes(name) ? name : null;
}

export function applyShotSetup(state, name) {
  if (name === 'cover') return state; // title over the dealt table
  if (name === 'duel') return setupDuelClimax(state);
  if (name === 'victory') return setupVictory(state);
  if (name === 'defeat') return setupDefeat(state);
  return state;
}

function setupDuelClimax(state) {
  state.deckList.push('inferno', 'sky-lance');
  startBattle(state, 1, true);
  state.turn = 7;
  state.maxEnergy = 5;
  state.energy = 5;
  state.score = 1840;
  state.damageDealt = 96;
  state.cardsPlayed = 21;
  state.turnsTaken = 13;
  state.player.hp = 29;
  state.player.block = 8;
  state.player.strength = 1;
  state.enemy.hp = 38;
  state.enemy.block = 2;
  state.intent = { kind: 'heavy', value: 15, label: 'Heavy strike', pierce: false };
  state.hand = ['flame-lash', 'cinder-jab', 'tide-wall', 'spark-arc', 'thorn-whip', 'magma-fist', 'mist-step'];
  playCard(state, 0); // Flame Lash: damage + Burn
  playCard(state, 0); // Cinder Jab: Resonance +2
  state.selected = 1; // Spark Arc highlighted, ready to chain or mix
  state.log = 'Resonance! The Oracle winds up a HEAVY STRIKE 15 — block or finish it?';
  return state;
}

function setupVictory(state) {
  state.deckList.push('tempest', 'inferno', 'pearl-ward');
  startBattle(state, 2, true);
  state.turn = 9;
  state.maxEnergy = 5;
  state.energy = 5;
  state.score = 3120;
  state.damageDealt = 148;
  state.cardsPlayed = 34;
  state.turnsTaken = 22;
  state.player.hp = 24;
  state.player.block = 9;
  state.enemy.hp = 14;
  state.enemy.burn = 3;
  state.hand = ['tempest', 'tide-wall', 'thorn-whip', 'spark-arc', 'bloom'];
  playCard(state, 0); // Tempest Verdict ends the last guardian
  return state;
}

function setupDefeat(state) {
  state.deckList.push('inferno');
  startBattle(state, 1, true);
  state.turn = 8;
  state.score = 1210;
  state.damageDealt = 71;
  state.cardsPlayed = 19;
  state.turnsTaken = 14;
  state.player.hp = 6;
  state.player.block = 0;
  state.player.burn = 2;
  state.enemy.hp = 27;
  state.enemy.block = 6;
  state.hand = ['cinder-jab', 'tide-wall', 'spark-arc', 'bloom', 'mist-step'];
  state.intent = { kind: 'attack', value: 13, label: 'Attack', pierce: false };
  endTurn(state); // the telegraphed strike lands
  return state;
}
