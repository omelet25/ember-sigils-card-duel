// ai.js — guardian behaviour: telegraphed intents chosen with intent.
// Each guardian weighs its moves by temperament and by the board:
// finishing a wounded duellist, guarding when hurt, hexing a wall
// of block, charging when the player looks comfortable.

export function chooseIntent(state) {
  const e = state.enemy;
  const p = state.player;
  const round = state.round;
  const base = 7 + round * 3 + Math.floor(state.turn / 3);
  const options = [];

  const add = (kind, value, weight, label) => {
    if (weight > 0) options.push({ kind, value, weight, label });
  };

  // Temperament weights per guardian style.
  const temper = {
    aggro: { attack: 10, heavy: 3, guard: 2, charge: 1, hex: 2, mend: 0 },
    warden: { attack: 6, heavy: 2, guard: 6, charge: 2, hex: 6, mend: 4 },
    charger: { attack: 6, heavy: 5, guard: 3, charge: 6, hex: 3, mend: 1 },
  }[e.style] || { attack: 8, heavy: 2, guard: 3, charge: 2, hex: 3, mend: 1 };

  add('attack', base + 2, temper.attack, 'Attack');
  add('heavy', base + 8, temper.heavy, 'Heavy strike');
  add('guard', 9 + round * 3, temper.guard, 'Guard');
  add('charge', 2, temper.charge, 'Charge');
  add('hex', 2 + round, temper.hex, 'Hex');
  add('mend', 7 + round * 2, temper.mend, 'Mend');

  for (const opt of options) {
    // Go for the kill when the duellist is within reach.
    if ((opt.kind === 'attack' || opt.kind === 'heavy') && p.hp <= opt.value + e.strength) {
      opt.weight *= 6;
    }
    // Hurt guardians protect and mend themselves.
    if (e.hp <= e.maxHp * 0.35 && (opt.kind === 'guard' || opt.kind === 'mend')) {
      opt.weight *= 3;
    }
    // A wall of player block invites hexes and charging instead.
    if (p.block >= 10 && opt.kind === 'attack') opt.weight *= 0.3;
    if (p.block >= 10 && (opt.kind === 'hex' || opt.kind === 'charge')) opt.weight *= 2.5;
    // Never charge twice in a row; strength already banked wants spending.
    if (opt.kind === 'charge' && e.strength >= 4) opt.weight *= 0.15;
    if (opt.kind === 'heavy' && e.strength >= 3) opt.weight *= 2.5;
    // Burning guardians do not waste turns mending small wounds.
    if (opt.kind === 'mend' && e.hp > e.maxHp * 0.8) opt.weight = 0;
  }

  const total = options.reduce((sum, o) => sum + o.weight, 0);
  let roll = state.rng() * total;
  for (const opt of options) {
    roll -= opt.weight;
    if (roll <= 0) return finaliseIntent(state, opt);
  }
  return finaliseIntent(state, options[0]);
}

function finaliseIntent(state, opt) {
  const intent = { kind: opt.kind, value: opt.value, label: opt.label, pierce: false };
  if (opt.kind === 'heavy' && state.enemy.style === 'charger' && state.enemy.strength >= 4) {
    intent.pierce = true;
  }
  return intent;
}

export function describeIntent(intent) {
  if (!intent) return 'The guardian watches.';
  switch (intent.kind) {
    case 'attack': return `Intent: Attack ${intent.value}`;
    case 'heavy': return `Intent: HEAVY STRIKE ${intent.value}${intent.pierce ? ' (piercing!)' : ''}`;
    case 'guard': return `Intent: Guard +${intent.value} Block`;
    case 'charge': return 'Intent: Charge (+2 Strength)';
    case 'hex': return `Intent: Hex (Burn ${intent.value} + Weak)`;
    case 'mend': return `Intent: Mend ${intent.value} HP`;
    default: return 'Intent: ???';
  }
}

export function intentIcon(intent) {
  if (!intent) return '?';
  return {
    attack: '⚔', heavy: '☠', guard: '⛨', charge: '⬆', hex: '☾', mend: '✚',
  }[intent.kind] || '?';
}
