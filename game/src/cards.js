// cards.js — every card definition, the four sigil suits, and the foes.
// Cards are pure data: the rules engine in state.js reads these fields,
// so new cards combine without new code paths.

export const SUITS = {
  ember: { key: 'ember', name: 'Ember', shape: '▲', color: '#ff7a3c', deep: '#7a2408' },
  tide: { key: 'tide', name: 'Tide', shape: '●', color: '#39b6ff', deep: '#0a3a5c' },
  grove: { key: 'grove', name: 'Grove', shape: '◆', color: '#5fd35f', deep: '#14532a' },
  storm: { key: 'storm', name: 'Storm', shape: '★', color: '#c792ff', deep: '#3d1a63' },
};

// Effect fields (all optional): dmg, block, heal, draw, energy, burn,
// weak, vuln, strength, regen, drain, pierce (damage ignores block).
export const CARDS = [
  // --- Ember: raw damage and burn ---
  { id: 'cinder-jab', name: 'Cinder Jab', suit: 'ember', cost: 1, kind: 'Attack', glyph: '✦', dmg: 6, text: 'Deal 6 damage.' },
  { id: 'flame-lash', name: 'Flame Lash', suit: 'ember', cost: 1, kind: 'Attack', glyph: '≋', dmg: 4, burn: 2, text: 'Deal 4. Apply 2 Burn.' },
  { id: 'magma-fist', name: 'Magma Fist', suit: 'ember', cost: 2, kind: 'Attack', glyph: '⬟', dmg: 11, text: 'Deal 11 damage.' },
  { id: 'kindle', name: 'Kindle', suit: 'ember', cost: 0, kind: 'Spark', glyph: '♨', burn: 3, draw: 1, text: 'Apply 3 Burn. Draw 1.' },
  { id: 'pyre-rite', name: 'Pyre Rite', suit: 'ember', cost: 2, kind: 'Rite', glyph: '♜', dmg: 5, strength: 2, text: 'Deal 5. Gain 2 Strength.' },
  { id: 'ash-veil', name: 'Ash Veil', suit: 'ember', cost: 1, kind: 'Guard', glyph: '☁', block: 6, burn: 1, text: 'Gain 6 Block. Apply 1 Burn.' },
  { id: 'inferno', name: 'Inferno Bloom', suit: 'ember', cost: 3, kind: 'Attack', glyph: '❀', dmg: 16, burn: 3, text: 'Deal 16. Apply 3 Burn.' },
  { id: 'ember-dart', name: 'Ember Dart', suit: 'ember', cost: 0, kind: 'Attack', glyph: '➤', dmg: 3, text: 'Deal 3 damage. Free.' },
  // --- Tide: block, draw, weaken ---
  { id: 'wave-slap', name: 'Wave Slap', suit: 'tide', cost: 1, kind: 'Attack', glyph: '∿', dmg: 5, draw: 1, text: 'Deal 5. Draw 1.' },
  { id: 'tide-wall', name: 'Tide Wall', suit: 'tide', cost: 1, kind: 'Guard', glyph: '▦', block: 8, text: 'Gain 8 Block.' },
  { id: 'undertow', name: 'Undertow', suit: 'tide', cost: 1, kind: 'Hex', glyph: '◎', dmg: 3, weak: 2, text: 'Deal 3. Apply 2 Weak.' },
  { id: 'deep-breath', name: 'Deep Breath', suit: 'tide', cost: 1, kind: 'Flow', glyph: '☽', draw: 2, energy: 1, text: 'Draw 2. Gain 1 Energy.' },
  { id: 'glacier-spike', name: 'Glacier Spike', suit: 'tide', cost: 2, kind: 'Attack', glyph: '⬢', dmg: 9, vuln: 2, text: 'Deal 9. Apply 2 Vulnerable.' },
  { id: 'mist-step', name: 'Mist Step', suit: 'tide', cost: 0, kind: 'Guard', glyph: '≀', block: 4, text: 'Gain 4 Block. Free.' },
  { id: 'tsunami', name: 'Tsunami Decree', suit: 'tide', cost: 3, kind: 'Attack', glyph: '≋', dmg: 13, weak: 2, draw: 1, text: 'Deal 13. 2 Weak. Draw 1.' },
  { id: 'pearl-ward', name: 'Pearl Ward', suit: 'tide', cost: 2, kind: 'Guard', glyph: '◍', block: 12, heal: 3, text: 'Gain 12 Block. Heal 3.' },
  // --- Grove: healing, regen, steady growth ---
  { id: 'thorn-whip', name: 'Thorn Whip', suit: 'grove', cost: 1, kind: 'Attack', glyph: '✿', dmg: 6, heal: 2, text: 'Deal 6. Heal 2.' },
  { id: 'bark-shield', name: 'Bark Shield', suit: 'grove', cost: 1, kind: 'Guard', glyph: '♣', block: 7, regen: 1, text: 'Gain 7 Block and 1 Regen.' },
  { id: 'sap-drain', name: 'Sap Drain', suit: 'grove', cost: 2, kind: 'Drain', glyph: '❧', dmg: 8, drain: 4, text: 'Deal 8. Heal 4.' },
  { id: 'seed-bomb', name: 'Seed Bomb', suit: 'grove', cost: 1, kind: 'Attack', glyph: '✪', dmg: 4, vuln: 1, draw: 1, text: 'Deal 4. 1 Vulnerable. Draw 1.' },
  { id: 'ancient-roots', name: 'Ancient Roots', suit: 'grove', cost: 2, kind: 'Guard', glyph: '♠', block: 10, strength: 1, text: 'Gain 10 Block, 1 Strength.' },
  { id: 'bloom', name: 'Bloom Surge', suit: 'grove', cost: 1, kind: 'Flow', glyph: '❀', heal: 6, draw: 1, text: 'Heal 6. Draw 1.' },
  { id: 'briar-maze', name: 'Briar Maze', suit: 'grove', cost: 2, kind: 'Hex', glyph: '✜', block: 6, weak: 2, burn: 2, text: '6 Block. 2 Weak, 2 Burn.' },
  { id: 'world-tree', name: 'World-Tree Blow', suit: 'grove', cost: 3, kind: 'Attack', glyph: '♣', dmg: 15, regen: 2, text: 'Deal 15. Gain 2 Regen.' },
  // --- Storm: burst, energy, piercing ---
  { id: 'spark-arc', name: 'Spark Arc', suit: 'storm', cost: 1, kind: 'Attack', glyph: 'ϟ', dmg: 7, text: 'Deal 7 damage.' },
  { id: 'static-veil', name: 'Static Veil', suit: 'storm', cost: 1, kind: 'Guard', glyph: '✧', block: 5, energy: 1, text: 'Gain 5 Block, 1 Energy.' },
  { id: 'sky-lance', name: 'Sky Lance', suit: 'storm', cost: 2, kind: 'Attack', glyph: '⚡', dmg: 10, pierce: true, text: 'Deal 10, ignoring Block.' },
  { id: 'overcharge', name: 'Overcharge', suit: 'storm', cost: 0, kind: 'Spark', glyph: '⬡', energy: 2, draw: 1, text: 'Gain 2 Energy. Draw 1.' },
  { id: 'thunderhead', name: 'Thunderhead', suit: 'storm', cost: 2, kind: 'Hex', glyph: '☂', dmg: 6, vuln: 2, weak: 1, text: 'Deal 6. 2 Vulnerable, 1 Weak.' },
  { id: 'gale-dance', name: 'Gale Dance', suit: 'storm', cost: 1, kind: 'Flow', glyph: '〄', dmg: 3, draw: 2, text: 'Deal 3. Draw 2.' },
  { id: 'tempest', name: 'Tempest Verdict', suit: 'storm', cost: 3, kind: 'Attack', glyph: '★', dmg: 18, text: 'Deal 18 damage.' },
  { id: 'ion-shroud', name: 'Ion Shroud', suit: 'storm', cost: 2, kind: 'Guard', glyph: '◈', block: 9, strength: 1, text: 'Gain 9 Block, 1 Strength.' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// The 18-card starting deck: a little of every suit so both Resonance
// (same suit chains) and Harmony (three suits in a turn) are reachable.
export const STARTER_DECK = [
  'cinder-jab', 'cinder-jab', 'flame-lash', 'ember-dart',
  'wave-slap', 'tide-wall', 'tide-wall', 'mist-step',
  'thorn-whip', 'bark-shield', 'seed-bomb', 'bloom',
  'spark-arc', 'spark-arc', 'static-veil', 'gale-dance',
  'magma-fist', 'undertow',
];

// Cards offered as between-round rewards (the heavy hitters).
export const REWARD_POOL = [
  'inferno', 'tsunami', 'world-tree', 'tempest', 'sky-lance',
  'pyre-rite', 'pearl-ward', 'sap-drain', 'ancient-roots',
  'thunderhead', 'glacier-spike', 'briar-maze', 'ion-shroud',
  'overcharge', 'deep-breath', 'kindle',
];

// Three guardians, three temperaments. The AI in ai.js reads `style`
// to weight its telegraphed intents.
export const OPPONENTS = [
  {
    name: 'Bramble Imp', title: 'Guardian of the First Gate', style: 'aggro',
    hp: 52, glyph: '♣', hue: '#5fd35f', handSize: 4,
    blurb: 'Quick claws, quicker temper. Mostly attacks.',
  },
  {
    name: 'Tide Oracle', title: 'Guardian of the Second Gate', style: 'warden',
    hp: 70, glyph: '☽', hue: '#39b6ff', handSize: 5,
    blurb: 'Reads your guard and answers with hexes and walls.',
  },
  {
    name: 'Storm Leviathan', title: 'Guardian of the Last Gate', style: 'charger',
    hp: 94, glyph: '⚡', hue: '#c792ff', handSize: 6,
    blurb: 'Charges up colossal strikes. Block the big one.',
  },
];

export function cardValueLabel(card) {
  if (card.dmg) return String(card.dmg);
  if (card.block) return String(card.block);
  if (card.heal) return String(card.heal);
  return '✦';
}
