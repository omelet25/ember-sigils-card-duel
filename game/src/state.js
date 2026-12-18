// state.js — the rules engine: run state, turn flow, card resolution.
// Pure logic with no DOM access, so playtests can drive whole games
// headlessly and the renderer only ever reads the state it is given.

import { CARD_BY_ID, OPPONENTS, REWARD_POOL, STARTER_DECK } from './cards.js';
import { makeRng, shuffleWith } from './rng.js';
import { chooseIntent, describeIntent } from './ai.js';

export const PLAYER_MAX_HP = 42;
export const HAND_LIMIT = 8;
export const BASE_ENERGY = 3;

export function createRun(seed) {
  const rng = makeRng(seed);
  const state = {
    seed,
    rng,
    screen: 'title', // title | battle | reward | victory | defeat | help
    helpReturn: 'title',
    round: 0,
    score: 0,
    damageDealt: 0,
    cardsPlayed: 0,
    turnsTaken: 0,
    player: freshFighter(PLAYER_MAX_HP),
    enemy: null,
    deck: [],
    hand: [],
    discard: [],
    deckList: STARTER_DECK.slice(),
    energy: BASE_ENERGY,
    maxEnergy: BASE_ENERGY,
    turn: 1,
    suitsThisTurn: [],
    harmonyDone: false,
    intent: null,
    rewardChoices: [],
    selected: -1,
    log: 'The gates are waiting.',
    fx: [], // floating combat text: {id, side, text, tone}
    fxSeq: 0,
    lastPlayed: null,
    justDrew: true,
    shake: 0,
    muted: false,
  };
  startBattle(state, 0, true);
  state.screen = 'title';
  return state;
}

function freshFighter(hp) {
  return { hp, maxHp: hp, block: 0, burn: 0, weak: 0, vuln: 0, strength: 0, regen: 0 };
}

export function startBattle(state, roundIndex, keepPlayerHp) {
  const foe = OPPONENTS[roundIndex];
  state.round = roundIndex;
  state.enemy = { ...freshFighter(foe.hp), ...foe, maxHp: foe.hp };
  if (!keepPlayerHp) state.player = freshFighter(PLAYER_MAX_HP);
  else {
    const hp = state.player.hp;
    state.player = freshFighter(PLAYER_MAX_HP);
    state.player.hp = Math.min(PLAYER_MAX_HP, hp);
  }
  state.deck = shuffleWith(state.rng, state.deckList);
  state.hand = [];
  state.discard = [];
  state.turn = 1;
  state.maxEnergy = BASE_ENERGY;
  state.energy = state.maxEnergy;
  state.selected = -1;
  state.lastPlayed = null;
  drawCards(state, 5);
  beginPlayerTurn(state, true);
  state.screen = 'battle';
  state.log = `${foe.name} bars the gate. ${foe.blurb}`;
}

function beginPlayerTurn(state, first) {
  state.justDrew = true;
  state.suitsThisTurn = [];
  state.harmonyDone = false;
  state.player.block = 0;
  if (!first) {
    tickStatuses(state, state.player, 'player');
    if (state.player.hp <= 0) return finishDefeat(state);
    state.energy = state.maxEnergy;
    drawCards(state, 2);
  }
  state.intent = chooseIntent(state);
  state.log = `Turn ${state.turn}. ${describeIntent(state.intent)} — plan around it.`;
}

export function drawCards(state, count) {
  for (let i = 0; i < count; i += 1) {
    if (state.hand.length >= HAND_LIMIT) {
      state.log = 'Hand is full — extra draw is lost.';
      return;
    }
    if (state.deck.length === 0) {
      if (state.discard.length === 0) return; // every card is in hand
      state.deck = shuffleWith(state.rng, state.discard);
      state.discard = [];
      state.log = 'Discard pile reshuffled into the deck.';
    }
    state.hand.push(state.deck.pop());
  }
}

// Resonance: the 2nd card of a suit in one turn gains +2 power,
// the 3rd and beyond +4. Harmony: three different suits in one
// turn draws a card and refunds 1 energy, once per turn.
export function resonanceBonus(state, suit) {
  const same = state.suitsThisTurn.filter((s) => s === suit).length;
  if (same >= 2) return 4;
  if (same === 1) return 2;
  return 0;
}

