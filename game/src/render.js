// render.js — draws the whole table from state: guardians, hands,
// intent banner, resonance meter, floating combat text and overlays.
// Rendering is a pure function of state; input.js owns every event.

import { CARD_BY_ID, OPPONENTS, SUITS, cardValueLabel } from './cards.js';
import { describeIntent, intentIcon } from './ai.js';
import { resonanceBonus } from './state.js';
import { dealDelayMs } from './animations.js';

export function renderApp(state) {
  return `
  <div class="table ${state.shake ? 'shake' : ''}">
    ${renderHeader(state)}
    ${renderEnemyZone(state)}
    ${renderMiddleStrip(state)}
    ${renderPlayerZone(state)}
    <div class="hintbar">${hintText(state)}</div>
    ${renderOverlay(state)}
  </div>`;
}

function renderHeader(state) {
  const pips = OPPONENTS.map((foe, i) => {
    const cls = i < state.round || state.screen === 'victory' ? 'done'
      : i === state.round ? 'current' : '';
    return `<span class="gate-pip ${cls}" title="${foe.name}">${foe.glyph}</span>`;
  }).join('<span class="gate-link"></span>');
  return `
  <header class="topbar">
    <div class="logo"><span class="logo-sigil">▲</span> EMBER SIGILS</div>
    <div class="gates">${pips}<span class="gate-label">Gate ${Math.min(state.round + 1, 3)} of 3</span></div>
    <div class="score-box">SCORE <strong>${state.score}</strong></div>
    <button class="icon-btn" data-action="help" title="How to play (H)">? Help</button>
    <button class="icon-btn" data-action="mute" title="Toggle sound (M)">${state.muted ? '♪ Off' : '♪ On'}</button>
  </header>`;
}

function hpBar(fighter, tone) {
  const pct = Math.max(0, Math.round((fighter.hp / fighter.maxHp) * 100));
  return `<div class="hpbar ${tone}"><div class="hpbar-fill" style="width:${pct}%"></div>
    <span class="hpbar-text">♥ ${fighter.hp} / ${fighter.maxHp}</span></div>`;
}