export function canPlay(state, handIndex) {
  if (state.screen !== 'battle') return false;
  const card = CARD_BY_ID[state.hand[handIndex]];
  return Boolean(card) && card.cost <= state.energy;
}

export function playCard(state, handIndex) {
  if (!canPlay(state, handIndex)) return false;
  const card = CARD_BY_ID[state.hand[handIndex]];
  state.hand.splice(handIndex, 1);
  state.energy -= card.cost;
  state.cardsPlayed += 1;
  state.selected = -1;
  const bonus = resonanceBonus(state, card.suit);
  state.suitsThisTurn.push(card.suit);
  state.lastPlayed = { id: card.id, bonus, at: state.cardsPlayed };
  applyCardEffects(state, card, bonus);
  state.discard.push(card.id);
  checkHarmony(state);
  if (state.enemy.hp <= 0) return finishRoundWin(state);
  return true;
}

function applyCardEffects(state, card, bonus) {
  const p = state.player;
  const e = state.enemy;
  if (card.dmg) {
    const raw = card.dmg + bonus + p.strength;
    const dealt = dealDamage(state, e, raw, card.pierce, 'enemy');
    state.damageDealt += dealt;
    state.score += dealt * 10;
    if (bonus > 0) pushFx(state, 'enemy', `Resonance +${bonus}`, 'combo');
  }
  if (card.block) {
    p.block += card.block + (card.dmg ? 0 : bonus);
    pushFx(state, 'player', `+${card.block + (card.dmg ? 0 : bonus)} Block`, 'block');
  }
  if (card.heal) healFighter(state, p, card.heal, 'player');
  if (card.drain) healFighter(state, p, card.drain, 'player');
  if (card.burn) { e.burn += card.burn; pushFx(state, 'enemy', `Burn ${e.burn}`, 'burn'); }
  if (card.weak) { e.weak += card.weak; pushFx(state, 'enemy', `Weak ${e.weak}`, 'hex'); }
  if (card.vuln) { e.vuln += card.vuln; pushFx(state, 'enemy', `Vulnerable ${e.vuln}`, 'hex'); }
  if (card.strength) { p.strength += card.strength; pushFx(state, 'player', `Strength ${p.strength}`, 'buff'); }
  if (card.regen) { p.regen += card.regen; pushFx(state, 'player', `Regen ${p.regen}`, 'buff'); }
  if (card.energy) { state.energy += card.energy; pushFx(state, 'player', `+${card.energy} Energy`, 'buff'); }
  if (card.draw) drawCards(state, card.draw);
  state.log = `You play ${card.name}${bonus ? ` (Resonance +${bonus})` : ''}.`;
}

function checkHarmony(state) {
  const distinct = new Set(state.suitsThisTurn).size;
  if (!state.harmonyDone && distinct >= 3) {
    state.harmonyDone = true;
    state.energy += 1;
    drawCards(state, 1);
    pushFx(state, 'player', 'Harmony! +1 Energy, draw 1', 'combo');
    state.log = 'Harmony — three suits in one turn: +1 Energy and draw 1.';
    state.score += 50;
  }
}

export function dealDamage(state, target, raw, pierce, side) {
  let amount = raw;
  if (target.vuln > 0) amount = Math.floor(amount * 1.5);
  let hpLoss = amount;
  if (!pierce && target.block > 0) {
    const absorbed = Math.min(target.block, amount);
    target.block -= absorbed;
    hpLoss = amount - absorbed;
    if (absorbed > 0) pushFx(state, side, `Blocked ${absorbed}`, 'block');
  }
  target.hp = Math.max(0, target.hp - hpLoss);
  pushFx(state, side, hpLoss > 0 ? `-${hpLoss}` : 'No damage', side === 'enemy' ? 'hit' : 'hurt');
  if (side === 'player' && hpLoss >= 8) state.shake += 1;
  return hpLoss;
}

function healFighter(state, fighter, amount, side) {
  const healed = Math.min(fighter.maxHp - fighter.hp, amount);
  fighter.hp += healed;
  if (healed > 0) pushFx(state, side, `+${healed} HP`, 'heal');
}

function tickStatuses(state, fighter, side) {
  if (fighter.burn > 0) {
    fighter.hp = Math.max(0, fighter.hp - fighter.burn);
    pushFx(state, side, `Burn -${fighter.burn}`, 'burn');
    if (side === 'enemy') { state.damageDealt += fighter.burn; state.score += fighter.burn * 10; }
    fighter.burn = Math.max(0, fighter.burn - 1);
  }
  if (fighter.regen > 0) healFighter(state, fighter, fighter.regen, side);
  if (fighter.weak > 0) fighter.weak -= 1;
  if (fighter.vuln > 0) fighter.vuln -= 1;
}

export function endTurn(state) {
  if (state.screen !== 'battle') return false;
  state.turnsTaken += 1;
  state.selected = -1;
  // The guardian's burn ticks before it acts; its block then expires.
  tickStatuses(state, state.enemy, 'enemy');
  if (state.enemy.hp <= 0) return finishRoundWin(state);
  state.enemy.block = 0;
  executeIntent(state);
  if (state.player.hp <= 0) return finishDefeat(state);
  state.turn += 1;
  if (state.turn === 4 || state.turn === 7) {
    state.maxEnergy = Math.min(5, state.maxEnergy + 1);
    state.log = 'Your sigils brighten: max Energy up!';
  }
  beginPlayerTurn(state, false);
  return true;
}

function executeIntent(state) {
  const intent = state.intent;
  const e = state.enemy;
  if (!intent) return;
  if (intent.kind === 'attack' || intent.kind === 'heavy') {
    let raw = intent.value + e.strength;
    if (e.weak > 0) raw = Math.max(1, Math.floor(raw * 0.7));
    dealDamage(state, state.player, raw, intent.pierce, 'player');
    state.log = `${e.name} strikes for ${raw}.`;
  } else if (intent.kind === 'guard') {
    e.block += intent.value;
    pushFx(state, 'enemy', `+${intent.value} Block`, 'block');
    state.log = `${e.name} raises a guard.`;
  } else if (intent.kind === 'charge') {
    e.strength += intent.value;
    pushFx(state, 'enemy', `Charging… Strength ${e.strength}`, 'buff');
    state.log = `${e.name} is charging a colossal blow.`;
  } else if (intent.kind === 'hex') {
    state.player.weak += 1;
    state.player.burn += intent.value;
    pushFx(state, 'player', `Hexed: Burn ${state.player.burn}`, 'hex');
    state.log = `${e.name} hexes you: Burn and Weak.`;
  } else if (intent.kind === 'mend') {
    healFighter(state, e, intent.value, 'enemy');
    e.block += 4;
    state.log = `${e.name} mends its wounds.`;
  }
}

function finishRoundWin(state) {
  state.score += 500 + state.player.hp * 5;
  if (state.round >= OPPONENTS.length - 1) {
    state.screen = 'victory';
    state.log = 'All three gates are open. The sigils sing.';
    return true;
  }
  const pool = shuffleWith(state.rng, REWARD_POOL);
  state.rewardChoices = pool.slice(0, 3);
  state.screen = 'reward';
  state.log = `${state.enemy.name} yields. Choose a reward sigil.`;
  return true;
}

function finishDefeat(state) {
  state.screen = 'defeat';
  state.log = 'Your sigils gutter out at the gate.';
  return true;
}

export function chooseReward(state, index) {
  if (state.screen !== 'reward') return false;
  const cardId = state.rewardChoices[index];
  if (!cardId) return false;
  state.deckList.push(cardId);
  state.player.hp = Math.min(PLAYER_MAX_HP, state.player.hp + 10);
  state.rewardChoices = [];
  startBattle(state, state.round + 1, true);
  return true;
}

export function pushFx(state, side, text, tone) {
  state.fxSeq += 1;
  state.fx.push({ id: state.fxSeq, side, text, tone });
  if (state.fx.length > 6) state.fx = state.fx.slice(-6);
}

export function clearFx(state) {
  state.fx = [];
}