function statusChips(f) {
  const chips = [];
  if (f.block > 0) chips.push(`<span class="chip block">⛨ Block ${f.block}</span>`);
  if (f.burn > 0) chips.push(`<span class="chip burn">♨ Burn ${f.burn}</span>`);
  if (f.weak > 0) chips.push(`<span class="chip weak">☾ Weak ${f.weak}</span>`);
  if (f.vuln > 0) chips.push(`<span class="chip vuln">◎ Vulnerable ${f.vuln}</span>`);
  if (f.strength > 0) chips.push(`<span class="chip buff">⬆ Strength ${f.strength}</span>`);
  if (f.regen > 0) chips.push(`<span class="chip heal">✚ Regen ${f.regen}</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '<div class="chips empty">—</div>';
}

function fxLayer(state, side) {
  const items = state.fx.filter((f) => f.side === side);
  if (!items.length) return '';
  return `<div class="fx-layer">${items.map((f, i) =>
    `<span class="fx fx-${f.tone}" style="--i:${i}">${f.text}</span>`).join('')}</div>`;
}

function renderEnemyZone(state) {
  const e = state.enemy;
  const backs = Array.from({ length: e.handSize }, (_, i) =>
    `<div class="card-back" style="--r:${(i - (e.handSize - 1) / 2) * 5}deg"><span>✦</span></div>`).join('');
  const intent = state.intent;
  return `
  <section class="enemy-zone">
    <div class="portrait enemy-portrait" style="--hue:${e.hue}">
      <div class="portrait-ring">▲ ● ◆ ★</div>
      <div class="portrait-glyph">${e.glyph}</div>
    </div>
    <div class="enemy-info">
      <div class="enemy-name">${e.name} <span class="enemy-title">${e.title}</span></div>
      ${hpBar(e, 'enemy')}
      ${statusChips(e)}
    </div>
    <div class="intent-banner intent-${intent ? intent.kind : 'none'}">
      <span class="intent-icon">${intentIcon(intent)}</span>
      <span class="intent-text">${describeIntent(intent)}</span>
    </div>
    <div class="enemy-hand">
      <div class="hand-label">Guardian hand · ${e.handSize} cards</div>
      <div class="backs">${backs}</div>
    </div>
    ${fxLayer(state, 'enemy')}
  </section>`;
}

function renderMiddleStrip(state) {
  const suits = state.suitsThisTurn;
  const suitPips = suits.length
    ? suits.map((s) => `<span class="suit-pip" style="color:${SUITS[s].color}">${SUITS[s].shape}</span>`).join('')
    : '<span class="suit-pip dim">·</span>';
  const distinct = new Set(suits).size;
  const last = state.lastPlayed ? CARD_BY_ID[state.lastPlayed.id] : null;
  const lastHtml = last
    ? `<div class="last-played suit-${last.suit}"><span class="last-glyph">${last.glyph}</span>
         ${last.name}${state.lastPlayed.bonus ? ` <em>Resonance +${state.lastPlayed.bonus}</em>` : ''}</div>`
    : '<div class="last-played dim">No card played yet this turn</div>';
  return `
  <section class="middle-strip">
    <div class="resonance-box">
      <div class="resonance-title">RESONANCE ${suitPips}</div>
      <div class="resonance-note">Same suit again: +2 power · 3 suits = Harmony ${distinct}/3${state.harmonyDone ? ' ✓' : ''}</div>
    </div>
    ${lastHtml}
    <div class="battle-log">${state.log}</div>
    <div class="turn-box">TURN <strong>${state.turn}</strong></div>
  </section>`;
}

function renderPlayerZone(state) {
  const p = state.player;
  const orbs = Array.from({ length: Math.max(state.maxEnergy, state.energy) }, (_, i) =>
    `<span class="orb ${i < state.energy ? 'full' : ''}">◆</span>`).join('');
  const overlap = state.hand.length > 6 ? -34 : state.hand.length > 5 ? -22 : -8;
  const cards = state.hand.map((id, i) => renderHandCard(state, id, i, overlap)).join('');
  return `
  <section class="player-zone">
    <div class="player-side">
      <div class="portrait player-portrait"><div class="portrait-glyph">✦</div></div>
      <div class="player-name">You, the Sigil Duelist</div>
      ${hpBar(p, 'player')}
      ${statusChips(p)}
      <div class="energy-row"><span class="energy-label">ENERGY ${state.energy}/${state.maxEnergy}</span>${orbs}</div>
      <div class="pile-row">
        <span class="pile">Deck <strong>${state.deck.length}</strong></span>
        <span class="pile">Discard <strong>${state.discard.length}</strong></span>
        <span class="pile">Hand <strong>${state.hand.length}</strong></span>
      </div>
    </div>
    <div class="hand" role="list" aria-label="Your hand">${cards || '<div class="hand-empty">Hand empty — end the turn to draw.</div>'}</div>
    <div class="turn-controls">
      <button class="end-turn" data-action="end-turn" ${state.screen === 'battle' ? '' : 'disabled'}>
        END TURN<span>Space</span>
      </button>
      <div class="controls-note">Click a card to play it.<br>Keys 1–8 select, Enter plays.</div>
    </div>
    ${fxLayer(state, 'player')}
  </section>`;
}

function renderHandCard(state, id, index, overlap) {
  const card = CARD_BY_ID[id];
  const affordable = state.screen !== 'battle' || card.cost <= state.energy;
  const bonus = resonanceBonus(state, card.suit);
  const tilt = (index - (state.hand.length - 1) / 2) * 2.2;
  return `
  <button class="card suit-${card.suit} ${affordable ? '' : 'unaffordable'} ${state.selected === index ? 'selected' : ''} ${state.justDrew ? 'dealing' : ''}"
    data-action="card" data-index="${index}" role="listitem"
    style="--tilt:${tilt}deg; margin-left:${index === 0 ? 0 : overlap}px; z-index:${index + 1}; animation-delay:${dealDelayMs(index)}ms"
    title="${card.name}: ${card.text}">
    ${cardFace(card, bonus)}
    <span class="hotkey">${index + 1}</span>
  </button>`;
}

export function cardFace(card, bonus = 0) {
  const suit = SUITS[card.suit];
  const value = cardValueLabel(card);
  const shownValue = card.dmg && bonus ? `${card.dmg}+${bonus}` : value;
  return `
    <span class="card-cost" title="Energy cost">${card.cost}</span>
    <span class="card-head">
      <span class="card-suit" style="color:${suit.color}">${suit.shape}</span>
      <span class="card-name">${card.name}</span>
    </span>
    <span class="card-art suit-art-${card.suit}">
      <span class="card-glyph">${card.glyph}</span>
      <span class="card-value">${shownValue}</span>
    </span>
    <span class="card-kind">${suit.name} · ${card.kind}</span>
    <span class="card-text">${card.text}</span>`;
}

function hintText(state) {
  if (state.screen === 'title') return 'Enter / click Start to duel · H for rules · M for sound';
  if (state.screen === 'reward') return 'Choose a reward sigil: click it, or press 1–3 · You also heal 10 HP';
  if (state.screen === 'victory' || state.screen === 'defeat') return 'Enter to play again · H for rules';
  return 'Click card = play · 1–8 select · Enter play · Space end turn · Esc deselect · H help · M mute';
}

function renderOverlay(state) {
  switch (state.screen) {
    case 'title': return renderTitle(state);
    case 'help': return renderHelp(state);
    case 'reward': return renderReward(state);
    case 'victory': return renderEndScreen(state, true);
    case 'defeat': return renderEndScreen(state, false);
    default: return '';
  }
}

function suitLegend() {
  return Object.values(SUITS).map((s) =>
    `<span class="legend-chip" style="--c:${s.color}"><b>${s.shape}</b> ${s.name}</span>`).join('');
}

function renderTitle(state) {
  return `
  <div class="overlay title-overlay">
    <div class="panel title-panel">
      <div class="title-sigils">▲ <span class="t-tide">●</span> <span class="t-grove">◆</span> <span class="t-storm">★</span></div>
      <h1 class="game-title">EMBER SIGILS</h1>
      <p class="tagline">A duelling card game of resonance and nerve.<br>
      Chain one suit for power, mix three for Harmony, and read each
      guardian's intent before it strikes. Clear all three gates.</p>
      <div class="legend">${suitLegend()}</div>
      <div class="title-buttons">
        <button class="big-btn primary" data-action="start">⚔ Start the Duel</button>
        <button class="big-btn" data-action="help">? How to Play</button>
      </div>
      <p class="title-foot">Keyboard + mouse · 32 sigil cards · 3 guardians · Score ${state.score}</p>
    </div>
  </div>`;
}

function renderHelp(state) {
  return `
  <div class="overlay">
    <div class="panel help-panel">
      <h2>How to Play</h2>
      <div class="help-cols">
        <div>
          <h3>The duel</h3>
          <p>Beat three guardians in a row. Your HP carries over; between
          gates you heal 10 and draft a powerful new card. If your HP
          reaches 0, the run ends.</p>
          <h3>Each turn</h3>
          <p>You have Energy (◆) to spend on cards. End your turn and the
          guardian acts. Its next move is always shown as its
          <b>Intent</b> — block the heavy strike, race the mend.</p>
        </div>
        <div>
          <h3>Resonance &amp; Harmony</h3>
          <p>Playing a second card of the same suit in one turn adds
          <b>+2 power</b> (third: +4). Playing three <i>different</i>
          suits triggers <b>Harmony</b>: +1 Energy and draw 1.</p>
          <h3>Statuses</h3>
          <p>⛨ Block absorbs damage · ♨ Burn ticks each turn ·
          ☾ Weak softens attacks · ◎ Vulnerable takes +50% ·
          ⬆ Strength adds damage · ✚ Regen heals each turn.</p>
        </div>
        <div>
          <h3>Controls</h3>
          <p>Mouse: click a card to play it, click END TURN.<br>
          Keys: 1–8 select a card, Enter plays it, ←/→ move selection,
          Space ends the turn, Esc deselects, H help, M mute.</p>
          <h3>Suits</h3>
          <p>▲ Ember burns · ● Tide guards and draws ·
          ◆ Grove heals and grows · ★ Storm bursts and pierces.</p>
        </div>
      </div>
      <button class="big-btn primary" data-action="close-help">Back to the Table</button>
    </div>
  </div>`;
}

function renderReward(state) {
  const choices = state.rewardChoices.map((id, i) => {
    const card = CARD_BY_ID[id];
    return `<button class="card reward-card suit-${card.suit}" data-action="reward" data-index="${i}">
      ${cardFace(card)}<span class="hotkey">${i + 1}</span></button>`;
  }).join('');
  return `
  <div class="overlay">
    <div class="panel reward-panel">
      <h2>Gate ${state.round + 1} Cleared!</h2>
      <p>${state.enemy.name} yields. Heal 10 HP and draft one sigil into your deck
      (now ${state.deckList.length} cards). Score ${state.score}.</p>
      <div class="reward-row">${choices}</div>
    </div>
  </div>`;
}

function renderEndScreen(state, won) {
  const stats = `
    <div class="end-stats">
      <span>Score <strong>${state.score}</strong></span>
      <span>Gates cleared <strong>${won ? 3 : state.round}</strong></span>
      <span>Damage dealt <strong>${state.damageDealt}</strong></span>
      <span>Cards played <strong>${state.cardsPlayed}</strong></span>
      <span>Turns <strong>${state.turnsTaken}</strong></span>
      <span>Your HP <strong>${state.player.hp}/${state.player.maxHp}</strong></span>
    </div>`;
  return `
  <div class="overlay">
    <div class="panel end-panel ${won ? 'won' : 'lost'}">
      <div class="end-glyph">${won ? '★' : '☾'}</div>
      <h2 class="end-title">${won ? 'VICTORY!' : 'DEFEAT'}</h2>
      <p>${won
        ? 'All three gates stand open and the sigils sing your name. A flawless resonance.'
        : `${state.enemy.name} holds the gate — this time. Shuffle up and duel again.`}</p>
      ${stats}
      <div class="title-buttons">
        <button class="big-btn primary" data-action="restart">${won ? '⚔ Duel Again' : '↻ Try Again'}</button>
        <button class="big-btn" data-action="help">? How to Play</button>
      </div>
    </div>
  </div>`;
}
